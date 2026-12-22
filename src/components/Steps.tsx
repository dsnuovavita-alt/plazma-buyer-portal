import { Check } from 'lucide-react'
import type { Order, Stage } from '../domain/order'
import { Disclosure } from './Disclosure'

const stages: readonly Stage[] = ['received', 'matching', 'completed']

export function Steps({ order }: { order: Order }) {
  const current = stages.indexOf(order.stage)
  const hasInvoice = order.bills.length > 0
  const titles = {
    received: 'Заявка получена',
    matching: order.stage === 'matching' ? 'Подбираем товары' : 'Подбор товаров',
    completed: order.stage === 'completed' ? 'Подбор завершён' : 'Завершение подбора',
  }
  const descriptions = {
    received: 'Список товаров передан менеджеру.',
    matching:
      order.stage === 'received'
        ? 'Менеджер проверит наличие, цены и сроки отгрузки.'
        : 'Сверяем характеристики товаров и уточняем цены и сроки отгрузки.',
    completed: hasInvoice
      ? 'Цену оставшейся позиции согласуем с вами. После согласования выставим отдельный счёт.'
      : 'После подбора всех позиций можно будет сверить полное предложение.',
  }
  return (
    <Disclosure kind="stages" label="Этапы" title="Обработка заявки">
      <ol className="timeline">
        {stages.map((stage, i) => (
          <li key={stage} aria-current={current === i ? 'step' : undefined}>
            <span className="step-index tabular-nums" aria-hidden="true">
              {i < current ? <Check size={15} /> : i + 1}
            </span>
            <div>
              <div className="step-caption">
                {i < current
                  ? 'Пройдено'
                  : i === current
                    ? 'Сейчас'
                    : i === current + 1
                      ? 'Далее'
                      : 'Затем'}
              </div>
              <p className="font-medium">{titles[stage]}</p>
              <p className="text-sm text-muted">{descriptions[stage]}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="flyout-note timeline-note">
        {hasInvoice
          ? 'Состав и сумма выставленного счёта не изменятся.'
          : 'По уже согласованным товарам счёт может появиться до завершения подбора.'}
      </p>
    </Disclosure>
  )
}
