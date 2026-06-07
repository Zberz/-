import React from 'react';
import {
  Plus,
  Download,
  Upload,
  Trash2,
  Edit,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Info,
  Layers,
  ArrowUpDown,
  BookOpen,
  PieChart as PieIcon,
  HelpCircle,
  FileSpreadsheet
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AvitoSaleRecord } from './types';
import { SAMPLE_RECORDS, calculateRecordDetails, formatRubles, formatPercent } from './utils/calculations';
import { exportToExcel, importFromExcel } from './utils/excel';

// Import subcomponents
import MetricCards from './components/MetricCards';
import ChartsDisplay from './components/ChartsDisplay';
import AddEditRecordModal from './components/AddEditRecordModal';
import HelpPanel from './components/HelpPanel';

export default function App() {
  // 1. Initial State Definitions
  const [records, setRecords] = React.useState<AvitoSaleRecord[]>(() => {
    const saved = localStorage.getItem('avito_resale_records');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to restore records:', e);
      }
    }
    return SAMPLE_RECORDS;
  });

  const [activeTab, setActiveTab] = React.useState<'registry' | 'analytics' | 'guide'>('registry');
  const [searchTerm, setSearchTerm] = React.useState('');
  const [supplierFilter, setSupplierFilter] = React.useState('all');
  
  // Settings
  const [settings, setSettings] = React.useState({
    defaultAvitoCommissionPercent: 7,
    defaultTaxPercent: 6
  });

  // Modals and Alerts
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [editingRecord, setEditingRecord] = React.useState<AvitoSaleRecord | null>(null);
  const [toast, setToast] = React.useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  
  // State for Import Options (Modal overlay when file is parsed)
  const [showImportMergeModal, setShowImportMergeModal] = React.useState(false);
  const [tempImportedRecords, setTempImportedRecords] = React.useState<AvitoSaleRecord[]>([]);

  // Sorting
  const [sortConfig, setSortConfig] = React.useState<{
    key: keyof AvitoSaleRecord | 'revenue' | 'netProfit' | 'selfCost' | 'roiPercent' | null;
    isAscending: boolean;
  }>({
    key: 'date',
    isAscending: false
  });

  // 2. Persist state to LocalStorage
  React.useEffect(() => {
    localStorage.setItem('avito_resale_records', JSON.stringify(records));
  }, [records]);

  // Show auto-dismiss toast alerts
  const triggerToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // 3. Import & Export Handlers
  const handleExport = () => {
    try {
      exportToExcel(records);
      triggerToast('Excel-файл с расчетными формулами успешно экспортирован!');
    } catch (err) {
      triggerToast('Ошибка экспорта в Excel', 'error');
    }
  };

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFileUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const parsed = await importFromExcel(file);
      if (parsed.length === 0) {
        triggerToast('Не найдено корректных записей для импорта', 'error');
        return;
      }
      
      // Store parsed data temporarily and prompt user to Append or Overwrite
      setTempImportedRecords(parsed);
      setShowImportMergeModal(true);
    } catch (err: any) {
      triggerToast(err || 'Ошибка чтения Excel файла', 'error');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleMergeImport = (mode: 'append' | 'overwrite') => {
    if (mode === 'overwrite') {
      setRecords(tempImportedRecords);
      triggerToast(`База данных перезаписана! Успешно загружено ${tempImportedRecords.length} записей.`);
    } else {
      // Append matching IDs intelligently or auto-generate safe keys
      const merged = [...records];
      tempImportedRecords.forEach(imported => {
        const index = merged.findIndex(r => r.id === imported.id);
        if (index > -1) {
          // If conflict, assign a brand new unique key
          imported.id = Date.now() + Math.floor(Math.random() * 100000);
        }
        merged.push(imported);
      });
      setRecords(merged);
      triggerToast(`Успешно добавлено ${tempImportedRecords.length} записей к текущему реестру!`);
    }
    setShowImportMergeModal(false);
    setTempImportedRecords([]);
  };

  // 4. Record CRUD operations
  const handleSaveRecord = (record: AvitoSaleRecord) => {
    if (editingRecord) {
      setRecords(prev => prev.map(r => r.id === record.id ? record : r));
      triggerToast('Сделка успешно сохранена и пересчитана!');
    } else {
      setRecords(prev => [record, ...prev]);
      triggerToast('Новая сделка успешно добавлена в реестр!');
    }
    setEditingRecord(null);
  };

  const handleDeleteRecord = (id: number) => {
    if (window.confirm('Вы действительно хотите удалить эту сделку?')) {
      setRecords(prev => prev.filter(r => r.id !== id));
      triggerToast('Сделка удалена из реестра', 'info');
    }
  };

  const handleClearAll = () => {
    if (window.confirm('Внимание! Это полностью удалит все текущие записи из базы данных. Вы действительно хотите очистить реестр?')) {
      setRecords([]);
      triggerToast('Реестр успешно очищен', 'info');
    }
  };

  const handleLoadSamples = () => {
    if (window.confirm('Загрузить демонстрационные сделки в реестр? Текущие данные будут замещены.')) {
      setRecords(SAMPLE_RECORDS);
      triggerToast('Демонстрационные сделки загружены!');
    }
  };

  // 5. Data Sorting and Filtering
  const uniqueSuppliers = React.useMemo(() => {
    const suppliers = new Set<string>();
    records.forEach(r => {
      if (r.supplier) suppliers.add(r.supplier.trim());
    });
    return Array.from(suppliers);
  }, [records]);

  const handleSort = (key: keyof AvitoSaleRecord | 'revenue' | 'netProfit' | 'selfCost' | 'roiPercent') => {
    setSortConfig(prev => {
      if (prev.key === key) {
        return { key, isAscending: !prev.isAscending };
      }
      return { key, isAscending: true };
    });
  };

  const filteredAndSortedRecords = React.useMemo(() => {
    let result = records.filter(r => {
      const matchSearch = 
        r.product.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.supplier.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchSupplier = supplierFilter === 'all' || r.supplier === supplierFilter;

      return matchSearch && matchSupplier;
    });

    if (sortConfig.key) {
      result.sort((a, b) => {
        let valueA: any;
        let valueB: any;

        // Calculated field sorting mappings
        if (sortConfig.key === 'revenue') {
          valueA = calculateRecordDetails(a).revenue;
          valueB = calculateRecordDetails(b).revenue;
        } else if (sortConfig.key === 'netProfit') {
          valueA = calculateRecordDetails(a).netProfit;
          valueB = calculateRecordDetails(b).netProfit;
        } else if (sortConfig.key === 'selfCost') {
          valueA = calculateRecordDetails(a).selfCost;
          valueB = calculateRecordDetails(b).selfCost;
        } else if (sortConfig.key === 'roiPercent') {
          valueA = calculateRecordDetails(a).roiPercent;
          valueB = calculateRecordDetails(b).roiPercent;
        } else {
          valueA = a[sortConfig.key as keyof AvitoSaleRecord];
          valueB = b[sortConfig.key as keyof AvitoSaleRecord];
        }

        if (typeof valueA === 'string' && typeof valueB === 'string') {
          return sortConfig.isAscending 
            ? valueA.localeCompare(valueB)
            : valueB.localeCompare(valueA);
        }

        return sortConfig.isAscending
          ? (Number(valueA) || 0) - (Number(valueB) || 0)
          : (Number(valueB) || 0) - (Number(valueA) || 0);
      });
    }

    return result;
  }, [records, searchTerm, supplierFilter, sortConfig]);

  // 6. Summary Totals (Header statistics fallback / sheet matching totals)
  const summaries = React.useMemo(() => {
    let totalQty = 0;
    let totalPurchase = 0;
    let totalShipping = 0;
    let totalPackaging = 0;
    let totalAdvertising = 0;
    let totalOther = 0;
    let totalSelfCost = 0;
    let totalRevenue = 0;
    let totalAvitoFee = 0;
    let totalGrossProfit = 0;
    let totalTax = 0;
    let totalNetProfit = 0;

    filteredAndSortedRecords.forEach(r => {
      const d = calculateRecordDetails(r);
      totalQty += r.quantity;
      totalPurchase += r.purchasePrice * r.quantity;
      totalShipping += r.shippingCost;
      totalPackaging += r.packagingCost;
      totalAdvertising += r.advertisingCost;
      totalOther += r.otherExpenses;
      totalSelfCost += d.selfCost;
      totalRevenue += d.revenue;
      totalAvitoFee += d.avitoCommissionVolume;
      totalGrossProfit += d.grossProfit;
      totalTax += d.taxVolume;
      totalNetProfit += d.netProfit;
    });

    const averageMargin = totalRevenue > 0 ? (totalNetProfit / totalRevenue) * 100 : 0;

    return {
      qty: totalQty,
      purchase: totalPurchase,
      shipping: totalShipping,
      packaging: totalPackaging,
      advertising: totalAdvertising,
      other: totalOther,
      selfCost: totalSelfCost,
      revenue: totalRevenue,
      avitoFee: totalAvitoFee,
      grossProfit: totalGrossProfit,
      tax: totalTax,
      netProfit: totalNetProfit,
      margin: averageMargin
    };
  }, [filteredAndSortedRecords]);

  return (
    <div className="min-h-screen bg-stone-50 text-stone-850 flex flex-col font-sans selection:bg-stone-200">
      
      {/* Dynamic Toast Status Layer */}
      <AnimatePresence>
        {toast && (
          <motion.div
            id="toast-status"
            initial={{ opacity: 0, y: -20, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, scale: 0.9, y: -20, x: '-50%' }}
            className={`fixed top-5 left-1/2 -translate-x-1/2 px-5 py-3 rounded-xl shadow-xl z-50 border text-xs font-medium font-sans flex items-center gap-2 ${
              toast.type === 'error' 
                ? 'bg-rose-900 text-rose-50 border-rose-800'
                : toast.type === 'info'
                  ? 'bg-stone-900 text-stone-100 border-stone-800'
                  : 'bg-emerald-900 text-emerald-50 border-emerald-800'
            }`}
          >
            <span>{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Client Header */}
      <header className="border-b border-stone-200 bg-white sticky top-0 z-40 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          
          {/* Logo & Headline */}
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-stone-900 text-white shadow-md">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-extrabold text-stone-900 tracking-tight font-sans">
                АВИТО ∙ РАСЧЕТ ПРИБЫЛИ
              </h1>
              <p className="text-[10px] text-stone-500 font-mono flex items-center gap-1.5 mt-0.5">
                <span>Калькулятор маржинальности и учет товарного арбитража</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block animate-pulse" />
              </p>
            </div>
          </div>

          {/* Settings & Preset Rates Summary */}
          <div className="flex items-center gap-3 text-xs">
            <div className="bg-stone-50 py-1.5 px-3 rounded-lg border border-stone-200 flex items-center gap-4 text-stone-600 font-mono">
              <div>
                Ставка Avito: <span className="font-bold text-stone-800">{settings.defaultAvitoCommissionPercent}%</span>
              </div>
              <div className="w-px h-3 bg-stone-200" />
              <div>
                Ставка Налога (УСН): <span className="font-bold text-stone-800">{settings.defaultTaxPercent}%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Modular Navigation Bar */}
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="flex items-center border-t border-stone-100 py-1 gap-2">
            {[
              { id: 'registry', label: 'Реестр сделок (Spreadsheet)', icon: Layers },
              { id: 'analytics', label: 'Аналитика и Графики', icon: PieIcon },
              { id: 'guide', label: 'Инструкции и Справочник', icon: Info }
            ].map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as 'registry' | 'analytics' | 'guide')}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-stone-900 text-white font-semibold'
                      : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6">
        
        {/* Dynamic Live KPI metric widgets */}
        <MetricCards records={records} />

        {/* Tab contents */}
        {activeTab === 'analytics' && (
          <ChartsDisplay records={records} />
        )}

        {activeTab === 'guide' && (
          <HelpPanel />
        )}

        {activeTab === 'registry' && (
          <div id="registry-container" className="space-y-4">
            
            {/* Filtering, Search & File Buttons Rail */}
            <div className="bg-white p-4 rounded-xl border border-stone-200 flex flex-col md:flex-row gap-4 items-center justify-between">
              
              {/* Left filter elements */}
              <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
                {/* Search Bar */}
                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-stone-400" />
                  <input
                    type="text"
                    placeholder="Поиск товара или поставщика..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-9 pr-3 py-1.5 text-xs bg-stone-50 border border-stone-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-stone-400 placeholder:text-stone-400"
                  />
                </div>

                {/* Supplier Filter dropdown */}
                <div className="relative w-full sm:w-48">
                  <select
                    value={supplierFilter}
                    onChange={(e) => setSupplierFilter(e.target.value)}
                    className="w-full appearance-none bg-stone-50 border border-stone-200 text-xs rounded-lg px-3 py-1.5 pr-8 focus:outline-hidden focus:ring-1 focus:ring-stone-400"
                  >
                    <option value="all">Все поставщики ({uniqueSuppliers.length})</option>
                    {uniqueSuppliers.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                  <SlidersHorizontal className="absolute right-2.5 top-2.5 h-3 w-3 text-stone-500 pointer-events-none" />
                </div>
              </div>

              {/* Right Action buttons */}
              <div className="flex flex-wrap items-center justify-end gap-2.5 w-full md:w-auto">
                
                {/* Hidden input file connector */}
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept=".xlsx,.xls,.csv"
                  className="hidden"
                />

                {/* DB management triggers */}
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={handleLoadSamples}
                    title="Восстановить демонстрационные записи"
                    className="p-1.5 rounded-lg border border-stone-200 text-stone-600 hover:text-stone-900 hover:bg-stone-100 transition-colors bg-white hover:shadow-xs"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                  <button
                    onClick={handleClearAll}
                    title="Стереть все данные"
                    className="p-1.5 rounded-lg border border-stone-200 text-rose-600 hover:text-rose-900 hover:bg-rose-50 transition-colors bg-white hover:shadow-xs"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="w-px h-5 bg-stone-200 hidden sm:block" />

                {/* Excel Import button */}
                <button
                  onClick={handleFileUploadClick}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-stone-700 bg-white border border-stone-300 rounded-lg hover:bg-stone-50 hover:text-stone-950 transition-all cursor-pointer shadow-xs"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Импорт Excel</span>
                </button>

                {/* Excel Export button */}
                <button
                  onClick={handleExport}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-stone-700 bg-white border border-stone-300 rounded-lg hover:bg-stone-50 hover:text-stone-950 transition-all cursor-pointer shadow-xs"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Экспорт Excel</span>
                </button>

                {/* Create/Add Record button */}
                <button
                  onClick={() => {
                    setEditingRecord(null);
                    setIsModalOpen(true);
                  }}
                  className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-stone-900 hover:bg-stone-850 rounded-lg shadow-sm transition-all cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Добавить сделку</span>
                </button>

              </div>
            </div>

            {/* Interactive Bookkeeping Ledger Table */}
            <div className="bg-white rounded-xl border border-stone-200 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-[11px] font-sans">
                  <thead>
                    <tr className="bg-stone-100 text-stone-500 border-b border-stone-200 font-semibold uppercase tracking-wider">
                      {/* Sortable Column Headings */}
                      <th className="p-3 pl-4 cursor-pointer hover:bg-stone-200 select-none" onClick={() => handleSort('id')}>
                        <div className="flex items-center gap-1 font-mono">
                          <span>ID</span>
                          <ArrowUpDown className="w-3 h-3 text-stone-400" />
                        </div>
                      </th>
                      <th className="p-3 cursor-pointer hover:bg-stone-200 select-none whitespace-nowrap" onClick={() => handleSort('date')}>
                        <div className="flex items-center gap-1">
                          <span>Дата продажи</span>
                          <ArrowUpDown className="w-3 h-3 text-stone-400" />
                        </div>
                      </th>
                      <th className="p-3 cursor-pointer hover:bg-stone-200 select-none min-w-[140px]" onClick={() => handleSort('product')}>
                        <div className="flex items-center gap-1">
                          <span>Товар</span>
                          <ArrowUpDown className="w-3 h-3 text-stone-400" />
                        </div>
                      </th>
                      <th className="p-3 cursor-pointer hover:bg-stone-200 select-none min-w-[120px]" onClick={() => handleSort('supplier')}>
                        <div className="flex items-center gap-1">
                          <span>Поставщик</span>
                          <ArrowUpDown className="w-3 h-3 text-stone-400" />
                        </div>
                      </th>
                      <th className="p-3 cursor-pointer hover:bg-stone-200 select-none text-center" onClick={() => handleSort('quantity')}>
                        <div className="flex items-center justify-center gap-1">
                          <span>Кол-во</span>
                          <ArrowUpDown className="w-3 h-3 text-stone-400" />
                        </div>
                      </th>
                      <th className="p-3 cursor-pointer hover:bg-stone-200 select-none text-right" onClick={() => handleSort('purchasePrice')}>
                        <div className="flex items-center justify-end gap-1">
                          <span>Закупка, ₽</span>
                          <ArrowUpDown className="w-3 h-3 text-stone-400" />
                        </div>
                      </th>
                      <th className="p-3 text-right text-stone-450">Доставка, ₽</th>
                      <th className="p-3 text-right text-stone-450">Упак., ₽</th>
                      <th className="p-3 text-right text-stone-450">Реклама, ₽</th>
                      <th className="p-3 cursor-pointer hover:bg-stone-200 select-none text-right" onClick={() => handleSort('selfCost')}>
                        <div className="flex items-center justify-end gap-1 text-stone-700">
                          <span>Себест-сть, ₽</span>
                          <ArrowUpDown className="w-3 h-3 text-stone-400" />
                        </div>
                      </th>
                      <th className="p-3 cursor-pointer hover:bg-stone-200 select-none text-right" onClick={() => handleSort('salePrice')}>
                        <div className="flex items-center justify-end gap-1">
                          <span>Цена прод., ₽</span>
                          <ArrowUpDown className="w-3 h-3 text-stone-400" />
                        </div>
                      </th>
                      <th className="p-3 cursor-pointer hover:bg-stone-200 select-none text-right font-semibold" onClick={() => handleSort('revenue')}>
                        <div className="flex items-center justify-end gap-1 text-stone-800">
                          <span>Выручка, ₽</span>
                          <ArrowUpDown className="w-3 h-3 text-stone-400" />
                        </div>
                      </th>
                      <th className="p-3 text-center text-stone-450">Avito %</th>
                      <th className="p-3 text-right text-stone-450">Комисс., ₽</th>
                      <th className="p-3 cursor-pointer hover:bg-stone-200 select-none text-right font-bold" onClick={() => handleSort('netProfit')}>
                        <div className="flex items-center justify-end gap-1 text-emerald-700">
                          <span>Прибыль, ₽</span>
                          <ArrowUpDown className="w-3 h-3 text-stone-400" />
                        </div>
                      </th>
                      <th className="p-3 cursor-pointer hover:bg-stone-200 select-none text-right font-medium" onClick={() => handleSort('roiPercent')}>
                        <div className="flex items-center justify-end gap-1 text-sky-700">
                          <span>Рент-сть, %</span>
                          <ArrowUpDown className="w-3 h-3 text-stone-400" />
                        </div>
                      </th>
                      <th className="p-3 text-center w-20">Действие</th>
                    </tr>
                  </thead>
                  <tbody>
                    {/* Rows rendering */}
                    {filteredAndSortedRecords.length === 0 ? (
                      <tr>
                        <td colSpan={20} className="p-8 text-center text-stone-400 font-medium font-sans">
                          {searchTerm || supplierFilter !== 'all' ? 'Поиск не дал результатов' : 'В базе нет сделок. Создайте сделку или нажмите Восстановить в панели управления.'}
                        </td>
                      </tr>
                    ) : (
                      filteredAndSortedRecords.map((r) => {
                        const d = calculateRecordDetails(r);
                        return (
                          <tr key={r.id} className="hover:bg-stone-50/80 border-b border-stone-100 font-mono transition-colors group">
                            <td className="p-3 pl-4 text-stone-500 font-semibold">{r.id}</td>
                            <td className="p-3 whitespace-nowrap text-stone-600">{r.date}</td>
                            <td className="p-3 font-sans font-semibold text-stone-800 tracking-tight whitespace-nowrap truncate max-w-[160px]" title={r.product}>{r.product}</td>
                            <td className="p-3 font-sans text-stone-500 whitespace-nowrap truncate max-w-[130px]" title={r.supplier}>{r.supplier}</td>
                            <td className="p-3 text-center text-stone-700 font-medium">{r.quantity}</td>
                            <td className="p-3 text-right text-stone-600">{formatRubles(r.purchasePrice)}</td>
                            <td className="p-3 text-right text-stone-500">{formatRubles(r.shippingCost)}</td>
                            <td className="p-3 text-right text-stone-500">{formatRubles(r.packagingCost)}</td>
                            <td className="p-3 text-right text-stone-500">{formatRubles(r.advertisingCost)}</td>
                            <td className="p-3 text-right text-stone-700 font-medium bg-stone-50/50">{formatRubles(d.selfCost)}</td>
                            <td className="p-3 text-right text-stone-600">{formatRubles(r.salePrice)}</td>
                            <td className="p-3 text-right font-semibold text-stone-800 bg-stone-50/50">{formatRubles(d.revenue)}</td>
                            <td className="p-3 text-center text-stone-500 font-sans">{r.avitoCommissionPercent}%</td>
                            <td className="p-3 text-right text-stone-500">{formatRubles(d.avitoCommissionVolume)}</td>
                            <td className={`p-3 text-right font-bold bg-emerald-50/30 ${d.netProfit >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                              {formatRubles(d.netProfit)}
                            </td>
                            <td className="p-3 text-right font-semibold text-sky-700 bg-sky-50/20">{formatPercent(d.roiPercent)}</td>
                            <td className="p-3 text-center whitespace-nowrap">
                              <div className="flex items-center justify-center gap-1.5 opacity-60 group-hover:opacity-100 transition-opacity">
                                <button
                                  onClick={() => {
                                    setEditingRecord(r);
                                    setIsModalOpen(true);
                                  }}
                                  title="Редактировать"
                                  className="p-1 rounded text-stone-600 hover:text-stone-900 hover:bg-stone-150 transition-colors"
                                >
                                  <Edit className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => handleDeleteRecord(r.id)}
                                  title="Удалить"
                                  className="p-1 rounded text-rose-600 hover:text-rose-900 hover:bg-rose-100 transition-colors"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}

                    {/* Table Totals (Footer Summary Row) */}
                    {filteredAndSortedRecords.length > 0 && (
                      <tr className="bg-stone-100/80 font-semibold font-mono border-t border-stone-300 text-stone-800">
                        <td className="p-3 pl-4 text-stone-400 font-sans" colSpan={4}>ИТОГО:</td>
                        <td className="p-3 text-center font-bold">{summaries.qty}</td>
                        <td className="p-3 text-right text-stone-500 font-medium">--</td>
                        <td className="p-3 text-right text-stone-600">{formatRubles(summaries.shipping)}</td>
                        <td className="p-3 text-right text-stone-600">{formatRubles(summaries.packaging)}</td>
                        <td className="p-3 text-right text-stone-600">{formatRubles(summaries.advertising)}</td>
                        <td className="p-3 text-right text-stone-800 bg-stone-200/40">{formatRubles(summaries.selfCost)}</td>
                        <td className="p-3 text-right text-stone-500 font-medium">--</td>
                        <td className="p-3 text-right text-stone-850 font-bold bg-stone-200/40">{formatRubles(summaries.revenue)}</td>
                        <td className="p-3 text-center text-stone-500 font-sans">--</td>
                        <td className="p-3 text-right text-stone-600">{formatRubles(summaries.avitoFee)}</td>
                        <td className="p-3 text-right font-extrabold text-emerald-800 bg-emerald-100/20">{formatRubles(summaries.netProfit)}</td>
                        <td className="p-3 text-right font-extrabold text-sky-800 bg-sky-100/20">{formatPercent(summaries.margin)}</td>
                        <td className="p-3"></td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
            
            {/* Quick Helper Reference Indicator */}
            <div className="bg-amber-50 rounded-xl border border-amber-200 p-4 flex gap-3 text-xs text-amber-800 leading-relaxed max-w-2xl">
              <span className="text-xl">💡</span>
              <div>
                <span className="font-bold block mb-0.5">Встроенная финансовая логика:</span>
                Калькулятор корректно рассчитывает валовую и чистую прибыль за вычетом комиссий Авито и налога на выручку (по умолчанию УСН 6%). На вкладке <b>Инструкции и Справочник</b> вы найдете полный список формул с подробными комментариями по ведению товарного бизнеса.
              </div>
            </div>

          </div>
        )}

      </main>

      {/* FOOTER */}
      <footer className="border-t border-stone-200 bg-white py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 md:px-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-stone-500">
          <p className="font-sans">
            &copy; 2026 Авито Ресейл Калькулятор. Все расчеты соответствуют официальным требованиям бухгалтерского учета для МСП.
          </p>
          <p className="font-mono flex items-center gap-1">
            <span>Локальное хранилище синхронизировано</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />
          </p>
        </div>
      </footer>

      {/* Add / Edit record sliding drawer or standard centered modal */}
      <AddEditRecordModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingRecord(null);
        }}
        onSave={handleSaveRecord}
        editingRecord={editingRecord}
        defaultSettings={settings}
      />

      {/* Excel File Import Conflict Handling Overlay */}
      <AnimatePresence>
        {showImportMergeModal && (
          <div id="import-modal-overlay" className="fixed inset-0 bg-stone-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <motion.div
              id="import-modal-content"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white p-6 rounded-2xl max-w-md w-full border border-stone-200 shadow-2xl space-y-4"
            >
              <h3 className="text-sm font-bold text-stone-900 font-sans flex items-center gap-2">
                📂 Управление импортом данных
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Файл успешно распарсен! Программа обнаружила <b>{tempImportedRecords.length} записей</b>. Выберите режим объединения с вашим текущим реестром:
              </p>
              
              <div className="grid grid-cols-1 gap-2.5 pt-2">
                <button
                  onClick={() => handleMergeImport('append')}
                  className="px-4 py-3 bg-stone-50 border border-stone-250 hover:bg-stone-100 rounded-xl text-xs font-semibold text-stone-800 text-left flex flex-col transition-all cursor-pointer"
                >
                  <span className="text-stone-900">➕ Объединить с текущими ({records.length} шт.)</span>
                  <span className="text-stone-500 font-normal mt-0.5 text-[10px]">Записи добавятся к текущим в таблице без удаления существующих данных</span>
                </button>

                <button
                  onClick={() => handleMergeImport('overwrite')}
                  className="px-4 py-3 bg-rose-50 border border-rose-200 hover:bg-rose-100 rounded-xl text-xs font-semibold text-rose-800 text-left flex flex-col transition-all cursor-pointer"
                >
                  <span className="text-rose-900">⚠️ Перезаписать полностью</span>
                  <span className="text-rose-500 font-normal mt-0.5 text-[10px]">Вся текущая таблица реестра будет очищена и заменена данными из импортированного файла</span>
                </button>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-stone-150">
                <button
                  onClick={() => {
                    setShowImportMergeModal(false);
                    setTempImportedRecords([]);
                  }}
                  className="px-4 py-2 bg-white border border-stone-250 rounded-xl text-xs font-semibold text-stone-600 hover:bg-stone-50"
                >
                  Отмена
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
