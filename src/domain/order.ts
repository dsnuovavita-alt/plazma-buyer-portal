export type Stage = 'received' | 'matching' | 'completed'
export type PaymentStatus = 'unpaid' | 'paid'

export type RequestLine = Readonly<{
  id: number
  clientName: string
  quantity: number
  unit: string
}>

export type Offer = Readonly<{
  supplierName: string
  supplierSku: string
  unitPriceKopecks: number
  lineTotalKopecks: number
  shippingEta: string | null
}>

export type MatchedLine = RequestLine & Offer & { readonly status: 'matched' }
export type Line = MatchedLine | (RequestLine & { readonly status: 'pending' })

export type Invoice = Readonly<{
  number: string
  url: string
  filename: string
  isTraining: boolean
  lines: readonly MatchedLine[]
  totalKopecks: number
}>

// Статус оплаты относится к расчётам по документу, а не к его содержимому.
export type Bill = Readonly<{ document: Invoice; paymentStatus: PaymentStatus }>

export type Order = Readonly<{
  stage: Stage
  lines: readonly Line[]
  bills: readonly Bill[]
}>

export function isMatched(line: Line): line is MatchedLine {
  return line.status === 'matched'
}

export function asRequest({ id, clientName, quantity, unit }: RequestLine): Line {
  return { id, clientName, quantity, unit, status: 'pending' }
}

export function sumLines(lines: readonly MatchedLine[]) {
  return lines.reduce((sum, line) => sum + line.lineTotalKopecks, 0)
}

// Одни и те же реквизиты товара могут измениться при последующем подборе.
// У выданного документа свои копии строк и собственный итог.
export function invoiceSnapshot(
  document: Omit<Invoice, 'lines' | 'totalKopecks'>,
  agreed: readonly MatchedLine[],
): Invoice {
  if (!agreed.length || new Set(agreed.map((item) => item.id)).size !== agreed.length) {
    throw new Error('В счёте нужны согласованные позиции без повторов')
  }
  const lines = Object.freeze(agreed.map((item) => Object.freeze({ ...item })))
  return Object.freeze({ ...document, lines, totalKopecks: sumLines(lines) })
}

export function summarize(order: Order) {
  const matched = order.lines.filter(isMatched)
  const pending = order.lines.filter((item) => item.status === 'pending')
  return {
    total: order.lines.length,
    matched: matched.length,
    pending,
    subtotalKopecks: matched.length === 0 ? null : sumLines(matched),
  }
}
