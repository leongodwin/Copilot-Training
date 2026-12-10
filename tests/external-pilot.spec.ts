import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'
import { roleModules } from '../src/data/curriculum'
import { pilotTasks } from '../src/data/pilot-tasks'
import { roles } from '../src/data/roles'
import { promptsById } from '../src/data/prompts'
import { storageKey, type Progress } from '../src/state/progress'

const readProgress = (page: Page) => page.evaluate(key => JSON.parse(localStorage.getItem(key) ?? '{}') as Progress, storageKey)

test('each pathway uses two applied checks per lesson and the longest choice cannot clear a pathway', () => {
  for (const role of roles) {
    const lessons = roleModules(role.id)
    expect(lessons).toHaveLength(6)
    expect(lessons.every(lesson => lesson.quiz.length === 2)).toBe(true)
    const all = lessons.flatMap(lesson => lesson.quiz)
    expect([0, 1, 2].map(index => all.filter(question => question.answer === index).length)).toEqual([4, 4, 4])
    expect(all.every(question => question.choices.length === 3 && question.choices[question.answer])).toBe(true)
    const wouldPass = (which: 'longest' | 'shortest') => lessons.every(lesson => lesson.quiz.every(question => {
      const length = (which === 'longest' ? Math.max : Math.min)(...question.choices.map(choice => choice.length))
      return question.choices[question.answer].length === length
    }))
    expect(wouldPass('longest'), role.name).toBe(false)
    expect(wouldPass('shortest'), role.name).toBe(false)
  }
})

test('the three first tasks offer working practice, Chat and in-app routes', async ({ page }) => {
  await page.goto('/#/')
  await page.getByRole('link', { name: 'Try a five-minute task' }).click()
  await expect(page.getByRole('heading', { name: 'Start with a task', level: 1 })).toBeVisible()
  for (const task of pilotTasks) {
    await page.getByRole('link', { name: new RegExp(task.title) }).click()
    await expect(page.getByRole('heading', { name: task.title, level: 1 })).toBeVisible()
    await page.getByRole('textbox', { name: 'Your practice draft' }).fill(task.example)
    for (const checkbox of await page.getByRole('checkbox').all()) await checkbox.check()
    await expect(page.getByRole('status').filter({ hasText: 'All three checks reviewed' })).toBeVisible()
    await page.getByText('Worked example and checks', { exact: true }).click()
    await expect(page.locator('details').getByText(task.example, { exact: true })).toBeVisible()
    await page.getByRole('navigation', { name: 'Ways to practise' }).getByRole('link', { name: /Copilot Chat at work/ }).click()
    await expect(page.getByRole('link', { name: /Open Copilot Chat/ })).toHaveAttribute('href', 'https://copilot.cloud.microsoft/')
    await expect(page.getByRole('button', { name: 'Copy starter prompt' })).toBeVisible()
    await page.getByRole('navigation', { name: 'Ways to practise' }).getByRole('link', { name: /Copilot in Microsoft 365 apps/ }).click()
    await expect(page.getByRole('heading', { name: `Use Copilot in ${task.app}` })).toBeVisible()
    await expect(page.getByRole('link', { name: task.fileLabel })).toHaveAttribute('href', `./practice-packs/${task.roleId}/${task.file}`)
    await page.getByRole('link', { name: 'Start with a task', exact: true }).click()
  }
})

test('Finance and Procurement lessons use their delivered workbook tables and IT triage labels the separate case', async ({ page }) => {
  for (const { id, example } of [{ id: 'finance-variance', example: '£1,200' }, { id: 'procurement-quote-comparison', example: '£6,500' }]) {
    await page.goto(`/#/lesson/${id}`)
    await expect(page.getByRole('region', { name: 'Walkthrough', exact: true })).toContainText('PracticeRecords')
    const pack = page.getByRole('region', { name: 'Practice pack', exact: true })
    await expect(pack).toContainText('PracticeRecords')
    await expect(pack).toContainText(example)
    await expect(pack.getByRole('link', { name: 'Excel practice data' })).toHaveAttribute('href', /practice-data\.xlsx$/)
  }
  await page.goto('/#/lesson/it-ticket-triage')
  await expect(page.getByRole('region', { name: 'Practice pack', exact: true })).toContainText('Additional role practice')
})

test('multiline prompt drafts are copied in full and retained only by choice', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, 'clipboard', { configurable: true, get: () => ({ writeText: async (text: string) => {
      document.documentElement.dataset.testClipboard = text
    } }) })
  })
  await page.goto('/#/lesson/support-outlook-update')
  const prompt = promptsById.get('support-outlook-update:2')!
  const card = page.getByRole('article', { name: prompt.title, exact: true })
  const field = card.getByRole('textbox', { name: 'Draft support reply', exact: true })
  await expect(field).toHaveJSProperty('tagName', 'TEXTAREA')
  const draft = 'Fictional support reply about a delayed export. '.repeat(6) + '\nThe workaround is available. A restoration time has not been confirmed.'
  await field.fill(draft)
  await expect(field).toHaveValue(draft)
  await card.getByRole('button', { name: 'Copy prompt' }).click()
  await expect.poll(() => page.locator('html').getAttribute('data-test-clipboard')).toContain(draft)
  expect((await readProgress(page)).copiedPrompts[prompt.id]).not.toHaveProperty('text')

  await card.getByRole('checkbox', { name: 'Remember this draft when I copy' }).check()
  await card.getByRole('button', { name: 'Copy prompt' }).click()
  await expect.poll(async () => (await readProgress(page)).copiedPrompts[prompt.id]?.values?.['Draft support reply']).toBe(draft)
  await page.reload()
  await expect(field).toHaveValue(draft)
  await card.getByRole('button', { name: 'Forget saved draft' }).click()
  await expect(field).toHaveValue('')
  expect((await readProgress(page)).copiedPrompts[prompt.id]).not.toHaveProperty('text')

  const pasted = 'x'.repeat(4100)
  await field.evaluate((element, text) => {
    const clipboardData = new DataTransfer()
    clipboardData.setData('text/plain', text)
    element.dispatchEvent(new ClipboardEvent('paste', { clipboardData, bubbles: true, cancelable: true }))
  }, pasted)
  await expect(card.getByRole('alert')).toContainText('would exceed')
  await expect(field).toHaveValue('')
})

test('unreadable progress stays recoverable until a learner explicitly chooses replacement', async ({ page }) => {
  await page.goto('/#/progress')
  const original = '{"version":7,"syntheticMarker":"preserve original bytes"}'
  await page.evaluate(({ key, original }) => localStorage.setItem(key, original), { key: storageKey, original })
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Recover your saved progress' })).toBeVisible()
  await page.getByRole('button', { name: 'Switch to dark mode' }).click()
  await page.getByRole('combobox', { name: 'Learning path', exact: true }).selectOption('finance')
  const readRaw = () => page.evaluate(key => localStorage.getItem(key), storageKey)
  expect(await readRaw()).toBe(original)
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Download original saved record' }).click()
  expect(await readFile(await (await download).path(), 'utf8')).toBe(original)
  await page.getByRole('button', { name: 'Start fresh' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Reset progress' }).click()
  await expect(page.getByRole('heading', { name: 'Recover your saved progress' })).toHaveCount(0)
  expect((await readProgress(page)).version).toBe(1)
})

test('small-screen reverse tabbing keeps focused prompt controls visible', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 650 })
  await page.goto('/#/prompts')
  await page.getByRole('button', { name: 'Copy prompt', exact: true }).nth(8).focus()
  for (let i = 0; i < 24; i++) {
    await page.keyboard.press('Shift+Tab')
    const obscured = await page.evaluate(() => {
      const active = document.activeElement
      if (!active?.closest('.prompt-card')) return false
      const header = document.querySelector('.site-header')?.getBoundingClientRect()
      return Boolean(header && active.getBoundingClientRect().bottom <= header.bottom)
    })
    expect(obscured).toBe(false)
  }
})

test('learner help and notices are available while the pilot kit stays in the project', async ({ page, request }) => {
  await page.goto('/#/')
  await page.getByRole('link', { name: 'Help and data privacy' }).click()
  await expect(page.getByRole('heading', { name: 'Help and support', level: 1 })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'The academy website' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Copilot access at work' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Your data and progress' })).toBeVisible()
  await expect(page.getByText(/This edition uses UK English/)).toBeVisible()
  await expect(page.getByRole('link', { name: 'Sherweb general enquiries' })).toHaveAttribute('href', 'https://www.sherweb.com/about/contact-us')
  await expect(page.getByRole('link', { name: 'Sherweb privacy notice' })).toHaveAttribute('href', 'https://www.sherweb.com/about/legal/privacy')
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow')
  const notice = await request.get('/THIRD-PARTY-NOTICES.txt')
  expect(await notice.text()).toContain('SIL OPEN FONT LICENSE')
  const kit = await readFile('msp-rollout-kit/pilot-scorecard.md', 'utf8')
  expect(kit).toContain('80%')
  for (const path of ['/msp-rollout-kit/pilot-scorecard.md', '/msp-rollout-kit/README.md']) {
    const response = await request.get(path)
    if (response.ok()) expect(await response.text()).toContain('id="root"')
    else expect(response.status()).toBe(404)
    await expect(page.locator(`a[href="${path}"]`)).toHaveCount(0)
  }
})
