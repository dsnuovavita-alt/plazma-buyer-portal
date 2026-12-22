import { Download } from 'lucide-react'
import { money, positions, productName } from '../domain/format'
import { type Bill, type Order, type summarize } from '../domain/order'
import { Steps } from './Steps'

interface Props {
  order: Order
  summary: ReturnType<typeof summarize>
}

function Processing({ order, summary }: Props) {
  const { pending, matched, total } = summary
  const received = order.stage === 'received'
  const issued = order.bills.length > 0
  const remaining = pending.length === 1 ? pending[0] : undefined
  const title = received
    ? 'Заявка получена'
    : order.stage === 'completed'
      ? 'Подбор завершён'
      : matched === 0
        ? 'Подбираем товары'
        : `Подобрано ${matched} из ${positions(total)}`

  return (
    <section className="processing" aria-labelledby="status-title">
      <div className="processing-head flex justify-between items-center">
        <h2 className="section-title" id="status-title">
          {title}
        </h2>
        <Steps order={order} />
      </div>
      {remaining ? (
        <>
          <div className="exception">
            <p>
              <span className="item-number">№ {remaining.id}</span>
              <span className="font-medium">{productName(remaining.clientName)}</span>
              <span className="whitespace-nowrap">
                {' '}
                · {remaining.quantity} {remaining.unit}
              </span>
            </p>
            <p>
              Ещё подбираем.{' '}
              <span className="font-medium">
                {issued ? 'В счёт не входит.' : 'Цена пока не учтена.'}
              </span>
            </p>
          </div>
          <p className="guidance">
            {issued ? (
              <>
                Цену согласуем отдельно.{' '}
                <span className="mobile-line">Сейчас от вас ничего не требуется.</span>
              </>
            ) : (
              'Можно сверить товары и сроки. Ваш ответ пока не требуется.'
            )}
          </p>
        </>
      ) : (
        <>
          <p className="processing-info">
            {received ? (
              `В заявке ${positions(total)}. Дальше подберём товары.`
            ) : matched === 0 ? (
              'Менеджер уже работает с заявкой. Предложений пока нет.'
            ) : pending.length > 0 ? (
              <>
                Ещё {positions(pending.length)} в подборе.{' '}
                <span className="mobile-line">Уточняем цены и сроки отгрузки.</span>
              </>
            ) : (
              `Подобрано ${positions(matched)}.`
            )}
          </p>
          <p className="guidance">
            {matched === 0
              ? 'Пока ничего делать не нужно. Список товаров уже доступен.'
              : 'Можно сверить цены. Ответ не требуется.'}
          </p>
        </>
      )}
    </section>
  )
}

function Amount({ kopecks, count }: { kopecks: number; count: number }) {
  return (
    <p className="amount flex flex-wrap items-baseline">
      <span className="tabular-nums">{money(kopecks)}</span>
      <span>за {count === 1 ? '1 позицию' : positions(count)}</span>
    </p>
  )
}

function InvoicePanel({ bill }: { bill: Bill }) {
  const { document: invoice, paymentStatus } = bill
  const file = import.meta.env.BASE_URL + invoice.url.replace(/^\//, '')
  return (
    <section className="financial invoice" aria-label="Выставленный счёт">
      <div className="invoice-head flex items-center flex-wrap">
        <h2 className="font-medium">Счёт № {invoice.number}</h2>
        <span className="payment" data-payment={paymentStatus}>
          {paymentStatus === 'paid' ? 'Оплачен' : 'Не оплачен'}
        </span>
      </div>
      <Amount kopecks={invoice.totalKopecks} count={invoice.lines.length} />
      <a
        className="download flex justify-center items-center font-semibold"
        href={file}
        download={invoice.filename}
      >
        <Download size={20} aria-hidden="true" /> Скачать счёт (PDF)
      </a>
      {invoice.isTraining && <p className="finance-note">Учебный документ. Оплата не требуется.</p>}
    </section>
  )
}

function Estimate({ summary }: { summary: Props['summary'] }) {
  return summary.subtotalKopecks === null ? (
    <section className="financial estimate empty-estimate" aria-label="Стоимость товаров">
      <h2 className="section-title">Стоимость товаров</h2>
      <p className="finance-note">Цены появятся, когда подберём первый товар.</p>
    </section>
  ) : (
    <section className="financial estimate" aria-label="Предварительная стоимость">
      <h2 className="font-medium">Стоимость подобранных товаров</h2>
      <Amount kopecks={summary.subtotalKopecks} count={summary.matched} />
      <p className="finance-note">
        Счёт ещё не выставлен.{' '}
        <span className="mobile-line">Итоговая стоимость может измениться.</span>
      </p>
    </section>
  )
}

export function OrderSummary({ order, summary }: Props) {
  return (
    <div className="summary">
      <Processing order={order} summary={summary} />
      <div className="financial-side grid">
        {order.bills.length ? (
          order.bills.map((bill) => <InvoicePanel key={bill.document.number} bill={bill} />)
        ) : (
          <Estimate summary={summary} />
        )}
      </div>
    </div>
  )
}
