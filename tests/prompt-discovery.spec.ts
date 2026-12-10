import { expect, test } from '@playwright/test'
import { promptFields, prompts, promptsById, promptText } from '../src/data/prompts'

test('prompt search and role filtering keep Cowork training distinct', async ({ page }) => {
  await page.goto('/#/prompts')
  const search = page.getByRole('searchbox', { name: 'Search prompts' })
  const role = page.getByRole('combobox', { name: 'Role', exact: true })
  const cards = page.getByRole('article')
  const coworkCount = prompts.filter(prompt => prompt.app === 'Cowork').length

  await search.fill('  COWORK TRAINING  ')
  await expect(cards).toHaveCount(coworkCount)
  await expect(cards.getByText('Cowork training', { exact: true })).toHaveCount(coworkCount)
  await search.clear()
  await role.selectOption('cowork')
  await expect(cards).toHaveCount(coworkCount)
  await expect(cards.getByText('Cowork training', { exact: true })).toHaveCount(coworkCount)

  for (const roleId of ['finance', 'leadership', 'it', 'marketing']) {
    await role.selectOption(roleId)
    const roleCount = prompts.filter(prompt => prompt.roleId === roleId && prompt.app !== 'Cowork').length
    await expect(cards).toHaveCount(roleCount)
    await expect(cards.getByText('Cowork training', { exact: true })).toHaveCount(0)
  }
})

test('copying an unfinished prompt gives a reminder and preserves the copied template', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, 'clipboard', { configurable: true, get: () => ({
      writeText: async (text: string) => { document.documentElement.dataset.testClipboard = text },
    }) })
  })
  await page.goto('/#/prompts')
  const prompt = promptsById.get('cowork-delegate:1')!
  await page.getByRole('searchbox', { name: 'Search prompts' }).fill(prompt.title)
  const card = page.getByRole('article', { name: prompt.title, exact: true })
  const copy = card.getByRole('button', { name: 'Copy prompt', exact: true })
  const toast = page.locator('.toast-region')
  const clipboard = page.locator('html')
  await expect(card.getByRole('button', { name: 'Customise' })).toHaveAttribute('aria-expanded', 'false')
  await copy.click()
  await expect(clipboard).toHaveAttribute('data-test-clipboard', promptText(prompt))
  await expect(toast).toHaveText('Prompt copied to clipboard. Replace bracketed fields before sending.')

  await card.getByRole('button', { name: 'Customise' }).click()
  const fields = promptFields(prompt)
  const values = Object.fromEntries(fields.map((field, index) => [field, `Practice note [${index + 1}]`]))
  const explicitlyUnfilled = { ...values, [fields[0]]: `[${fields[0]}]` }
  for (const field of fields) {
    await card.getByRole('textbox', { name: field, exact: true }).fill(explicitlyUnfilled[field])
  }
  await copy.click()
  await expect(clipboard).toHaveAttribute('data-test-clipboard', promptText(prompt, explicitlyUnfilled))
  await expect(toast).toHaveText('Prompt copied to clipboard. Replace bracketed fields before sending.')

  await card.getByRole('textbox', { name: fields[0], exact: true }).fill(values[fields[0]])
  await copy.click()
  await expect(clipboard).toHaveAttribute('data-test-clipboard', promptText(prompt, values))
  await expect(toast).toHaveText('Prompt copied to clipboard.')
})
