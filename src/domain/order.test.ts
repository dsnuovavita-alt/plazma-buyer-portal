import { describe, expect, it } from 'vitest'
import { defaultScenario, scenarios } from '../data/scenarios'
import raw from '../data/order.json'
import { estimate, money, positions, productName } from './format'
import { invoiceSnapshot, isMatched, summarize, type MatchedLine, type Order } from './order'

describe('Заявка № 853933', () => {
  it.each([
    [0, 0, null, 0],
    [1, 4, 5473400, 0],
    [2, 9, 13178600, 0],
    [3, 9, 13178600, 1],
  ] as const)('Срез %i считает только подобранные строки', (index, count, amount, bills) => {
    const order = scenarios[index]
    const summary = summarize(order)
    expect(summary.matched).toBe(count)
    expect(summary.pending).toHaveLength(10 - count)
    expect(summary.subtotalKopecks).toBe(amount)
    expect(order.bills).toHaveLength(bills)
    expect(order.lines.map((x) => x.id)).toEqual(raw.items.map((x) => x.id))
    for (const line of summary.pending) {
      expect(line).not.toHaveProperty('unitPriceKopecks')
      expect(line).not.toHaveProperty('supplierName')
    }
  })

  it('Можно начать подбор, пока результат по-прежнему 0 из 10', () => {
    const received = scenarios[0]
    const matching: Order = { ...received, stage: 'matching' }
    expect(matching.stage).not.toBe(received.stage)
    expect(summarize(matching)).toEqual(summarize(received))
  })

  it('Выставление счёта не завершает подбор', () => {
    expect(defaultScenario.id).toBe(4)
    expect(defaultScenario.stage).toBe('matching')
    expect(summarize(scenarios[2])).toEqual(summarize(defaultScenario))
    const [bill] = defaultScenario.bills
    expect(bill.document.lines.map((x) => x.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9])
    expect(bill.document.totalKopecks).toBe(raw.totalKopecks)
    expect(bill.paymentStatus).toBe('unpaid')
    for (const line of bill.document.lines)
      expect(line.unitPriceKopecks * line.quantity).toBe(line.lineTotalKopecks)
  })

  it('Новая цена в предложении не изменяет ранее выданный документ', () => {
    const original = defaultScenario.bills[0].document
    const source = defaultScenario.lines.filter(isMatched).map((x) => ({ ...x }))
    const snapshot = invoiceSnapshot(raw.invoice, source)
    const first = source[0]!
    first.unitPriceKopecks += 100
    first.lineTotalKopecks += first.quantity * 100
    expect(snapshot).toEqual(original)
    expect(Object.isFrozen(snapshot)).toBe(true)
    expect(Object.isFrozen(snapshot.lines)).toBe(true)
    expect(Object.isFrozen(snapshot.lines[0])).toBe(true)
    expect(() => invoiceSnapshot(raw.invoice, [first, first])).toThrow()
    expect(() => invoiceSnapshot(raw.invoice, [])).toThrow()
  })

  it('Сам факт подбора последней строки не увеличивает сумму счёта', () => {
    const [bill] = defaultScenario.bills
    // Искусственные значения только в тесте. В демонстрации позиция 10 не оценена.
    const extra: MatchedLine = {
      ...bill.document.lines[0]!,
      id: 10,
      quantity: 1,
      unitPriceKopecks: 101,
      lineTotalKopecks: 101,
    }
    const completed: Order = {
      stage: 'completed',
      lines: [...bill.document.lines, extra],
      bills: [bill],
    }
    expect(summarize(completed).subtotalKopecks).toBe(13178701)
    expect(bill.document.totalKopecks).toBe(13178600)
    const paid = { ...bill, paymentStatus: 'paid' } as const
    expect(paid.document).toBe(bill.document)
    const additional = invoiceSnapshot({ ...raw.invoice, number: 'TEST-2' }, [extra])
    const next: Order = {
      ...completed,
      bills: [paid, { document: additional, paymentStatus: 'unpaid' }],
    }
    expect(next.bills.map((x) => x.document.totalKopecks)).toEqual([13178600, 101])
  })

  it('Сохраняет копейки, типы сроков и технические характеристики', () => {
    expect(money(203800)).toMatch(/^2\s038\s₽$/)
    expect(money(203807)).toMatch(/^2\s038,07\s₽$/)
    expect(estimate(raw.items[0]!.shippingEta)).toBe('2–3 рабочих дня')
    expect(estimate(raw.items[8]!.shippingEta)).toBe('5–7 рабочих дней')
    expect(estimate(null)).toBe('Уточняем срок')
    expect(productName('Тройник DN160/110 45°')).toBe('Тройник DN160/110\u00a045°')
    expect([1, 2, 10, 11, 22].map(positions)).toEqual([
      '1 позиция',
      '2 позиции',
      '10 позиций',
      '11 позиций',
      '22 позиции',
    ])
  })
})
