import { Check, SlidersHorizontal } from 'lucide-react'
import { orderNumber, payer, scenarios, type Scenario } from '../data/scenarios'
import { Disclosure } from './Disclosure'

interface Props {
  order: Scenario
  onSelect: (scenario: Scenario) => void
}

export function OrderHeader({ order, onSelect }: Props) {
  return (
    <header className="order-header">
      <h1 className="font-semibold">Заявка № {orderNumber}</h1>
      <p className="payer-name">{payer.name}</p>
      <Disclosure kind="payer" label="Реквизиты" title="Реквизиты плательщика">
        <div className="payer-details">
          <p className="font-medium">{payer.name}</p>
          <dl>
            <dt>ИНН</dt>
            <dd className="tabular-nums">{payer.inn}</dd>
            <dt>КПП</dt>
            <dd className="tabular-nums">{payer.kpp}</dd>
            <dt>Адрес</dt>
            <dd>{payer.address}</dd>
            <dt>Почта</dt>
            <dd>{payer.email}</dd>
          </dl>
          {payer.isFictional && <p className="flyout-note">{payer.note}</p>}
        </div>
      </Disclosure>
      <Disclosure
        kind="demo"
        title="Демонстрационные сценарии"
        label={
          <>
            <SlidersHorizontal size={16} aria-hidden="true" />
            <span>
              Демо<span className="demo-long">-сценарий</span> {order.id}
            </span>
          </>
        }
      >
        {(close) => (
          <ul className="scenario-list">
            {scenarios.map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  aria-pressed={s.id === order.id}
                  onClick={() => {
                    onSelect(s)
                    close()
                  }}
                >
                  <span className="tabular-nums text-muted">{s.id}</span>
                  <span>
                    <span className="block font-medium">{s.title}</span>
                    <span className="block text-sm text-muted">{s.detail}</span>
                  </span>
                  {s.id === order.id && <Check size={18} aria-hidden="true" />}
                </button>
              </li>
            ))}
          </ul>
        )}
      </Disclosure>
    </header>
  )
}
