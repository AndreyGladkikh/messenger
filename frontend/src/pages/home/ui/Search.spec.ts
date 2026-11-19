import { expect, test, type Page, type Route } from '@playwright/test'

const accountId = 'search-user'

function problem(route: Route, status: number) {
  return route.fulfill({
    status,
    contentType: 'application/problem+json',
    body: JSON.stringify({ title: 'Search unavailable' }),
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

test('searches with a trimmed encoded query, groups results and restores the chat filter', async ({ page }) => {
  await mockHome(page)
  await page.route('https://cdn.example.test/missing.png', (route) => route.fulfill({ status: 404 }))

  const requests: { method: string, url: string }[] = []
  await page.route('**/api/search?*', (route) => {
    requests.push({ method: route.request().method(), url: route.request().url() })
    return route.fulfill({
      json: {
        contacts: [{
          id: 'contact-1',
          type: 'user',
          title: 'Юлия Орлова',
          handle: 'julia',
        }],
        global: [{
          id: 'global-1',
          type: 'user',
          title: 'Нет аватара',
          avatarUrl: 'https://cdn.example.test/missing.png',
        }],
        messages: [{
          id: 'message-1',
          type: 'group',
          title: 'Проект Север',
          preview: 'Совпавшее сообщение',
        }],
      },
    })
  })

  await page.goto('/')
  const input = page.getByRole('searchbox', { name: 'Поиск' })
  await expect(input).toHaveAttribute('placeholder', 'Поиск')

  await input.fill('   ')
  await page.waitForTimeout(350)
  expect(requests).toHaveLength(0)

  const unreadFilter = page.getByRole('tab', { name: 'Непрочитанные' })
  await unreadFilter.click()
  await expect(unreadFilter).toHaveAttribute('aria-selected', 'true')

  await input.fill('  Юлия & Co  ')
  await page.waitForTimeout(150)
  expect(requests).toHaveLength(0)
  await expect(page.getByRole('status')).toHaveText('Ищем…')
  await expect(page.getByText('Юлия Орлова', { exact: true })).toBeVisible()

  expect(requests).toHaveLength(1)
  expect(requests[0].method).toBe('GET')
  const requestUrl = new URL(requests[0].url)
  expect(requestUrl.pathname).toBe('/api/search')
  expect(requestUrl.searchParams.get('string')).toBe('Юлия & Co')
  expect(await page.locator('[aria-label="Результаты поиска"] h2').allTextContents()).toEqual([
    'Контакты',
    'Глобальный поиск',
    'Сообщения',
  ])
  await expect(page.getByText('@julia', { exact: true })).toBeVisible()
  await expect(page.getByText('Совпавшее сообщение', { exact: true })).toBeVisible()

  const fallbackResult = page.getByRole('listitem').filter({ hasText: 'Нет аватара' })
  await expect(fallbackResult.getByRole('img')).toHaveCount(0)
  await expect(fallbackResult.getByText('НА', { exact: true })).toBeVisible()
  await expect(fallbackResult.getByText(/^@/)).toHaveCount(0)
  await expect(fallbackResult.getByRole('button')).toHaveCount(0)
  await expect(page.locator('section').getByRole('heading', { name: 'Продуктовый дизайн' })).toBeVisible()
  await expect(page.getByRole('tablist', { name: 'Фильтр чатов' })).not.toBeVisible()

  await input.fill('')
  await expect(unreadFilter).toBeVisible()
  await expect(unreadFilter).toHaveAttribute('aria-selected', 'true')
  await expect(page.getByText('Юлия Орлова', { exact: true })).not.toBeVisible()
})

test('announces loading and an empty result without sending an empty query', async ({ page }) => {
  await mockHome(page)
  let releaseSearch!: () => void
  const searchResponse = new Promise<void>((resolve) => { releaseSearch = resolve })
  let requestCount = 0

  await page.route('**/api/search?*', async (route) => {
    requestCount += 1
    await searchResponse
    await route.fulfill({ json: {} })
  })

  await page.goto('/')
  const input = page.getByRole('searchbox', { name: 'Поиск' })
  await input.fill('нет результатов')
  await page.waitForRequest('**/api/search?*')
  await expect(page.getByRole('status')).toHaveText('Ищем…')

  releaseSearch()
  await expect(page.getByRole('status')).toHaveText('Ничего не найдено')
  expect(requestCount).toBe(1)

  await input.fill('')
  await input.fill('   ')
  await page.waitForTimeout(350)
  expect(requestCount).toBe(1)
})

test('reports an error and retries only after keyboard activation', async ({ page }) => {
  await mockHome(page)
  let requestCount = 0

  await page.route('**/api/search?*', (route) => {
    requestCount += 1
    if (requestCount === 1) return problem(route, 503)
    return route.fulfill({
      json: {
        global: [{ id: 'retry-result', type: 'user', title: 'Поиск восстановлен' }],
      },
    })
  })

  await page.goto('/')
  await page.getByRole('searchbox', { name: 'Поиск' }).fill('повтор')
  await expect(page.getByRole('alert')).toContainText('Не удалось выполнить поиск.')
  expect(requestCount).toBe(1)

  const retry = page.getByRole('button', { name: 'Повторить' })
  await retry.focus()
  await retry.press('Enter')
  await expect(page.getByText('Поиск восстановлен', { exact: true })).toBeVisible()
  expect(requestCount).toBe(2)
})

test('cancels an obsolete request and never renders its late response', async ({ page }) => {
  await mockHome(page)
  let releaseFirst!: () => void
  const firstResponse = new Promise<void>((resolve) => { releaseFirst = resolve })

  await page.route('**/api/search?*', async (route) => {
    const term = new URL(route.request().url()).searchParams.get('string')
    if (term === 'первый') {
      await firstResponse
      try {
        await route.fulfill({
          json: { global: [{ id: 'old', type: 'user', title: 'Устаревший результат' }] },
        })
      } catch {
        // The AbortSignal cancels the obsolete fetch before this response is released.
      }
      return
    }

    await route.fulfill({
      json: { global: [{ id: 'new', type: 'user', title: 'Актуальный результат' }] },
    })
  })

  await page.goto('/')
  const input = page.getByRole('searchbox', { name: 'Поиск' })
  await input.fill('первый')
  await page.waitForRequest((request) => new URL(request.url()).searchParams.get('string') === 'первый')

  const cancelledRequest = page.waitForEvent('requestfailed', {
    predicate: (request) => new URL(request.url()).searchParams.get('string') === 'первый',
  })
  await input.fill('второй')
  await expect(page.getByText('Актуальный результат', { exact: true })).toBeVisible()
  const failedRequest = await cancelledRequest
  expect(failedRequest.failure()).not.toBeNull()

  releaseFirst()
  await expect(page.getByText('Устаревший результат', { exact: true })).not.toBeVisible()
})

test('keeps search usable in the mobile sidebar', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await mockHome(page)
  await page.route('**/api/search?*', (route) => route.fulfill({
    json: { global: [{ id: 'mobile', type: 'user', title: 'Мобильный результат' }] },
  }))

  await page.goto('/')
  await page.getByRole('searchbox', { name: 'Поиск' }).fill('мобильный')
  await expect(page.getByText('Мобильный результат', { exact: true })).toBeVisible()
  await expect(page.getByRole('textbox', { name: 'Текст сообщения' })).not.toBeVisible()

  const sidebar = page.locator('main > div').first()
  await expect(sidebar).toHaveCSS('width', '390px')
})
