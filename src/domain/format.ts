const rubles = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
  useGrouping: 'always',
})

export function money(kopecks: number) {
  return rubles.format(kopecks / 100)
}

export function positions(n: number) {
  const last = n % 10
  if (n % 100 >= 11 && n % 100 <= 14) return `${n} позиций`
  if (last === 1) return `${n} позиция`
  return `${n} ${last >= 2 && last <= 4 ? 'позиции' : 'позиций'}`
}

export function estimate(eta: string | null) {
  return eta?.replace(/ после оплаты$/, '').replace(/(\d)-(\d)/g, '$1–$2') ?? 'Уточняем срок'
}

// Число с единицей и диаметр с углом должны оставаться рядом на узкой карточке.
export function productName(name: string) {
  return name.replace(/(\d,?) (?=мм?(?:\s|$)|\d+°)/gu, '$1\u00a0')
}
