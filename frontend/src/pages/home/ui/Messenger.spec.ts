import { expect, test, type Page, type Route } from '@playwright/test'

const accountId = 'messenger-redesign-user'

function problem(route: Route, status: number) {
  return route.fulfill({
    status,
    contentType: 'application/problem+json',
    body: JSON.stringify({ title: 'Unauthorized' }),
  })
}

async function mockHome(page: Page) {
  await page.route('**/api/auth/me', (route) => route.fulfill({
    json: { id: accountId, type: 'user' },
  }))
  await page.route('**/api/me/profile', (route) => route.fulfill({
    json: { displayName: 'Аня Соколова', handle: 'anya' },
  }))
  await page.route('**/api/auth/users/refresh-tokens', (route) => problem(route, 401))
}

test('keeps drafts per conversation, restores them after reload and labels local sends', async ({ page }) => {
  await mockHome(page)
  await page.goto('/chats/anna-smirnova')

  const composer = page.getByRole('textbox', { name: 'Текст сообщения' })
  await expect(page.getByRole('heading', { name: 'Анна Смирнова' })).toBeVisible()
  await expect(page.getByText(/Локальный предпросмотр/)).toBeVisible()
  await composer.fill('Черновик для Анны')

  await page.getByRole('button', { name: /Михаил Орлов/ }).click()
  await expect(page).toHaveURL('/chats/mikhail-orlov')
  await composer.fill('Отдельный черновик для Михаила')
  await page.getByRole('button', { name: /Анна Смирнова/ }).click()
  await expect(composer).toHaveValue('Черновик для Анны')

  await page.reload()
  await expect(composer).toHaveValue('Черновик для Анны')
  await composer.press('Enter')
  await expect(composer).toHaveValue('')
  await expect(page.getByText('Черновик для Анны', { exact: true })).toBeVisible()
  await expect(page.getByText('Демонстрация · не отправлено на сервер')).toBeVisible()

  await page.reload()
  await expect(page.getByText('Черновик для Анны', { exact: true })).not.toBeVisible()
  await expect(composer).toHaveValue('')
})

test('changes details presentation without losing its route across responsive breakpoints', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await mockHome(page)
  await page.goto('/chats/anna-smirnova/materials')

  await expect(page).toHaveURL('/chats/anna-smirnova/materials')
  await expect(page.getByRole('complementary', { name: 'Материалы' })).toBeVisible()
  await expect(page.getByRole('dialog')).toHaveCount(0)

  await page.setViewportSize({ width: 1024, height: 900 })
  const dialog = page.getByRole('dialog', { name: 'Материалы: Анна Смирнова' })
  await expect(dialog).toBeVisible()
  expect((await dialog.boundingBox())?.width).toBeLessThanOrEqual(360)
  await expect(page).toHaveURL('/chats/anna-smirnova/materials')

  await page.keyboard.press('Escape')
  await expect(page).toHaveURL('/chats/anna-smirnova')
  const materialsButton = page.getByRole('button', { name: 'Материалы беседы' })
  await expect(materialsButton).toBeFocused()
  await materialsButton.click()
  await expect(dialog).toBeVisible()

  await page.setViewportSize({ width: 390, height: 844 })
  await expect(dialog).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'Материалы' })).toBeVisible()
  await expect(page.getByRole('log', { name: 'Переписка: Анна Смирнова' })).not.toBeVisible()
  await page.getByRole('button', { name: 'Закрыть материалы' }).click()
  await expect(page).toHaveURL('/chats/anna-smirnova')
  await expect(page.getByRole('heading', { name: 'Анна Смирнова' })).toBeVisible()
})

test('provides sequential mobile navigation and a direct way back to the list', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await mockHome(page)
  await page.goto('/')

  await expect(page.getByLabel('Список разговоров')).toBeVisible()
  await expect(page.getByRole('textbox', { name: 'Текст сообщения' })).not.toBeVisible()
  await page.getByRole('button', { name: /Анна Смирнова/ }).click()
  await expect(page).toHaveURL('/chats/anna-smirnova')
  await expect(page.getByLabel('Список разговоров')).not.toBeVisible()
  const history = page.getByRole('log', { name: 'Переписка: Анна Смирнова' })
  await history.evaluate((element) => { element.scrollTop = 0 })
  await page.getByRole('button', { name: 'К списку личных чатов' }).click()
  await expect(page).toHaveURL('/')
  await expect(page.getByLabel('Список разговоров')).toBeVisible()
  await page.getByRole('button', { name: /Анна Смирнова/ }).click()
  await expect.poll(() => history.evaluate((element) => element.scrollTop)).toBeLessThanOrEqual(1)
})

test('persists presentation preferences and keeps unsupported communities explicit', async ({ page }) => {
  await mockHome(page)
  await page.goto('/settings')

  await page.getByRole('button', { name: 'Тёмная' }).click()
  await expect(page.locator('html')).toHaveClass(/dark/)
  expect(await page.evaluate(() => localStorage.getItem('messenger:theme'))).toBe('dark')
  await page.reload()
  await expect(page.locator('html')).toHaveClass(/dark/)
  await expect(page.getByRole('button', { name: 'Тёмная' })).toHaveAttribute('aria-pressed', 'true')

  await page.goto('/communities')
  await expect(page.getByRole('heading', { name: 'Сообщества скоро появятся' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Сообщества ещё не подключены' })).toBeVisible()
  await page.getByRole('button', { name: 'Открыть личные разговоры' }).click()
  await expect(page).toHaveURL('/')
})

test('marks an unread conversation read only after its latest incoming message stays visible', async ({ page }) => {
  await mockHome(page)
  await page.goto('/chats/mikhail-orlov')

  const chat = page.locator('button[aria-label^="Михаил Орлов."]')
  await expect(chat).toHaveAttribute('aria-label', /2 непрочитанных/)
  await page.waitForTimeout(1_150)
  await expect(chat).not.toHaveAttribute('aria-label', /непрочитанных/)
})

test('reflows at 320 CSS pixels, 200% text and a short viewport without hiding core actions', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await mockHome(page)
  await page.goto('/chats/anna-smirnova')

  const hasHorizontalOverflow = () => page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)
  expect(await hasHorizontalOverflow()).toBe(false)
  await expect(page.getByRole('button', { name: 'К списку личных чатов' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Действия с беседой' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Прикрепить файл' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Отправить сообщение' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Эмодзи' })).not.toBeVisible()

  for (const controlName of ['К списку личных чатов', 'Действия с беседой', 'Прикрепить файл', 'Отправить сообщение']) {
    const box = await page.getByRole('button', { name: controlName }).boundingBox()
    expect(box?.width).toBeGreaterThanOrEqual(44)
    expect(box?.height).toBeGreaterThanOrEqual(44)
  }

  await page.evaluate(() => { document.documentElement.style.fontSize = '200%' })
  expect(await hasHorizontalOverflow()).toBe(false)
  await expect(page.getByRole('textbox', { name: 'Текст сообщения' })).toBeVisible()
})

test('keeps the approved desktop conversation composition visually stable', async ({ page }) => {
  await page.setViewportSize({ width: 1586, height: 992 })
  await mockHome(page)
  await page.goto('/chats/anna-smirnova/materials')
  await expect(page.getByRole('heading', { name: 'Материалы' })).toBeVisible()
  await expect(page).toHaveScreenshot('conversation-1586.png', {
    animations: 'disabled',
    caret: 'hide',
    scale: 'css',
  })
})
