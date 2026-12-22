import raw from './order.json'
import {
  asRequest,
  invoiceSnapshot,
  isMatched,
  type Bill,
  type Line,
  type Order,
} from '../domain/order'

type SourceLine = (typeof raw.items)[number]

function readLine(item: SourceLine): Line {
  const {
    id,
    clientName,
    quantity,
    unit,
    supplierName,
    supplierSku,
    unitPriceKopecks,
    lineTotalKopecks,
    shippingEta,
  } = item
  if (item.status === 'pending') return asRequest(item)
  if (
    item.status !== 'matched' ||
    !supplierName ||
    !supplierSku ||
    unitPriceKopecks === null ||
    !Number.isSafeInteger(unitPriceKopecks) ||
    lineTotalKopecks === null ||
    unitPriceKopecks * quantity !== lineTotalKopecks
  ) {
    throw new Error(`Проверьте предложение по позиции № ${id}`)
  }
  return {
    id,
    clientName,
    quantity,
    unit,
    status: 'matched',
    supplierName,
    supplierSku,
    unitPriceKopecks,
    lineTotalKopecks,
    shippingEta,
  }
}

export const orderNumber = raw.number
export const payer = raw.payer
const lines = raw.items.map(readLine)

// Состав из приложенного PDF зафиксирован отдельно от результатов подбора.
const invoiceLineIds = [1, 2, 3, 4, 5, 6, 7, 8, 9]
const invoiceLines = invoiceLineIds.map((id) => {
  const line = lines.find((item) => item.id === id)
  if (!line || !isMatched(line)) throw new Error(`В счёте отсутствует предложение № ${id}`)
  return line
})
const document = invoiceSnapshot(raw.invoice, invoiceLines)

if (
  raw.totalCount !== lines.length ||
  raw.processedCount !== lines.filter(isMatched).length ||
  raw.currency !== 'RUB' ||
  document.totalKopecks !== raw.totalKopecks ||
  raw.paymentStatus !== 'unpaid'
) {
  throw new Error('Данные заявки расходятся с учебным счётом')
}

const bill: Bill = { document, paymentStatus: raw.paymentStatus }

// Это срезы работы менеджера. Этап задаётся явно и не вычисляется из количества.
export const scenarios = [
  {
    id: 1,
    title: 'Заявка получена',
    detail: 'Подбор ещё не начался',
    stage: 'received',
    lines: lines.map(asRequest),
    bills: [],
  },
  {
    id: 2,
    title: 'Идёт подбор',
    detail: 'Подобрано 4 из 10 позиций',
    stage: 'matching',
    lines: lines.map((item, index) => (index < 4 ? item : asRequest(item))),
    bills: [],
  },
  {
    id: 3,
    title: 'Подобрано 9 из 10 позиций',
    detail: 'Счёт ещё не выставлен',
    stage: 'matching',
    lines,
    bills: [],
  },
  {
    id: 4,
    title: 'Счёт выставлен',
    detail: 'В счёте 9 позиций, одна в подборе',
    stage: 'matching',
    lines,
    bills: [bill],
  },
] as const satisfies readonly (Order & { id: number; title: string; detail: string })[]

export type Scenario = (typeof scenarios)[number]
export const defaultScenario = scenarios[3]
