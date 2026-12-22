import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import order from '../src/data/order.json' with { type: 'json' }

// Vite не проверяет ссылки на файлы из public, собранные из данных заявки.
// Сверяем именно выданный учебный PDF по пути, который использует кнопка.
const original = '2ef1a0789df8505bd1e3615409a79b0af3f1978f07ba7931021730a383d8c7fd'
const file = new URL(`../dist/${order.invoice.url.replace(/^\//, '')}`, import.meta.url)
const digest = createHash('sha256').update(readFileSync(file)).digest('hex')

if (digest !== original) {
  throw new Error(`В сборке ${order.invoice.filename} отличается от исходного учебного счёта`)
}
