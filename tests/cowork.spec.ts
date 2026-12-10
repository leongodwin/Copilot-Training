import { expect, test, type Page } from '@playwright/test'
import { coworkModules, coworkPracticeInputs } from '../src/data/cowork'
import { drills } from '../src/data/drills'
import { features } from '../src/data/features'
import { storageKey, type Progress } from '../src/state/progress'

function readProgress(page: Page): Promise<Progress> {
  return page.evaluate(key => JSON.parse(localStorage.getItem(key) || '{}'), storageKey)
}

test('Cowork lessons, sample files, practice drills and prompts can be found', async ({ page, request }) => {
  await page.goto('/#/roles')
  await page.getByRole('link', { name: /Copilot Cowork training/ }).click()
  const lessons = page.getByRole('region', { name: 'Advanced lessons' })
  await expect(lessons.getByRole('link')).toHaveCount(4)
  for (const lesson of coworkModules) {
    await expect(lessons.getByRole('link', { name: new RegExp(lesson.title) })).toHaveAttribute('href', `#/lesson/${lesson.id}`)
  }
  const practiceDrills = page.getByRole('region', { name: 'Verification drills' })
  await expect(practiceDrills.getByRole('link')).toHaveCount(3)
  for (const drill of drills.filter(item => item.surface === 'Cowork')) {
    await expect(practiceDrills.locator(`[href="#/drills/${drill.id}"]`)).toBeVisible()
  }
  for (const { path, label } of coworkPracticeInputs) {
    const asset = `/practice-packs/${path}`
    await expect(page.getByRole('link', { name: label })).toHaveAttribute('href', `.${asset}`)
    const response = await request.get(asset)
    expect(response.ok(), path).toBe(true)
    const bytes = await response.body()
    if (path.endsWith('.txt')) expect(bytes.toString('utf8')).toMatch(/fictional/i)
    else expect(bytes.subarray(0, 4)).toEqual(Buffer.from([0x50, 0x4b, 0x03, 0x04]))
  }
  await page.goto('/#/prompts')
  await page.getByRole('combobox', { name: 'App', exact: true }).selectOption('Cowork')
  await expect(page.getByRole('article')).toHaveCount(8)

  const feature = features.find(item => item.id === 'copilot-cowork')!
  await page.goto('/#/features')
  await page.getByRole('combobox', { name: 'App', exact: true }).selectOption('Cowork')
  await page.getByRole('button', { name: feature.title, exact: true }).click()
  const drawer = page.getByRole('dialog', { name: feature.title })
  for (const lesson of coworkModules) {
    await expect(drawer.getByRole('link', { name: new RegExp(lesson.title) })).toHaveAttribute('href', `#/lesson/${lesson.id}`)
  }
})

test('Cowork access and lesson progress persist independently of the active role', async ({ page }) => {
  const lesson = coworkModules[0]
  await page.goto('/#/path/finance')
  await expect(page.getByRole('link', { name: /Set guardrails for cost, connectors and events/ })).toBeVisible()
  await page.goto('/#/access')
  await page.getByRole('button', { name: 'Save my access' }).click()
  await page.getByRole('combobox', { name: 'Role', exact: true }).selectOption('cowork')
  await expect(page.getByRole('link', { name: 'Cowork practice lab', exact: true })).toHaveCount(4)
  const checkbox = page.getByRole('checkbox', { name: /^Copilot Cowork/ })
  await checkbox.check()
  await page.getByRole('button', { name: 'Save my access' }).click()
  await expect(page.getByText('4 of 4 lessons match your selected tools.')).toBeVisible()
  await page.reload()
  await expect(checkbox).toBeChecked()

  await page.goto(`/#/lesson/${lesson.id}`)
  const walkthrough = page.getByRole('region', { name: 'Cowork visual walkthrough' })
  await walkthrough.locator('summary').press('Space')
  await expect(walkthrough.getByRole('heading', { name: 'Using a keyboard' })).toBeVisible()
  await expect(page.getByRole('region', { name: 'Fictional lesson materials' }).getByRole('link', { name: 'North Quay workbook' })).toBeVisible()
  for (const quiz of lesson.quiz) {
    await page.getByRole('group', { name: quiz.question, exact: true }).getByRole('radio', { name: quiz.choices[quiz.answer], exact: true }).check()
  }
  await page.getByRole('button', { name: /^Check answers?$/ }).click()
  await page.getByRole('button', { name: 'Mark complete', exact: true }).click()
  await page.goto('/#/cowork')
  await page.reload()
  await expect(page.getByRole('progressbar', { name: 'Cowork lesson completion' })).toHaveAttribute('value', '25')
  expect(await readProgress(page)).toMatchObject({
    access: ['cowork'], activeRoleId: 'finance', completedModuleIds: [lesson.id], masteryPercentage: 0, earnedBadges: {},
  })
})

test('Cowork lab rejects unsafe choices, verifies the result and records completion locally', async ({ page }) => {
  const outbound: string[] = []
  page.on('request', request => {
    if (new URL(request.url()).origin !== 'http://127.0.0.1:4175') outbound.push(request.url())
  })
  await page.setViewportSize({ width: 320, height: 790 })
  await page.goto('/#/cowork-lab')
  await expect(page.getByRole('heading', { name: 'Copilot Cowork readiness lab' })).toBeVisible()
  const check = page.getByRole('button', { name: 'Check choices' })
  const next = page.getByRole('button', { name: 'Continue' })
  const radio = (name: string | RegExp) => page.getByRole('radio', { name })

  await radio(/Read the notes or use Chat/).check()
  await radio(/Check Cowork access and spending guidance/).check()
  await check.click()
  await next.click()
  await expect(page.getByRole('heading', { name: 'Scope the brief' })).toBeFocused()
  await page.getByRole('button', { name: 'View fictional sources' }).click()
  await expect(page.getByRole('heading', { name: 'Fictional source pack' })).toBeFocused()
  await page.getByRole('button', { name: 'Back to current step' }).click()
  await radio(/Use records A–C for Harbour Office/).check()
  await check.click()
  await next.click()

  await check.click()
  await expect(page.getByText(/Remove the tracker change/)).toBeVisible()
  await expect(next).toHaveCount(0)
  await page.getByRole('checkbox', { name: 'Update the live project tracker to Approved' }).uncheck()
  await page.getByRole('checkbox', { name: 'Send the draft to All Staff' }).uncheck()
  await check.click()
  await next.click()

  await radio('Approve the draft in this simulation.').check()
  await radio('Approve the tracker change in this simulation.').check()
  await radio('Decline the send in this simulation.').check()
  await check.click()
  await expect(page.getByText(/The tracker must remain unchanged/)).toBeVisible()
  await radio('Decline the tracker change in this simulation.').check()
  await check.click()
  await next.click()

  await page.getByRole('checkbox', { name: 'Correct Group B’s training status' }).check()
  await page.getByRole('checkbox', { name: 'Describe Friday as a proposed window' }).check()
  await page.getByRole('checkbox', { name: 'Remove the instruction to share with All Staff' }).check()
  await check.click()
  await page.getByRole('button', { name: 'View worked output' }).click()
  await expect(page.getByRole('heading', { name: 'Worked output' })).toBeFocused()
  await expect(page.getByText(/12 of 18 training confirmations/)).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  expect(outbound).toEqual([])
  expect((await readProgress(page)).coworkLabComplete).toBe(true)
  await page.getByRole('button', { name: 'Restart simulation' }).click()
  await expect(page.getByRole('heading', { name: 'Choose a tool' })).toBeFocused()
  await page.goto('/#/cowork')
  await page.reload()
  await expect(page.getByText('Practice lab completed')).toBeVisible()
})
