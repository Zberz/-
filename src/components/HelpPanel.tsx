import React from 'react';
import { HelpCircle, Terminal, Info, BookOpen } from 'lucide-react';

export default function HelpPanel() {
  return (
    <div id="help-panel" className="bg-white border border-stone-200 rounded-2xl p-6 shadow-xs font-sans">
      <div className="flex items-center gap-2.5 mb-5 border-b border-stone-150 pb-3">
        <BookOpen className="w-5 h-5 text-stone-700" />
        <h3 className="text-base font-bold text-stone-900 font-sans">
          База знаний: Справочник по формулам и учету на Авито
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h4 className="text-xs font-bold text-stone-500 uppercase tracking-widest mb-3 flex items-center gap-1.5">
            <Terminal className="w-3.5 h-3.5 text-stone-400" />
            Формулы расчета показателей
          </h4>
          
          <div className="space-y-3">
            <div className="bg-stone-50 p-3 rounded-xl border border-stone-100 flex flex-col">
              <span className="text-xs font-bold text-stone-800">Себестоимость [K]</span>
              <span className="text-xs text-stone-500 mt-1 font-mono">
                = (Закупка за ед. * Кол-во) + Доставка + Упаковка + Реклама + Прочие расходы
              </span>
              <p className="text-[11px] text-stone-500 mt-1.5">
                Учитывает абсолютно все вложения перед продажей. Реклама и доставка распределяются на партию.
              </p>
            </div>

            <div className="bg-stone-50 p-3 rounded-xl border border-stone-100 flex flex-col">
              <span className="text-xs font-bold text-stone-800">Выручка [M]</span>
              <span className="text-xs text-stone-500 mt-1 font-mono">
                = Количество * Цена продажи за ед.
              </span>
            </div>

            <div className="bg-stone-50 p-3 rounded-xl border border-stone-100 flex flex-col">
              <span className="text-xs font-bold text-stone-800">Комиссия Avito, ₽ [O]</span>
              <span className="text-xs text-stone-500 mt-1 font-mono">
                = Выручка * (Комиссия Avito, % / 100)
              </span>
              <p className="text-[11px] text-stone-500 mt-1.5">
                Зависит от включенной Авито-доставки, процента за продажу и категории товаров (обычно 2–15%).
              </p>
            </div>

            <div className="bg-stone-50 p-3 rounded-xl border border-stone-100 flex flex-col">
              <span className="text-xs font-bold text-stone-800">Валовая прибыль [P]</span>
              <span className="text-xs text-stone-500 mt-1 font-mono">
                = Выручка - Себестоимость - Комиссия Avito, ₽
              </span>
            </div>

            <div className="bg-stone-50 p-3 rounded-xl border border-stone-100 flex flex-col">
              <span className="text-xs font-bold text-stone-800">Налог, ₽ [R]</span>
              <span className="text-xs text-stone-500 mt-1 font-mono">
                = Выручка * (Налог, % / 100)
              </span>
              <p className="text-[11px] text-stone-500 mt-1.5">
                Для УСН &ldquo;Доходы&rdquo; ставка составляет 6%. Для самозанятых при получении оплат от физлиц ставка 4%.
              </p>
            </div>

            <div className="bg-stone-50 p-3 rounded-xl border border-stone-100 flex flex-col">
              <span className="text-xs font-bold text-stone-800">Чистая прибыль [S] и Рентабельность [T]</span>
              <span className="text-xs text-stone-500 mt-1 font-mono">
                Чистая прибыль = Валовая прибыль - Налог, ₽
                <br />
                Рентабельность = Чистая прибыль / Выручка
              </span>
            </div>
          </div>
        </div>

        <div>
          <h4 className="text-xs font-bold text-stone-500 uppercase tracking-widest mb-3 flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-stone-400" />
            Советы по оптимизации прибыли на Авито
          </h4>

          <div className="space-y-4 text-xs text-stone-600 leading-relaxed">
            <div className="border-l-2 border-emerald-500 pl-3">
              <h5 className="font-bold text-stone-850">1. Оптимизируйте стоимость доставки и логистику</h5>
              <p className="mt-1">
                Группируйте закупки оптом. Если доставка партии в 100 наушников стоит 1000 ₽, то на 1 штуку накладной расход составит всего 10 ₽. Если заказывать по 2 штуки — доставка сильно ударит по маржинальности.
              </p>
            </div>

            <div className="border-l-2 border-amber-500 pl-3">
              <h5 className="font-bold text-stone-850">2. Закладывайте бюджет на рекламу и продвижение</h5>
              <p className="mt-1">
                Авито активно предлагает услуги &ldquo;До 10 раз больше просмотров&rdquo;. Обязательно вносите эти траты в графу <b>Реклама</b>, иначе реальная чистая прибыль окажется существенно ниже бумажной.
              </p>
            </div>

            <div className="border-l-2 border-sky-500 pl-3">
              <h5 className="font-bold text-stone-850">3. Учитывайте скрытые комиссии доставки</h5>
              <p className="mt-1">
                Авито удерживает сервисный процент за сделки с Авито Доставкой. Контролируйте процент комиссии (который часто меняется разработчиками платформы) в настройках каждой сделки.
              </p>
            </div>

            <div className="border-l-2 border-violet-500 pl-3">
              <h5 className="font-bold text-stone-850">4. Качественная упаковка — залог отзывов 5★</h5>
              <p className="mt-1">
                Используйте пузырчатую пленку (bubble wrap) и прочные коробки. Расход на упаковку в 40-70 рублей исключит брак при доставке и гарантирует лояльность покупателей.
              </p>
            </div>

            <div className="bg-stone-50 p-3 rounded-xl border border-stone-150 border-dashed text-[11px] text-stone-500">
              <span className="font-semibold text-stone-750 block mb-1">💡 Как работает импорт/экспорт Excel:</span>
              Экспортированная таблица полностью поддерживает <b>формулы Excel</b>. Если вы откроете ее в Excel или Google Таблицах, формулы пересчитаются автоматически при изменении любых чисел! Вы также можете отредактировать файл и импортировать его обратно.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
