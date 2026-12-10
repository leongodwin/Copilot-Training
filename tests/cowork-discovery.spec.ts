import { expect, test } from '@playwright/test'
import { coworkModules, coworkPracticeInputs } from '../src/data/cowork'
import { emptyProgress, storageKey } from '../src/state/progress'

test('Home and Learning paths show Cowork in relevant searches alongside twelve business roles', async ({ page }) => {
  await page.goto('/#/')
  const main = page.getByRole('main')
  const cowork = main.getByRole('link', { name: /^Copilot Cowork training/ })
  await expect(cowork).toHaveAttribute('href', '#/cowork')
  const search = main.getByRole('searchbox', { name: 'Search learning paths' })
  for (const keyword of ['Cowork', 'agents', 'delegate', 'Copilot Credits', 'Projects', 'Skills', 'approvals']) {
    await search.fill(keyword)
    await expect(cowork).toBeVisible()
    await expect(main.getByRole('status').filter({ hasText: '1 optional path' })).toBeVisible()
    await expect(main.getByRole('heading', { name: 'No matching learning paths', exact: true })).toHaveCount(0)
  }
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Learning paths', exact: true }).click()
  await expect(search).toHaveValue('approvals')
  await cowork.click()
  await expect(main.getByRole('heading', { level: 1, name: 'Copilot Cowork training' })).toBeVisible()
  await main.getByRole('link', { name: 'Learning paths', exact: true }).click()

  await search.fill('Compare supplier quotes')
  await expect(cowork).toHaveCount(0)
  await expect(main.getByRole('status').filter({ hasText: 'Showing 1 of 12 learning paths' })).toBeVisible()
  await main.getByRole('button', { name: 'Clear search', exact: true }).click()
  await expect(main.locator('a[href^="#/path/"]')).toHaveCount(12)
  await expect(cowork).toBeVisible()

  await main.getByRole('button', { name: 'People & Learning', exact: true }).click()
  await expect(main.locator('a[href^="#/path/"]')).toHaveCount(2)
  await expect(cowork).toHaveCount(0)
  await search.fill('Cowork')
  await expect(cowork).toBeVisible()
  await expect(main.getByRole('status').filter({ hasText: 'Showing 0 of 12 role paths and 1 optional path' })).toBeVisible()
})

test('the browser saves Cowork practice files under distinct names from the pathway and lesson', async ({ page }) => {
  await page.goto('/#/cowork')
  const names: string[] = []
  for (const input of coworkPracticeInputs) {
    const ready = page.waitForEvent('download')
    await page.getByRole('link', { name: input.label, exact: true }).click()
    names.push((await ready).suggestedFilename())
  }
  expect(new Set(names).size).toBe(coworkPracticeInputs.length)
  expect(names).toContain('finance-practice-data.xlsx')

  await page.goto('/#/lesson/cowork-steer')
  const ready = page.waitForEvent('download')
  await page.getByRole('link', { name: 'Harbour Finch workbook', exact: true }).click()
  expect((await ready).suggestedFilename()).toBe('it-practice-data.xlsx')
})

test('My progress shows Cowork completion while drills return to the filtered directory', async ({ page }) => {
  await page.goto('/#/progress')
  const practice = page.getByRole('region', { name: 'Practice progress' })
  await expect(practice).toContainText('0 of 4 Cowork lessons complete · Cowork lab pending')
  const lesson = coworkModules[0].id
  const progress = {
    ...emptyProgress(), completedModuleIds: [lesson], quizScores: { [lesson]: { latest: 100, best: 100, attempts: 1 } }, coworkLabComplete: true,
  }
  await page.evaluate(({ key, record }) => localStorage.setItem(key, JSON.stringify(record)), { key: storageKey, record: progress })
  await page.reload()
  await expect(practice).toContainText('1 of 4 Cowork lessons complete · Cowork lab complete')
  await expect(page.getByRole('progressbar', { name: 'Academy completion' })).toHaveAttribute('value', '0')

  await page.goto('/#/drills')
  const track = page.getByRole('combobox', { name: 'Role', exact: true })
  await track.selectOption('cowork')
  await page.getByRole('link', { name: /Review a Cowork write or send proposal/ }).click()
  const aside = page.getByRole('complementary')
  await expect(aside.getByRole('link', { name: 'View Cowork training' })).toHaveAttribute('href', '#/cowork')
  await expect(aside.getByRole('link', { name: 'Open the Cowork practice lab' })).toHaveAttribute('href', '#/cowork-lab')
  await page.getByRole('link', { name: 'Verification drills', exact: true }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Verification drills' })).toBeVisible()
  await expect(track).toHaveValue('cowork')
  await expect(page.getByRole('main').getByRole('status')).toContainText('3 drills')
})
