export interface AvitoSaleRecord {
  id: number;
  date: string; // YYYY-MM-DD or DD.MM.YYYY
  product: string;
  supplier: string;
  quantity: number;
  purchasePrice: number; // за ед.
  shippingCost: number; // доставка
  packagingCost: number; // упаковка
  advertisingCost: number; // реклама
  otherExpenses: number; // прочее
  salePrice: number; // продажа за ед.
  avitoCommissionPercent: number; // комиссия %
  taxPercent: number; // налог %
}

export interface AppSettings {
  defaultAvitoCommissionPercent: number;
  defaultTaxPercent: number;
  currencySymbol: string;
}

export interface ExpenseBreakdown {
  purchase: number;
  shipping: number;
  packaging: number;
  advertising: number;
  other: number;
  avitoCommission: number;
  tax: number;
}
