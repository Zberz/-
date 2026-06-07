import React from 'react';
import { X, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AvitoSaleRecord } from '../types';
import { calculateRecordDetails, formatRubles, formatPercent } from '../utils/calculations';

interface AddEditRecordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (record: AvitoSaleRecord) => void;
  editingRecord: AvitoSaleRecord | null;
  defaultSettings: {
    defaultAvitoCommissionPercent: number;
    defaultTaxPercent: number;
  };
}

export default function AddEditRecordModal({
  isOpen,
  onClose,
  onSave,
  editingRecord,
  defaultSettings
}: AddEditRecordModalProps) {
  const [formData, setFormData] = React.useState<Omit<AvitoSaleRecord, 'id'>>({
    date: new Date().toISOString().substring(0, 10),
    product: '',
    supplier: '',
    quantity: 1,
    purchasePrice: 0,
    shippingCost: 0,
    packagingCost: 0,
    advertisingCost: 0,
    otherExpenses: 0,
    salePrice: 0,
    avitoCommissionPercent: defaultSettings.defaultAvitoCommissionPercent,
    taxPercent: defaultSettings.defaultTaxPercent,
  });

  React.useEffect(() => {
    if (editingRecord) {
      setFormData({
        date: editingRecord.date,
        product: editingRecord.product,
        supplier: editingRecord.supplier,
        quantity: editingRecord.quantity,
        purchasePrice: editingRecord.purchasePrice,
        shippingCost: editingRecord.shippingCost,
        packagingCost: editingRecord.packagingCost,
        advertisingCost: editingRecord.advertisingCost,
        otherExpenses: editingRecord.otherExpenses,
        salePrice: editingRecord.salePrice,
        avitoCommissionPercent: editingRecord.avitoCommissionPercent,
        taxPercent: editingRecord.taxPercent,
      });
    } else {
      setFormData({
        date: new Date().toISOString().substring(0, 10),
        product: '',
        supplier: '',
        quantity: 1,
        purchasePrice: 0,
        shippingCost: 0,
        packagingCost: 0,
        advertisingCost: 0,
        otherExpenses: 0,
        salePrice: 0,
        avitoCommissionPercent: defaultSettings.defaultAvitoCommissionPercent,
        taxPercent: defaultSettings.defaultTaxPercent,
      });
    }
  }, [editingRecord, isOpen, defaultSettings]);

  // Live previews of computations
  const liveDetails = React.useMemo(() => {
    const tempRecord: AvitoSaleRecord = {
      id: 9999,
      ...formData
    };
    return calculateRecordDetails(tempRecord);
  }, [formData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'number') {
      const parsedVal = value === '' ? 0 : Number(value);
      setFormData(prev => ({
        ...prev,
        [name]: name === 'quantity' ? Math.max(1, Math.floor(parsedVal)) : Math.max(0, parsedVal)
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.product.trim()) return;

    onSave({
      id: editingRecord ? editingRecord.id : Date.now(),
      ...formData
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div id="modal-backdrop" className="fixed inset-0 bg-stone-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
        <motion.div
          id="modal-body"
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden shadow-2xl border border-stone-200 flex flex-col"
        >
          {/* Header */}
          <div className="flex justify-between items-center px-6 py-4 border-b border-stone-150 bg-stone-50">
            <div>
              <h2 className="text-base font-bold text-stone-900 font-sans">
                {editingRecord ? '✍️ Редактировать сделку' : '➕ Добавить сделку в реестр'}
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">
                Заполните закупку, продажи и накладные расходы для авторасчета маржи
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-stone-400 hover:text-stone-600 p-1.5 rounded-lg hover:bg-stone-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-3 gap-5">
            
            {/* Column 1: Basic Information */}
            <div className="space-y-4">
              <h3 className="text-xs font-semibold text-stone-400 uppercase tracking-wide border-b pb-1">
                Информация и общие
              </h3>
              
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">Дата продажи</label>
                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-1.5 text-sm bg-stone-50 border border-stone-250 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-emerald-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">Название товара</label>
                <input
                  type="text"
                  name="product"
                  value={formData.product}
                  onChange={handleChange}
                  required
                  placeholder="Например: AirPods Pro 2"
                  className="w-full px-3 py-1.5 text-sm bg-stone-50 border border-stone-250 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">Поставщик</label>
                <input
                  type="text"
                  name="supplier"
                  value={formData.supplier}
                  onChange={handleChange}
                  required
                  placeholder="Имя или бренд компании"
                  className="w-full px-3 py-1.5 text-sm bg-stone-50 border border-stone-250 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">Количество (шт)</label>
                <input
                  type="number"
                  name="quantity"
                  min="1"
                  step="1"
                  value={formData.quantity}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-1.5 text-sm bg-stone-50 border border-stone-250 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-emerald-500 font-mono"
                />
              </div>
            </div>

            {/* Column 2: Financial Inputs: Purchase & Expenses */}
            <div className="space-y-4">
              <h3 className="text-xs font-semibold text-stone-400 uppercase tracking-wide border-b pb-1">
                Закупка и Накладные расходы
              </h3>

              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">Закупка за ед., ₽</label>
                <input
                  type="number"
                  name="purchasePrice"
                  min="0"
                  value={formData.purchasePrice}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-1.5 text-sm bg-stone-50 border border-stone-250 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-emerald-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">Доставка закупки, ₽</label>
                <input
                  type="number"
                  name="shippingCost"
                  min="0"
                  value={formData.shippingCost}
                  onChange={handleChange}
                  className="w-full px-3 py-1.5 text-sm bg-stone-50 border border-stone-250 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-emerald-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">Упаковка, ₽</label>
                <input
                  type="number"
                  name="packagingCost"
                  min="0"
                  value={formData.packagingCost}
                  onChange={handleChange}
                  className="w-full px-3 py-1.5 text-sm bg-stone-50 border border-stone-250 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-emerald-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">Реклама (продвижение), ₽</label>
                <input
                  type="number"
                  name="advertisingCost"
                  min="0"
                  value={formData.advertisingCost}
                  onChange={handleChange}
                  className="w-full px-3 py-1.5 text-sm bg-stone-50 border border-stone-250 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-emerald-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">Прочие расходы, ₽</label>
                <input
                  type="number"
                  name="otherExpenses"
                  min="0"
                  value={formData.otherExpenses}
                  onChange={handleChange}
                  className="w-full px-3 py-1.5 text-sm bg-stone-50 border border-stone-250 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-emerald-500 font-mono"
                />
              </div>
            </div>

            {/* Column 3: Sale, Rates and Interactive Live Sandbox Previews */}
            <div className="space-y-4">
              <h3 className="text-xs font-semibold text-stone-400 uppercase tracking-wide border-b pb-1">
                Продажа и тарифные ставки
              </h3>

              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">Цена продажи за ед., ₽</label>
                <input
                  type="number"
                  name="salePrice"
                  min="0"
                  value={formData.salePrice}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-1.5 text-sm bg-stone-50 border border-stone-250 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-emerald-500 font-mono font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">Комиссия Avito, %</label>
                  <input
                    type="number"
                    name="avitoCommissionPercent"
                    min="0"
                    max="100"
                    step="0.1"
                    value={formData.avitoCommissionPercent}
                    onChange={handleChange}
                    required
                    className="w-full px-3 py-1.5 text-sm bg-stone-50 border border-stone-250 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-emerald-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">Налог, %</label>
                  <input
                    type="number"
                    name="taxPercent"
                    min="0"
                    max="100"
                    step="0.5"
                    value={formData.taxPercent}
                    onChange={handleChange}
                    required
                    className="w-full px-3 py-1.5 text-sm bg-stone-50 border border-stone-250 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-emerald-500 font-mono"
                  />
                </div>
              </div>

              {/* LIVE PLAYGROUND RESULTS */}
              <div className="p-4 bg-emerald-50/50 rounded-xl border border-emerald-100/60 mt-4 space-y-2.5">
                <h4 className="text-[10px] font-bold tracking-widest text-emerald-800 uppercase block mb-1">
                  Предварительный расчет
                </h4>
                
                <div className="flex justify-between text-xs text-stone-600 leading-none">
                  <span>Себестоимость [K]:</span>
                  <span className="font-mono">{formatRubles(liveDetails.selfCost)}</span>
                </div>

                <div className="flex justify-between text-xs text-stone-600 leading-none">
                  <span>Выручка [M]:</span>
                  <span className="font-mono font-medium">{formatRubles(liveDetails.revenue)}</span>
                </div>

                <div className="flex justify-between text-xs text-stone-600 leading-none">
                  <span>Комиссия Avito [O]:</span>
                  <span className="font-mono text-stone-500">{formatRubles(liveDetails.avitoCommissionVolume)}</span>
                </div>

                <div className="flex justify-between text-xs text-stone-600 leading-none">
                  <span>Налог [R]:</span>
                  <span className="font-mono text-stone-500">{formatRubles(liveDetails.taxVolume)}</span>
                </div>

                <div className="pt-2 border-t border-emerald-200 flex justify-between text-xs font-bold text-emerald-800 leading-none">
                  <span>Чистая прибыль [S]:</span>
                  <span className="font-mono">{formatRubles(liveDetails.netProfit)}</span>
                </div>

                <div className="flex justify-between text-[11px] font-semibold text-emerald-700 leading-none">
                  <span>Рентабельность [T]:</span>
                  <span className="font-mono">{formatPercent(liveDetails.roiPercent)}</span>
                </div>
              </div>
            </div>

            {/* Actions Footer */}
            <div className="col-span-1 md:col-span-3 flex justify-end gap-3 pt-4 border-t border-stone-150 mt-2 bg-stone-50 -mx-6 -mb-6 px-6 py-4">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-stone-600 bg-white border border-stone-250 rounded-xl hover:bg-stone-55 transition-all text-sm font-medium"
              >
                Отмена
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-white bg-stone-900 border border-stone-900 rounded-xl hover:bg-stone-800 transition-all text-sm font-semibold flex items-center justify-center gap-1.5 shadow-sm"
              >
                <Check className="w-4 h-4" />
                <span>{editingRecord ? 'Сохранить изменения' : 'Добавить сделку'}</span>
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
