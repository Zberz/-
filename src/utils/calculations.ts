import { AvitoSaleRecord } from '../types';

export function calculateRecordDetails(record: AvitoSaleRecord) {
  const quantity = record.quantity || 0;
  const purchasePrice = record.purchasePrice || 0;
  const shippingCost = record.shippingCost || 0;
  const packagingCost = record.packagingCost || 0;
  const advertisingCost = record.advertisingCost || 0;
  const otherExpenses = record.otherExpenses || 0;
  const salePrice = record.salePrice || 0;
  const avitoCommissionPercent = record.avitoCommissionPercent || 0;
  const taxPercent = record.taxPercent || 0;

  // 1. Себестоимость = (Закупка за ед. * Кол-во) + Доставка + Упаковка + Реклама + Прочие расходы
  const purchaseCostTotal = purchasePrice * quantity;
  const selfCost = purchaseCostTotal + shippingCost + packagingCost + advertisingCost + otherExpenses;

  // 2. Выручка = Цена продажи за ед. * Кол-во
  const revenue = salePrice * quantity;

  // 3. Комиссия Avito, ₽ = Выручка * (Комиссия Avito, % / 100)
  const avitoCommissionVolume = (revenue * avitoCommissionPercent) / 100;

  // 4. Валовая прибыль = Выручка - Себестоимость - Комиссия Avito, ₽
  const grossProfit = revenue - selfCost - avitoCommissionVolume;

  // 5. Налог, ₽ = Выручка * (Налог, % / 100)
  const taxVolume = (revenue * taxPercent) / 100;

  // 6. Чистая прибыль = Валовая прибыль - Налог, ₽
  const netProfit = grossProfit - taxVolume;

  // 7. Рентабельность = Чистая прибыль / Выручка
  const roiPercent = revenue > 0 ? (netProfit / revenue) * 100 : 0;

  return {
    purchaseCostTotal,
    selfCost,
    revenue,
    avitoCommissionVolume,
    grossProfit,
    taxVolume,
    netProfit,
    roiPercent,
  };
}

export function formatRubles(amount: number): string {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatPercent(percent: number): string {
  return new Intl.NumberFormat('ru-RU', {
    style: 'percent',
    minimumFractionDigits: 1,
    maximumFractionDigits: 2,
  }).format(percent / 100);
}

// Initial realistic sample sales records
export const SAMPLE_RECORDS: AvitoSaleRecord[] = [
  {
    id: 1,
    date: '2026-06-01',
    product: 'Беспроводные наушники Pro',
    supplier: 'Поставщик А (Опт-Москва)',
    quantity: 2,
    purchasePrice: 1500,
    shippingCost: 150,
    packagingCost: 50,
    advertisingCost: 200,
    otherExpenses: 0,
    salePrice: 3200,
    avitoCommissionPercent: 7,
    taxPercent: 6,
  },
  {
    id: 2,
    date: '2026-06-02',
    product: 'Стайлер для волос (Премиум)',
    supplier: 'Поставщик Б (Шэньчжэнь Коо)',
    quantity: 1,
    purchasePrice: 4200,
    shippingCost: 400,
    packagingCost: 120,
    advertisingCost: 350,
    otherExpenses: 50,
    salePrice: 7900,
    avitoCommissionPercent: 5,
    taxPercent: 6,
  },
  {
    id: 3,
    date: '2026-06-03',
    product: 'Умные часы Series 9 (Черные)',
    supplier: 'Поставщик А (Опт-Москва)',
    quantity: 3,
    purchasePrice: 2100,
    shippingCost: 200,
    packagingCost: 80,
    advertisingCost: 300,
    otherExpenses: 20,
    salePrice: 4500,
    avitoCommissionPercent: 7,
    taxPercent: 6,
  },
  {
    id: 4,
    date: '2026-06-04',
    product: 'Внешний аккумулятор 20000mAh',
    supplier: 'Поставщик В (ТК Садовод)',
    quantity: 5,
    purchasePrice: 650,
    shippingCost: 100,
    packagingCost: 150,
    advertisingCost: 150,
    otherExpenses: 0,
    salePrice: 1600,
    avitoCommissionPercent: 8,
    taxPercent: 6,
  },
  {
    id: 5,
    date: '2026-06-05',
    product: 'Портативная колонка 20W',
    supplier: 'Поставщик Б (Шэньчжэнь Коо)',
    quantity: 1,
    purchasePrice: 1800,
    shippingCost: 150,
    packagingCost: 60,
    advertisingCost: 180,
    otherExpenses: 10,
    salePrice: 3800,
    avitoCommissionPercent: 7,
    taxPercent: 6,
  },
];
