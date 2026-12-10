import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'
import { capstonesByRole } from '../src/data/capstones'
import { drills, drillsById } from '../src/data/drills'
import { features } from '../src/data/features'
import { allModules, modulesById } from '../src/data/curriculum'
import { toolsForLesson } from '../src/data/access'
import { practicePacks } from '../src/data/practice-packs'
import { promptsById } from '../src/data/prompts'
import { quickStarts } from '../src/data/quick-starts'
import { reviewTopic } from '../src/data/review-questions'
import { roles } from '../src/data/roles'
import { emptyProgress, parseProgress, storageKey, type Progress } from '../src/state/progress'

test('practice content covers all roles and references real academy material', () => {
  expect(quickStarts).toHaveLength(12)
  expect(capstonesByRole.size).toBe(12)
  expect(drills.filter(drill => drill.surface !== 'Cowork')).toHaveLength(12)
  expect(drillsById.size).toBe(15)
  for (const role of roles) {
    const capstone = capstonesByRole.get(role.id)!
    expect(capstone.checks).toHaveLength(4)
    expect(capstone.moduleIds.length).toBeGreaterThan(1)
    for (const id of [...capstone.moduleIds, ...practicePacks[role.id].lessonIds]) {
      expect(modulesById.get(id)?.roleId, id).toBe(role.id)
    }
  }
  for (const task of quickStarts) {
    expect(promptsById.has(`${task.lessonId}:1`)).toBe(true)
    expect(features.some(feature => feature.id === task.featureId)).toBe(true)
  }
  for (const item of [...allModules, ...drills]) {
    const questions = reviewTopic(item.id).questions
    expect(questions[0].question).not.toBe(questions[1].question)
    for (const question of questions) expect(question.choices[question.answer]).toBeTruthy()
  }
  for (const lesson of allModules) expect(toolsForLesson(lesson).length, lesson.id).toBeGreaterThan(0)
})

test('all 37 practice files are served and the MSP kit is outside the learner build', async ({ request }) => {
  const files = ['exercise-brief.docx', 'practice-data.xlsx', 'meeting-transcript.txt']
  await Promise.all(roles.flatMap(role => files.map(async filename => {
    const response = await request.get(`/practice-packs/${role.id}/${filename}`)
    expect(response.ok(), `${role.id}/${filename}`).toBe(true)
    const body = await response.body()
    if (filename.endsWith('.txt')) expect(body.toString('utf8')).toContain(`Fictional practice transcript for ${role.name}`)
    else expect(body.subarray(0, 4)).toEqual(Buffer.from([0x50, 0x4b, 0x03, 0x04]))
  })))
  const coworkEvent = await request.get('/practice-packs/finance/cowork-test-event.txt')
  expect(coworkEvent.ok()).toBe(true)
  expect(await coworkEvent.text()).toContain('Fictional Cowork event exercise')

  const links = await readFile('msp-rollout-kit/role-links.md', 'utf8')
  for (const role of roles) expect(links).toContain(`\`#/path/${role.id}\``)
  const response = await request.get('/msp-rollout-kit/role-links.md')
  if (response.ok()) expect(await response.text()).toContain('id="root"')
  else expect(response.status()).toBe(404)
})

test('lesson exposes an actual practice download and keyboard walkthrough', async ({ page }) => {
  await page.goto('/#/lesson/finance-variance')
  const pack = page.getByRole('region', { name: 'Practice pack', exact: true })
  const download = page.waitForEvent('download')
  await pack.getByRole('link', { name: /Excel practice data/ }).click()
  expect((await download).suggestedFilename()).toBe('finance-practice-data.xlsx')
  await pack.getByText('Exercise and worked example', { exact: true }).click()
  await expect(pack.getByRole('heading', { name: 'Worked example' })).toBeVisible()
  const walkthrough = page.getByRole('region', { name: 'Excel visual walkthrough' })
  await walkthrough.locator('summary').press('Space')
  await expect(walkthrough.getByRole('heading', { name: 'Using a keyboard' })).toBeVisible()
})

test('access recommendations persist and lead to a matching lesson or fictional fallback', async ({ page }) => {
  await page.goto('/#/access')
  await page.getByRole('checkbox', { name: /^Copilot Chat/ }).check()
  await page.getByRole('button', { name: 'Save my access' }).click()
  await page.getByRole('combobox', { name: 'Role', exact: true }).selectOption('finance')
  const matches = page.getByRole('combobox', { name: 'Show', exact: true })
  await matches.selectOption('matched')
  await expect(page.locator('.access-lesson-list')).toContainText('Summarise month-end close notes')
  await expect(page.locator('.access-lesson-list')).not.toContainText('Explain budget variances in Excel')
  await matches.selectOption('practice')
  const variance = page.locator('.access-lesson-list .lesson-row').filter({ hasText: 'Explain budget variances in Excel' })
  await expect(variance).toContainText('Copilot in Excel')
  await variance.getByRole('link', { name: 'Practice pack' }).click()
  await expect(page.getByRole('combobox', { name: 'Practice pack role' })).toHaveValue('finance')
  await page.goto('/#/lesson/finance-variance')
  await expect(page.getByText('Tools to check for this lesson')).toBeVisible()
  await page.reload()
  await expect(page.getByText('Tools to check for this lesson')).toBeVisible()
})

test('a task-first route opens its prompt and named capability', async ({ page }) => {
  await page.goto('/#/quick-starts')
  await page.getByRole('searchbox', { name: 'Search quick starts' }).fill('meeting decisions')
  await page.getByRole('link', { name: /Extract meeting decisions and actions/ }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Extract meeting decisions and actions' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Copy prompt' })).toBeVisible()
  await page.getByRole('link', { name: 'Copilot in Teams meetings' }).click()
  await expect(page.getByRole('dialog', { name: 'Copilot in Teams meetings' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page).toHaveURL(/#\/features$/)
})

test('a capstone can be completed after all four criteria and stays complete on reload', async ({ page }) => {
  await page.goto('/#/capstones/finance')
  const mark = page.getByRole('button', { name: 'Mark capstone complete' })
  await expect(mark).toBeDisabled()
  await page.getByRole('textbox', { name: 'Draft notes (optional)' }).fill('Fictional practice note')
  for (const checkbox of await page.getByRole('checkbox').all()) await checkbox.check()
  await mark.click()
  await expect(page.getByText('Capstone complete', { exact: true }).first()).toBeVisible()
  await page.reload()
  await expect(page.getByRole('textbox', { name: 'Draft notes (optional)' })).toHaveValue('Fictional practice note')
  await expect(page.getByRole('button', { name: 'Reopen for revision' })).toBeVisible()
})

test('a missed verification drill queues both review stages and retains its score', async ({ page }) => {
  const drill = drills[0]
  await page.goto(`/#/drills/${drill.id}`)
  await page.getByRole('radio').nth((drill.answer + 1) % drill.choices.length).check()
  await page.getByRole('button', { name: 'Check answer', exact: true }).click()
  await expect(page.getByText(/Review your answer/)).toBeVisible()
  const key = `drill:${drill.id}`
  const progress = () => page.evaluate(key => JSON.parse(localStorage.getItem(key) ?? '{}') as Progress, storageKey)
  const first = (await progress()).reviewQueue[key]
  expect(first.stage).toBe(0)
  expect(Date.parse(first.dueAt) - Date.now()).toBeGreaterThan(2 * 24 * 60 * 60 * 1000)

  await page.goto('/#/review')
  for (const question of reviewTopic(drill.id).questions) {
    await page.getByRole('button', { name: 'Review now' }).click()
    await expect(page.getByRole('group', { name: question.question })).toBeVisible()
    await page.getByRole('radio', { name: question.choices[question.answer], exact: true }).check()
    await page.getByRole('button', { name: 'Check review answer' }).click()
    await page.getByRole('button', { name: 'Back to review queue' }).click()
  }
  await expect(page.getByRole('heading', { name: 'Your review queue is clear' })).toBeVisible()
  expect((await progress()).drillScores[drill.id]).toEqual({ latest: 0, best: 0, attempts: 1 })
})

test('expanded progress round-trips and older progress opens with empty new preferences', () => {
  const drill = drills[0]
  const example: Progress = {
    ...emptyProgress(), access: ['chat', 'excel'],
    capstones: { finance: { checkedIds: ['evidence'], notes: 'Fictional example', completedAt: null } },
    drillScores: { [drill.id]: { latest: 0, best: 0, attempts: 1 } },
    promptCollections: [{ id: 'collection-test', name: 'Test collection', variants: [{ id: 'variant-test', promptId: 'finance-brief:1', name: 'First variant', text: 'Synthetic prompt' }] }],
    reviewQueue: { [`drill:${drill.id}`]: { kind: 'drill', targetId: drill.id, stage: 0, dueAt: '2026-12-12T09:00:00.000Z' } },
  }
  expect(parseProgress(JSON.stringify(example))).toEqual(example)
  const legacy = parseProgress(JSON.stringify({ version: 1, completedModuleIds: [], bookmarkedPrompts: [], quizScores: {} }))
  expect(legacy).toEqual(emptyProgress())
})

test('prompt collections save two variants from one template and export templates by default', async ({ page }) => {
  await page.goto('/#/prompts')
  const collections = page.getByRole('button', { name: 'My collections' })
  await collections.click()
  await page.getByRole('button', { name: 'Create collection' }).click()
  const create = page.getByRole('dialog', { name: 'Create a collection' })
  await create.getByRole('textbox', { name: 'Collection name' }).fill('Fictional client collection')
  await create.getByRole('button', { name: 'Create collection' }).click()
  for (const suffix of ['one', 'two']) {
    await page.getByRole('button', { name: 'Add prompt variant' }).click()
    const add = page.getByRole('dialog', { name: 'Add prompt variant' })
    await add.getByRole('combobox', { name: 'Prompt template' }).selectOption('finance-brief:1')
    await add.getByRole('textbox', { name: 'Variant name' }).fill(`Practice ${suffix}`)
    await add.getByRole('textbox', { name: 'Prompt text' }).fill(`Fictional practice text ${suffix}`)
    await add.getByRole('button', { name: 'Save variant' }).click()
  }
  await page.reload()
  await collections.click()
  await expect(page.getByRole('article', { name: 'Practice one' })).toBeVisible()
  await expect(page.getByRole('article', { name: 'Practice two' })).toBeVisible()
  await page.getByRole('button', { name: 'Export collection' }).click()
  const dialog = page.getByRole('dialog', { name: 'Export collection' })
  const download = page.waitForEvent('download')
  await dialog.getByRole('button', { name: 'Download text file' }).click()
  const text = await readFile(await (await download).path(), 'utf8')
  expect(text).toMatch(/\[.+\]/)
  expect(text).not.toContain('Fictional practice text')
  expect(text).not.toContain('Fictional client collection')
})
