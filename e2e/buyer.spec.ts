import { readFile } from 'node:fs/promises'
import { test, expect, type Page } from '@playwright/test'
import { AxeBuilder } from '@axe-core/playwright'

async function scenario(page: Page, id: number) {
  const button = page.getByRole('button', { name: /^Демо/ })
  await button.click()
  await page
    .getByRole('region', { name: 'Демонстрационные сценарии' })
    .getByRole('button', { name: new RegExp('^' + id + ' ') })
    .click()
  await expect(button).toHaveAttribute('aria-expanded', 'false')
}

test.beforeEach(async ({ page }) => {
  await page.goto('./')
  await expect(page.getByRole('heading', { name: 'Заявка № 853933' })).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
})

test('Оригинальный счёт и отличия двух тройников', async ({ page }) => {
  const rows = page.locator('tbody tr')
  await expect(rows).toHaveCount(10)
  await expect(rows.nth(4)).toContainText('Тройник DN110 45°')
  await expect(rows.nth(4)).toContainText('5 880 ₽')
  await expect(rows.nth(9)).toContainText('Тройник DN160/110 45°')
  await expect(rows.nth(9)).toContainText('В счёт не входит')
  await expect(rows.nth(9)).not.toContainText('₽')
  await expect(page.locator('.shipping').filter({ hasText: '2–3 рабочих дня' })).toHaveCount(7)
  await expect(page.locator('.shipping').filter({ hasText: '5–7 рабочих дней' })).toHaveCount(2)
  await expect(page.locator('.amount')).toContainText('131 786 ₽')
  await expect(page.locator('.payment')).toHaveText('Не оплачен')
  const download = page.waitForEvent('download')
  await page.getByRole('link', { name: 'Скачать счёт (PDF)' }).click()
  const file = await download
  expect(file.suggestedFilename()).toBe('invoice-demo.pdf')
  expect(
    (await readFile(await file.path())).equals(await readFile('public/materials/invoice-demo.pdf')),
  ).toBe(true)
  await expect(page.locator('.payment')).toHaveText('Не оплачен')
})

test('Все четыре состояния и фильтры без изменения итогов или нумерации', async ({ page }) => {
  const download = page.getByRole('link', { name: 'Скачать счёт (PDF)' })
  const rows = page.locator('tbody tr')
  await scenario(page, 1)
  await expect(rows).toHaveCount(10)
  await expect(page.locator('.guidance')).toContainText('Пока ничего делать не нужно')
  await expect(page.locator('.filters, .amount, .payment, .waiting')).toHaveCount(0)
  await expect(page.locator('body')).not.toContainText('₽')
  await expect(download).toHaveCount(0)
  await page.getByRole('button', { name: 'Этапы' }).click()
  await expect(page.locator('[aria-current=step]')).toContainText('Заявка получена')
  await page.keyboard.press('Escape')

  await scenario(page, 2)
  await expect(page.locator('.amount')).toContainText('54 734 ₽')
  await expect(page.locator('.guidance')).toContainText('Ответ не требуется')
  await expect(download).toHaveCount(0)
  await page.getByRole('button', { name: 'В подборе 6' }).click()
  await expect(rows).toHaveCount(6)
  await expect(rows.first()).toContainText('Тройник DN110 45°')
  await expect(page.locator('tbody')).not.toContainText('₽')
  await expect(page.locator('.amount')).toContainText('54 734 ₽')
  await page.getByRole('button', { name: 'Подобраны' }).click()
  await expect(rows).toHaveCount(4)

  await scenario(page, 3)
  await expect(rows).toHaveCount(10)
  await expect(page.getByRole('button', { name: 'Все' })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.amount')).toContainText('131 786 ₽')
  await expect(page.locator('.guidance')).toContainText('Ваш ответ пока не требуется')
  await expect(page.locator('.finance-note')).toContainText('Счёт ещё не выставлен')
  await expect(download).toHaveCount(0)

  await scenario(page, 4)
  await expect(page.locator('.guidance')).toContainText('Сейчас от вас ничего не требуется')
  await page.getByRole('button', { name: 'В подборе 1' }).click()
  await expect(rows).toHaveCount(1)
  await expect(rows.getByRole('rowheader')).toContainText('10')
  await expect(rows).toContainText('DN160/110')
  await expect(page.locator('.amount')).toContainText('131 786 ₽')
  await expect(download).toBeVisible()
  await page.getByRole('button', { name: 'Все' }).click()
  await expect(rows).toHaveCount(10)
})

test('Реквизиты, клавиатура и возврат фокуса', async ({ page, browserName }) => {
  // В WebKit на macOS полный обход элементов включается через Option + Tab.
  const next = browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab'
  const payer = page.getByRole('button', { name: 'Реквизиты' })
  await page.keyboard.press(next)
  await expect(payer).toBeFocused()
  await page.keyboard.press('Enter')
  const panel = page.getByRole('region', { name: 'Реквизиты плательщика' })
  for (const field of ['0000000000', '000000000', 'Учебный адрес, дом 0', 'buyer@example.com']) {
    await expect(panel.getByText(field, { exact: true })).toBeVisible()
  }
  await page.keyboard.press('Escape')
  await expect(payer).toBeFocused()
  await expect(panel).toBeHidden()
  await page.keyboard.press(next)
  await expect(page.getByRole('button', { name: /Демо/ })).toBeFocused()
  await page.keyboard.press(next)
  await page.keyboard.press('Space')
  await expect(page.locator('[aria-current=step]')).toContainText('Подбираем товары')
  await expect(page.locator('.timeline-note')).toContainText(
    'Состав и сумма выставленного счёта не изменятся',
  )
  await page.getByRole('heading', { name: 'Заявка № 853933' }).click()
  await expect(page.locator('.flyout')).toHaveCount(0)
})

test('На узком экране нет выхода текста и кнопок за границы', async ({ page, isMobile }) => {
  const widths = isMobile
    ? [320, 360, 375, 390, 430]
    : [640, 768, 897, 992, 993, 1024, 1180, 1280, 1440]
  for (const width of widths) {
    await page.setViewportSize({ width, height: 800 })
    const errors = await page.evaluate(() => {
      const nodes = Array.from(
        document.querySelectorAll<HTMLElement>(
          'main, button, a, tbody tr, td, .product-pair, .summary, .financial, .processing',
        ),
      )
      return nodes
        .filter(
          (el) =>
            el.clientWidth > 0 &&
            (el.getBoundingClientRect().right > innerWidth + 1 ||
              el.scrollWidth > el.clientWidth + 1),
        )
        .map((el) => el.tagName + ' ' + el.className)
    })
    expect(errors, `Ширина ${width}px`).toEqual([])
  }
})

test('Автоматическая проверка доступности', async ({ page }) => {
  for (const toggle of [null, 'Этапы', 'Реквизиты', /^Демо/]) {
    if (toggle) await page.getByRole('button', { name: toggle }).click()
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze()
    expect(violations.map(({ id, nodes }) => [id, nodes.map((n) => n.target)])).toEqual([])
    await page.keyboard.press('Escape')
  }
})
