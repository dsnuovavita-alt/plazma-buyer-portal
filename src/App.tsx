import { useState } from 'react'
import { OrderHeader } from './components/OrderHeader'
import { OrderSummary } from './components/OrderSummary'
import { Products } from './components/Products'
import { defaultScenario, type Scenario } from './data/scenarios'
import { summarize } from './domain/order'

export function App() {
  const [order, setOrder] = useState<Scenario>(defaultScenario)
  const summary = summarize(order)

  return (
    <main className="portal">
      <OrderHeader order={order} onSelect={setOrder} />
      <div role="status" className="sr-only">
        {order.title}. {order.detail}.
      </div>
      <OrderSummary order={order} summary={summary} />
      <Products key={order.id} order={order} pendingCount={summary.pending.length} />
    </main>
  )
}
