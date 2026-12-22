import { useState } from 'react'
import { Clock3 } from 'lucide-react'
import { estimate, money, productName } from '../domain/format'
import type { Line, Order } from '../domain/order'

const filters = ['all', 'matched', 'pending'] as const
type Filter = (typeof filters)[number]

interface RowProps {
  line: Line
  received: boolean
  excluded: boolean
}

function ProductRow({ line, received, excluded }: RowProps) {
  const waiting = line.status === 'pending' && !received
  return (
    <tr className={line.status} role="row">
      <th scope="row" role="rowheader" className="line-id tabular-nums">
        <span className="on-card">№ </span>
        {line.id}
      </th>
      <td className="names" role="cell">
        <div className="product-pair">
          <span className="name-label">Запрос</span>
          <span>{productName(line.clientName)}</span>
          {line.status === 'matched' && (
            <>
              <span className="name-label">Предложение</span>
              <span className="font-medium">{productName(line.supplierName)}</span>
            </>
          )}
        </div>
      </td>
      <td className="qty numeric" role="cell">
        {line.quantity} {line.unit}
      </td>
      {line.status === 'matched' && (
        <>
          <td className="price numeric" role="cell">
            <span className="on-card" aria-hidden="true">
              ×{' '}
            </span>
            {money(line.unitPriceKopecks)}
          </td>
          <td className="total numeric font-medium" role="cell">
            {money(line.lineTotalKopecks)}
          </td>
          <td className="shipping numeric" role="cell">
            <span className="on-card">Отгрузка после оплаты&nbsp;— </span>
            {estimate(line.shippingEta)}
          </td>
        </>
      )}
      {waiting && (
        <td colSpan={3} role="cell" className="pending-cell">
          <span className="waiting flex items-center gap-2 font-medium">
            <Clock3 size={17} aria-hidden="true" /> В подборе
          </span>
          {excluded && (
            <span className="excluded">
              <span className="font-medium">В счёт не входит</span>
              <span className="on-card text-muted">. Цену и срок уточняем.</span>
            </span>
          )}
        </td>
      )}
    </tr>
  )
}

export function Products({ order, pendingCount }: { order: Order; pendingCount: number }) {
  const [filter, setFilter] = useState<Filter>('all')
  const rows = order.lines.filter((item) => filter === 'all' || item.status === filter)
  const received = order.stage === 'received'
  const filterLabels = { all: 'Все', matched: 'Подобраны', pending: `В подборе ${pendingCount}` }
  const showFilters = pendingCount > 0 && pendingCount < order.lines.length
  const invoicedIds = new Set(
    order.bills.flatMap((bill) => bill.document.lines.map((row) => row.id)),
  )

  return (
    <section className="products" aria-labelledby="products-title">
      <div className="products-bar flex">
        <h2 id="products-title" className="section-title">
          Товары
        </h2>
        {showFilters && (
          <div role="group" aria-label="Фильтр товаров" className="filters flex gap-2">
            {filters.map((key) => (
              <button
                type="button"
                key={key}
                aria-pressed={filter === key}
                onClick={() => setFilter(key)}
              >
                {filterLabels[key]}
              </button>
            ))}
          </div>
        )}
        <p className="sr-only" role="status">
          Показано позиций: {rows.length} из {order.lines.length}.
        </p>
      </div>
      <table role="table" className={received ? 'requests-only' : ''} aria-label="Товары в заявке">
        <thead role="rowgroup">
          <tr role="row">
            <th scope="col" role="columnheader">
              №
            </th>
            <th scope="col" role="columnheader">
              {received ? 'Товар в заявке' : 'Запрос и предложение'}
            </th>
            <th scope="col" role="columnheader">
              Кол-во
            </th>
            {!received && (
              <>
                <th scope="col" role="columnheader">
                  Цена за шт.
                </th>
                <th scope="col" role="columnheader">
                  Сумма
                </th>
                <th scope="col" role="columnheader">
                  Отгрузка после оплаты
                </th>
              </>
            )}
          </tr>
        </thead>
        <tbody role="rowgroup">
          {rows.map((item) => (
            <ProductRow
              key={item.id}
              line={item}
              received={received}
              excluded={order.bills.length > 0 && !invoicedIds.has(item.id)}
            />
          ))}
        </tbody>
      </table>
    </section>
  )
}
