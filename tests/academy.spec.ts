import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'
import { allModules, modules, modulesById, roleModules } from '../src/data/curriculum'
import { features } from '../src/data/features'
import { promptParts, prompts, promptText } from '../src/data/prompts'
import { roles } from '../src/data/roles'
import { levels, type Module } from '../src/data/types'
import { emptyProgress, storageKey, type Progress } from '../src/state/progress'

const leadership = roles[0]
const sales = roles[1]
const leadershipLessons = roleModules(leadership.id)
const salesLesson = roleModules(sales.id)[0]

function latestProgress(page: Page): Promise<Progress> {
  return page.evaluate(key => JSON.parse(localStorage.getItem(key) || '{}'), storageKey)
}

async function clipboardText(page: Page) {
  return (await page.evaluate(() => navigator.clipboard.readText())).replace(/\r\n/g, '\n')
}

async function openLesson(page: Page, lesson: Module) {
  await page.goto(`/#/lesson/${lesson.id}`)
  await expect(page.getByRole('heading', { level: 1, name: lesson.title })).toBeVisible()
}

async function checkKnowledge(page: Page, lesson: Module, correct = true) {
  for (const [index, quiz] of lesson.quiz.entries()) {
    const option = !correct && index === 0 ? (quiz.answer + 1) % quiz.choices.length : quiz.answer
    await page.getByRole('group', { name: quiz.question, exact: true }).getByRole('radio', { name: quiz.choices[option], exact: true }).check()
  }
  await page.getByRole('button', { name: /^Check answers?$/ }).click()
}

async function completeLesson(page: Page, lesson: Module) {
  await checkKnowledge(page, lesson)
  await page.getByRole('button', { name: 'Mark complete', exact: true }).click()
  await expect.poll(async () => (await latestProgress(page)).completedModuleIds).toContain(lesson.id)
}

test('curriculum, prompt templates and feature references cover the whole academy', () => {
  expect(roles).toHaveLength(12)
  expect(modules).toHaveLength(72)
  expect(allModules).toHaveLength(76)
  expect(prompts).toHaveLength(152)
  expect(modulesById.size).toBe(allModules.length)
  expect(new Set(prompts.map(prompt => prompt.id)).size).toBe(prompts.length)
  for (const role of roles) {
    const lessons = roleModules(role.id)
    for (const level of levels) {
      expect(lessons.filter(lesson => lesson.level === level).length).toBeGreaterThanOrEqual(2)
    }
    for (const lesson of lessons) {
      expect(lesson.steps.length).toBeGreaterThanOrEqual(3)
      expect(lesson.tips.length).toBeGreaterThanOrEqual(1)
      expect(lesson.pitfalls.length).toBeGreaterThanOrEqual(1)
      expect(lesson.prompts.length).toBeGreaterThanOrEqual(2)
      expect(lesson.prompts.length).toBeLessThanOrEqual(3)
      expect(lesson.quiz.length).toBeGreaterThanOrEqual(1)
      expect(lesson.quiz.length).toBeLessThanOrEqual(2)
      for (const question of lesson.quiz) expect(question.choices[question.answer]).toBeTruthy()
    }
  }
  for (const prompt of prompts) {
    expect(promptParts.every(part => prompt[part].trim())).toBe(true)
    expect(promptText(prompt)).toMatch(/\[[^\]]+\]/)
  }
  for (const feature of features) {
    expect(feature.prerequisites.trim()).toBeTruthy()
    expect(feature.moduleIds.length).toBeGreaterThan(0)
    for (const id of feature.moduleIds) expect(modulesById.has(id), `${feature.title}: ${id}`).toBe(true)
  }
})

test('every landing role opens its populated learning pathway and lesson links', async ({ page }) => {
  test.setTimeout(90_000)
  await page.goto('/#/roles')
  for (const role of roles) {
    const roleLink = page.getByRole('link', { name: new RegExp(role.name) })
    await expect(roleLink).toContainText(`${roleModules(role.id).length} lessons`)
    await roleLink.click()
    await expect(page.getByRole('heading', { level: 1, name: role.name, exact: true })).toBeVisible()
    for (const lesson of roleModules(role.id)) {
      await expect(page.getByRole('link', { name: new RegExp(lesson.title) })).toHaveAttribute('href', `#/lesson/${lesson.id}`)
    }
    await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Learning paths' }).click()
  }
})

test('learning paths are grouped by business function and searchable by group', async ({ page }) => {
  await page.goto('/#/roles')
  const main = page.getByRole('main')
  await expect(main.getByRole('heading', { level: 1, name: 'Learning paths', exact: true })).toBeVisible()
  const groups = [
    { name: 'Leadership & Product', ids: ['leadership', 'product'] },
    { name: 'Sales, Marketing & Customer Service', ids: ['sales', 'marketing', 'support'] },
    { name: 'Finance, Procurement & Compliance', ids: ['finance', 'procurement', 'compliance'] },
    { name: 'People & Learning', ids: ['hr', 'learning'] },
    { name: 'Technology & Data', ids: ['it', 'data-intelligence'] },
  ]
  const pathLinks = main.locator('a[href^="#/path/"]')
  await expect(pathLinks).toHaveCount(roles.length)
  for (const { name, ids } of groups) {
    const group = main.getByRole('region', { name, exact: true })
    await expect(group.getByRole('heading', { name, exact: true })).toBeVisible()
    await expect(group.locator('a[href^="#/path/"]')).toHaveCount(ids.length)
    for (const id of ids) await expect(group.locator(`a[href="#/path/${id}"]`)).toBeVisible()
  }

  await main.getByRole('searchbox', { name: 'Search learning paths' }).fill('technology & data')
  await expect(main.getByRole('status').filter({ hasText: 'Showing 2 of 12 learning paths' })).toBeVisible()
  await expect(pathLinks).toHaveCount(2)
  await expect(main.getByRole('region', { name: 'Technology & Data', exact: true })).toBeVisible()
  await expect(main.getByRole('heading', { name: 'Leadership & Product', exact: true })).toHaveCount(0)
})

test('learning path search supports workflow text and aliases, clears empty results and opens a match', async ({ page }) => {
  await page.goto('/#/')
  await page.getByRole('link', { name: 'Choose your learning path' }).click()
  const main = page.getByRole('main')
  const search = main.getByRole('searchbox', { name: 'Search learning paths' })
  const pathLinks = main.locator('a[href^="#/path/"]')
  const status = main.getByRole('status').filter({ hasText: /Showing \d+ of 12 learning paths/ })

  await search.fill('Compare supplier quotes')
  await expect(status).toHaveText('Showing 1 of 12 learning paths')
  await expect(pathLinks).toHaveCount(1)
  await expect(pathLinks).toContainText('Procurement & Supplier Management')

  await search.fill('L&D')
  await expect(status).toHaveText('Showing 1 of 12 learning paths')
  await expect(pathLinks).toContainText('Learning & Development')

  await search.fill('Customer service')
  await expect(status).toHaveText('Showing 1 of 12 learning paths')
  await expect(pathLinks).toContainText('Customer Service & Support')

  await search.fill('no-role-matches-qz47')
  await expect(status).toHaveText('Showing 0 of 12 learning paths')
  await expect(main.getByRole('heading', { name: 'No matching learning paths', exact: true })).toBeVisible()
  await expect(pathLinks).toHaveCount(0)
  await main.getByRole('button', { name: 'Clear search', exact: true }).click()
  await expect(search).toHaveValue('')
  await expect(pathLinks).toHaveCount(roles.length)

  await search.fill('BI')
  await expect(status).toHaveText('Showing 1 of 12 learning paths')
  await main.getByRole('link', { name: /Data & Business Intelligence/ }).click()
  await expect(page).toHaveURL(/#\/path\/data-intelligence$/)
  await expect(page.getByRole('heading', { level: 1, name: 'Data & Business Intelligence', exact: true })).toBeVisible()
  await expect.poll(async () => (await latestProgress(page)).activeRoleId).toBe('data-intelligence')
  await main.getByRole('link', { name: 'Learning paths', exact: true }).click()
  await expect(search).toHaveValue('BI')
  await expect(status).toHaveText('Showing 1 of 12 learning paths')
})

test('business function buttons intersect with search and retain both filters on return', async ({ page }) => {
  await page.goto('/#/roles')
  const main = page.getByRole('main')
  const functions = main.getByRole('group', { name: 'Filter by business function', exact: true })
  const allRoles = functions.getByRole('button', { name: 'All roles', exact: true })
  const finance = functions.getByRole('button', { name: 'Finance, Procurement & Compliance', exact: true })
  const search = main.getByRole('searchbox', { name: 'Search learning paths' })
  const status = main.getByRole('status').filter({ hasText: /Showing \d+ of 12 learning paths/ })
  const pathLinks = main.locator('a[href^="#/path/"]')
  const procurement = main.getByRole('link', { name: /Procurement & Supplier Management/ })

  await expect(allRoles).toHaveAttribute('aria-pressed', 'true')
  await expect(functions.getByRole('button')).toHaveCount(6)
  await expect(status).toBeHidden()
  await finance.focus()
  await page.keyboard.press('Space')
  await expect(finance).toHaveAttribute('aria-pressed', 'true')
  await expect(allRoles).toHaveAttribute('aria-pressed', 'false')
  await expect(status).toHaveText('Showing 3 of 12 learning paths')
  await expect(pathLinks).toHaveCount(3)
  await expect(procurement).toBeVisible()

  await search.fill('BI')
  await expect(status).toHaveText('Showing 0 of 12 learning paths')
  await expect(main.getByRole('heading', { name: 'No matching learning paths', exact: true })).toBeVisible()
  await main.getByRole('button', { name: 'Clear search', exact: true }).click()
  await expect(search).toHaveValue('')
  await expect(finance).toHaveAttribute('aria-pressed', 'true')
  await expect(status).toHaveText('Showing 3 of 12 learning paths')

  await search.fill('Compare supplier quotes')
  await expect(status).toHaveText('Showing 1 of 12 learning paths')
  await procurement.click()
  await expect(page).toHaveURL(/#\/path\/procurement$/)
  await main.getByRole('link', { name: 'Learning paths', exact: true }).click()
  await expect(search).toHaveValue('Compare supplier quotes')
  await expect(finance).toHaveAttribute('aria-pressed', 'true')
  await expect(status).toHaveText('Showing 1 of 12 learning paths')

  await search.fill('BI')
  await expect(status).toHaveText('Showing 0 of 12 learning paths')
  await allRoles.click()
  await expect(search).toHaveValue('BI')
  await expect(allRoles).toHaveAttribute('aria-pressed', 'true')
  await expect(finance).toHaveAttribute('aria-pressed', 'false')
  await expect(status).toHaveText('Showing 1 of 12 learning paths')
  await expect(pathLinks).toHaveCount(1)
  await expect(pathLinks).toContainText('Data & Business Intelligence')
})

test('existing progress and certificates survive expansion and a new role keeps separate progress', async ({ page }) => {
  const support = roles.find(role => role.id === 'support')!
  const supportLesson = roleModules(support.id)[0]
  const legacyPrompt = prompts.find(prompt => prompt.moduleId === leadershipLessons[0].id)!
  const completedModuleIds = leadershipLessons.map(lesson => lesson.id)
  const completedAt = Object.fromEntries(completedModuleIds.map(id => [id, '2026-12-01T12:00:00.000Z']))
  const legacyProgress: Progress = {
    ...emptyProgress(), activeRoleId: leadership.id, completedModuleIds, completedAt,
    bookmarkedPrompts: [legacyPrompt.id], masteryPercentage: 17, earnedBadges: { leadership: [...levels] },
    quizScores: Object.fromEntries(completedModuleIds.map(id => [id, { latest: 100, best: 100, attempts: 1 }])),
    certificateName: 'Alex Taylor',
  }
  await page.goto('/#/progress')
  await page.evaluate(({ key, progress }) => localStorage.setItem(key, JSON.stringify(progress)), { key: storageKey, progress: legacyProgress })
  await page.reload()
  const pathProgress = page.getByRole('progressbar', { name: 'Learning path completion' })
  await expect(pathProgress).toHaveAttribute('value', '100')
  await expect(page.getByRole('progressbar', { name: 'Academy completion' })).toHaveAttribute('value', String(Math.round(600 / modules.length)))
  await expect(page.getByRole('textbox', { name: 'Name on certificate' })).toHaveValue('Alex Taylor')
  await page.getByRole('combobox', { name: 'Learning path', exact: true }).selectOption(support.id)
  await expect(pathProgress).toHaveAttribute('value', '0')
  await expect(page.getByRole('button', { name: 'Download certificate' })).toHaveCount(0)

  await openLesson(page, supportLesson)
  await completeLesson(page, supportLesson)
  await page.goto('/#/progress')
  await expect(pathProgress).toHaveAttribute('value', '17')
  expect(await latestProgress(page)).toMatchObject({
    activeRoleId: support.id, completedModuleIds: [...completedModuleIds, supportLesson.id], bookmarkedPrompts: [legacyPrompt.id],
  })
  await page.getByRole('combobox', { name: 'Learning path', exact: true }).selectOption(leadership.id)
  await expect(page.getByRole('button', { name: 'Download certificate' })).toBeEnabled()
})

test('quiz gating, retries, role switches and reload preserve separate progress', async ({ page }) => {
  const [firstLesson, resumedLesson] = leadershipLessons
  await page.goto('/#/')
  await page.getByRole('link', { name: new RegExp(leadership.name) }).click()
  await page.getByRole('link', { name: new RegExp(firstLesson.title) }).click()
  await expect(page.getByRole('button', { name: /^Check answers?$/ })).toBeDisabled()
  await checkKnowledge(page, firstLesson, false)
  await expect(page.getByRole('button', { name: 'Mark complete', exact: true, disabled: false })).toHaveCount(0)
  await expect.poll(async () => (await latestProgress(page)).quizScores[firstLesson.id]?.attempts).toBe(1)
  await page.getByRole('button', { name: 'Try again', exact: true }).click()
  await completeLesson(page, firstLesson)
  expect((await latestProgress(page)).quizScores[firstLesson.id]).toEqual({ latest: 100, best: 100, attempts: 2 })

  await page.goto('/#/')
  await expect(page.getByRole('heading', { name: 'Continue your learning path' })).toBeVisible()
  await expect(page.getByText(`${leadership.name} · Next: ${resumedLesson.title}`)).toBeVisible()
  await expect(page.getByRole('progressbar', { name: 'Current role progress' })).toHaveAttribute('value', '17')
  await page.getByRole('link', { name: 'Resume learning' }).click()
  await expect(page.getByRole('heading', { level: 1, name: resumedLesson.title })).toBeVisible()
  await completeLesson(page, resumedLesson)
  await page.goto('/#/')
  await page.getByRole('link', { name: new RegExp(sales.name) }).click()
  await expect(page.getByRole('progressbar', { name: `${sales.name} progress` })).toHaveAttribute('value', '0')
  await page.getByRole('link', { name: new RegExp(salesLesson.title) }).click()
  await completeLesson(page, salesLesson)
  await page.reload()
  expect(await latestProgress(page)).toMatchObject({
    activeRoleId: sales.id,
    completedModuleIds: [firstLesson.id, resumedLesson.id, salesLesson.id],
    masteryPercentage: Math.round(300 / modules.length),
  })

  await page.goto('/#/progress')
  const rolePicker = page.getByRole('combobox', { name: 'Learning path', exact: true })
  const roleCompletion = page.getByRole('progressbar', { name: 'Learning path completion' })
  await expect(rolePicker).toHaveValue(sales.id)
  await expect(roleCompletion).toHaveAttribute('value', '17')
  await rolePicker.selectOption(leadership.id)
  await expect(roleCompletion).toHaveAttribute('value', '33')
  await expect(page.getByRole('progressbar', { name: 'Beginner completion' })).toHaveAttribute('value', '100')
  await expect(page.getByRole('progressbar', { name: 'Intermediate completion' })).toHaveAttribute('value', '0')
})

test('two tabs on different pathways keep both completions without reselecting each other’s role', async ({ page, context }) => {
  const firstLesson = leadershipLessons[0]
  await openLesson(page, firstLesson)
  const secondTab = await context.newPage()
  await openLesson(secondTab, salesLesson)
  await completeLesson(page, firstLesson)
  await completeLesson(secondTab, salesLesson)

  await expect(page.getByRole('heading', { level: 1, name: firstLesson.title })).toBeVisible()
  await expect(secondTab.getByRole('heading', { level: 1, name: salesLesson.title })).toBeVisible()
  expect(await latestProgress(page)).toMatchObject({
    activeRoleId: sales.id, completedModuleIds: [firstLesson.id, salesLesson.id],
  })
  await page.goto('/#/progress')
  await expect(page.getByRole('combobox', { name: 'Learning path', exact: true })).toHaveValue(sales.id)
  await expect(page.getByRole('progressbar', { name: 'Academy completion' })).toHaveAttribute('value', String(Math.round(200 / modules.length)))
})

test('completing a role earns tier badges and unlocks a printable, downloadable certificate', async ({ page }) => {
  await page.goto(`/#/path/${leadership.id}`)
  await page.goto('/#/progress')
  await expect(page.getByText('Complete every lesson in this learning path to unlock your certificate.')).toBeVisible()
  for (const lesson of leadershipLessons) {
    await openLesson(page, lesson)
    await completeLesson(page, lesson)
  }
  await page.goto('/#/progress')
  await expect(page.getByRole('progressbar', { name: 'Learning path completion' })).toHaveAttribute('value', '100')
  await expect(page.getByRole('progressbar', { name: 'Academy completion' })).toHaveAttribute('value', String(Math.round(600 / modules.length)))
  for (const level of levels) {
    await expect(page.getByLabel(`${level} badge earned`)).toBeVisible()
    await expect(page.getByRole('progressbar', { name: `${level} completion` })).toHaveAttribute('value', '100')
  }
  expect((await latestProgress(page)).earnedBadges[leadership.id]).toEqual([...levels])

  const name = 'Alex & Morgan'
  const nameInput = page.getByRole('textbox', { name: 'Name on certificate' })
  const print = page.getByRole('button', { name: 'Print certificate' })
  const download = page.getByRole('button', { name: 'Download certificate' })
  const certificate = page.locator('#academy-certificate')
  await expect(download).toBeDisabled()
  await expect(print).toBeDisabled()
  await nameInput.fill(name)
  await expect(certificate).toContainText(name)
  await expect(certificate).toContainText(leadership.name)
  await expect(certificate).toContainText('Identity and practical proficiency have not been verified.')
  await page.reload()
  await expect(nameInput).toHaveValue(name)

  await page.evaluate(() => { window.print = () => document.documentElement.setAttribute('data-print-called', 'yes') })
  await print.click()
  await expect(page.locator('html')).toHaveAttribute('data-print-called', 'yes')
  await page.emulateMedia({ media: 'print' })
  await expect(certificate).toBeVisible()
  await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeHidden()
  const printed = await page.pdf({ preferCSSPageSize: true, printBackground: true })
  const pdf = printed.toString('latin1')
  expect(pdf).toMatch(/^%PDF-/)
  expect(pdf.match(/\/Type \/Page\b/g)).toHaveLength(1)
  await page.emulateMedia({ media: 'screen' })
  const downloaded = page.waitForEvent('download')
  await download.click()
  const file = await downloaded
  expect(file.suggestedFilename()).toMatch(/\.html$/)
  const certificatePage = await page.context().newPage()
  const downloadedHtml = await readFile(await file.path(), 'utf8')
  await certificatePage.setContent(downloadedHtml)
  expect(file.suggestedFilename()).toBe('sherweb-copilot-certificate-of-completion.html')
  await expect(certificatePage.getByRole('heading', { name: 'Certificate of completion' })).toBeVisible()
  await expect(certificatePage.getByText(/Identity and practical proficiency have not been verified/)).toBeVisible()
  await expect(certificatePage.getByText(name)).toBeVisible()
  await expect(certificatePage.getByText(leadership.name)).toBeVisible()
  await certificatePage.close()
})

test('exports a backup, rejects an invalid import and restores progress after reset', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  const lesson = leadershipLessons[0]
  const prompt = prompts.find(item => item.moduleId === lesson.id)!
  await openLesson(page, lesson)
  const card = page.getByRole('article', { name: prompt.title, exact: true })
  await card.getByRole('button', { name: 'Save prompt', exact: true }).click()
  await card.getByRole('button', { name: 'Copy prompt', exact: true }).click()
  await completeLesson(page, lesson)
  await page.goto('/#/progress')

  const backupDownload = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export progress' }).click()
  const backup = await backupDownload
  const backupBuffer = await readFile(await backup.path())
  expect(backup.suggestedFilename()).toMatch(/\.json$/)
  const backupProgress = JSON.parse(backupBuffer.toString('utf8'))
  expect(backupProgress).toMatchObject({
    version: 1, activeRoleId: leadership.id, completedModuleIds: [lesson.id],
    bookmarkedPrompts: [prompt.id], copiedPrompts: { [prompt.id]: { count: 1 } },
    quizScores: { [lesson.id]: { best: 100 } },
  })
  expect(backupProgress.copiedPrompts[prompt.id]).not.toHaveProperty('text')

  const invalidUpload = page.waitForEvent('filechooser')
  await page.getByRole('button', { name: 'Import progress' }).click()
  await (await invalidUpload).setFiles({ name: 'invalid.json', mimeType: 'application/json', buffer: Buffer.from('{"version":2}') })
  await expect(page.getByRole('alert')).toBeVisible()
  expect((await latestProgress(page)).completedModuleIds).toEqual([lesson.id])

  await page.getByRole('button', { name: 'Reset progress', exact: true }).click()
  const resetDialog = page.getByRole('dialog', { name: 'Reset saved progress?' })
  await resetDialog.getByRole('button', { name: 'Reset progress', exact: true }).click()
  await expect.poll(async () => (await latestProgress(page)).completedModuleIds).toEqual([])
  await page.reload()
  expect(await latestProgress(page)).toMatchObject({ activeRoleId: null, bookmarkedPrompts: [], copiedPrompts: {} })

  const validUpload = page.waitForEvent('filechooser')
  await page.getByRole('button', { name: 'Import progress' }).click()
  await (await validUpload).setFiles({ name: 'academy-backup.json', mimeType: 'application/json', buffer: backupBuffer })
  const replaceDialog = page.getByRole('dialog', { name: 'Replace saved progress?' })
  await replaceDialog.getByRole('button', { name: 'Replace progress', exact: true }).click()
  await expect.poll(async () => (await latestProgress(page)).completedModuleIds).toEqual([lesson.id])
  await page.reload()
  expect(await latestProgress(page)).toEqual(backupProgress)
})

test('feature filters intersect and the accessible drawer links to a real lesson', async ({ page }) => {
  await page.goto('/#/features')
  await page.getByRole('combobox', { name: 'App', exact: true }).selectOption({ label: 'Teams' })
  await page.getByRole('combobox', { name: 'Skill level', exact: true }).selectOption({ label: 'Intermediate' })
  await page.getByRole('combobox', { name: 'Use case', exact: true }).selectOption({ label: 'Summarise' })
  await expect(page.getByRole('button', { name: 'Excel formulas and workbook analysis', exact: true })).toHaveCount(0)
  const target = features.find(feature => feature.title === 'Teams Intelligent Recap')!
  await page.getByLabel('Search features', { exact: true }).fill('Intelligent Recap')
  await expect(page.getByRole('button', { name: 'Copilot in Teams meetings', exact: true })).toHaveCount(0)
  const card = page.getByRole('button', { name: target.title, exact: true })
  await card.click()
  const drawer = page.getByRole('dialog', { name: target.title })
  await expect(drawer).toBeVisible()
  await expect(drawer.getByText(target.prerequisites)).toBeVisible()
  await expect(drawer.getByRole('link', { name: target.sources[0].label })).toHaveAttribute('href', target.sources[0].url)
  await page.keyboard.press('Escape')
  await expect(drawer).toHaveCount(0)
  await card.click()
  const linkedLesson = modulesById.get(target.moduleIds[0])!
  await drawer.getByRole('link', { name: new RegExp(linkedLesson.title) }).click()
  await expect(page.getByRole('heading', { level: 1, name: linkedLesson.title })).toBeVisible()
})

test('prompt library filters, personalised clipboard text and saved prompts persist', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/#/prompts')
  await page.getByRole('combobox', { name: 'Role', exact: true }).selectOption({ label: leadership.name })
  await page.getByRole('combobox', { name: 'App', exact: true }).selectOption({ label: 'Copilot Chat' })
  await page.getByRole('combobox', { name: 'Skill level', exact: true }).selectOption({ label: 'Beginner' })
  const target = prompts.find(prompt => prompt.moduleId === leadershipLessons[0].id)!
  await page.getByLabel('Search prompts', { exact: true }).fill(target.title)
  const card = page.getByRole('article', { name: target.title, exact: true })
  await expect(page.getByRole('article')).toHaveCount(1)
  await card.getByRole('button', { name: 'Customise', exact: true }).click()
  await card.getByLabel('Pilot name', { exact: true }).fill('North region trial')
  await card.getByLabel('Approved update excerpts', { exact: true }).fill('Forty participants completed onboarding.')
  await card.getByRole('checkbox', { name: 'Remember this draft when I copy' }).check()
  await card.getByRole('button', { name: 'Copy prompt', exact: true }).click()
  await expect(page.getByRole('status').getByText(/copied/i)).toBeVisible()
  const expectedText = promptText(target, { 'Pilot name': 'North region trial', 'Approved update excerpts': 'Forty participants completed onboarding.' })
  expect(await clipboardText(page)).toBe(expectedText)
  await card.getByRole('button', { name: 'Save prompt', exact: true }).click()
  await page.reload()

  await page.getByRole('button', { name: 'My saved prompts', exact: true }).or(page.getByRole('tab', { name: 'My saved prompts', exact: true })).click()
  await expect(card).toBeVisible()
  await card.getByRole('button', { name: 'Customise', exact: true }).click()
  await expect(card.getByLabel('Pilot name', { exact: true })).toHaveValue('North region trial')
  await expect(card.getByLabel('Approved update excerpts', { exact: true })).toHaveValue('Forty participants completed onboarding.')
  expect(await latestProgress(page)).toMatchObject({
    bookmarkedPrompts: [target.id], copiedPrompts: { [target.id]: { text: expectedText, count: 1 } },
  })
  await card.getByRole('button', { name: 'Remove saved prompt', exact: true }).click()
  await expect(card).toHaveCount(0)
})

test('every library and lesson copy button writes the correct prompt to the clipboard', async ({ page, context }) => {
  test.setTimeout(180_000)
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/#/prompts')
  const articles = page.getByRole('article')
  await expect(articles).toHaveCount(prompts.length)
  for (const [index, prompt] of prompts.entries()) {
    const card = articles.nth(index)
    await expect(card).toHaveAccessibleName(prompt.title)
    await card.getByRole('button', { name: 'Copy prompt', exact: true }).click()
    await expect.poll(() => clipboardText(page), { message: prompt.title }).toBe(promptText(prompt))
  }
  for (const lesson of allModules) {
    await openLesson(page, lesson)
    for (const prompt of prompts.filter(item => item.moduleId === lesson.id)) {
      const card = page.getByRole('article', { name: prompt.title, exact: true })
      await card.getByRole('button', { name: 'Copy prompt', exact: true }).click()
      await expect.poll(() => clipboardText(page), { message: prompt.title }).toBe(promptText(prompt))
    }
  }
  const copied = (await latestProgress(page)).copiedPrompts
  expect(Object.keys(copied)).toHaveLength(prompts.length)
  for (const prompt of prompts) expect(copied[prompt.id].count).toBe(2)
})

test('mobile navigation, theme reload and layouts work at a narrow viewport', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 })
  await page.goto('/#/')
  const menu = page.getByRole('button', { name: 'Open menu' })
  const nav = page.getByRole('navigation', { name: 'Main navigation' })
  await expect(nav).toBeHidden()
  await menu.click()
  await expect(nav).toBeVisible()
  await nav.getByRole('link', { name: 'Feature explorer' }).click()
  await expect(nav).toBeHidden()
  await expect(page.getByRole('heading', { level: 1, name: 'Feature explorer' })).toBeVisible()

  await page.getByRole('button', { name: 'Switch to dark mode' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.getByRole('button', { name: 'Switch to light mode' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')

  const routes = ['/', '/roles', `/path/${leadership.id}`, `/lesson/${leadershipLessons[0].id}`, '/features', '/prompts', '/progress']
  for (const width of [360, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    for (const route of routes) {
      await page.goto(`/#${route}`)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await expect.poll(
        () => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth),
        { message: `${route} at ${width}px` },
      ).toBe(true)
    }
  }
})
