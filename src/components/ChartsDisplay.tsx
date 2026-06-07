import React from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { AvitoSaleRecord } from '../types';
import { calculateRecordDetails, formatRubles } from '../utils/calculations';

interface ChartsDisplayProps {
  records: AvitoSaleRecord[];
}

export default function ChartsDisplay({ records }: ChartsDisplayProps) {
  // 1. Calculate Monthly / Daily data
  const timelineData = React.useMemo(() => {
    const datesMap: { [key: string]: { date: string, revenue: number, netProfit: number, costs: number } } = {};
    
    // Sort records chronologically first
    const sortedRecords = [...records].sort((a, b) => a.date.localeCompare(b.date));

    sortedRecords.forEach(r => {
      const details = calculateRecordDetails(r);
      const formattedDate = r.date; // or convert format if needed
      
      if (!datesMap[formattedDate]) {
        datesMap[formattedDate] = {
          date: formattedDate,
          revenue: 0,
          netProfit: 0,
          costs: 0
        };
      }
      
      datesMap[formattedDate].revenue += details.revenue;
      datesMap[formattedDate].netProfit += details.netProfit;
      datesMap[formattedDate].costs += details.selfCost + details.avitoCommissionVolume + details.taxVolume;
    });

    return Object.values(datesMap);
  }, [records]);

  // 2. Expense breakdown data
  const expenseData = React.useMemo(() => {
    let purchase = 0;
    let shipping = 0;
    let packaging = 0;
    let advertising = 0;
    let other = 0;
    let fees = 0;
    let tax = 0;

    records.forEach(r => {
      const details = calculateRecordDetails(r);
      purchase += r.purchasePrice * r.quantity;
      shipping += r.shippingCost;
      packaging += r.packagingCost;
      advertising += r.advertisingCost;
      other += r.otherExpenses;
      fees += details.avitoCommissionVolume;
      tax += details.taxVolume;
    });

    return [
      { name: 'Закупка', value: purchase, color: '#10b981' }, // emerald-500
      { name: 'Комиссия Avito', value: fees, color: '#f59e0b' }, // amber-500
      { name: 'Доставка', value: shipping, color: '#0ea5e9' }, // sky-500
      { name: 'Реклама', value: advertising, color: '#ec4899' }, // pink-500
      { name: 'Налоги', value: tax, color: '#ef4444' }, // red-500
      { name: 'Упаковка', value: packaging, color: '#8b5cf6' }, // violet-500
      { name: 'Прочее', value: other, color: '#78716c' }, // stone-500
    ].filter(item => item.value > 0);
  }, [records]);

  // 3. Profitability per product
  const productData = React.useMemo(() => {
    const productsMap: { [key: string]: { name: string, cnt: number, revenue: number, netProfit: number } } = {};

    records.forEach(r => {
      const details = calculateRecordDetails(r);
      if (!productsMap[r.product]) {
        productsMap[r.product] = { name: r.product, cnt: 0, revenue: 0, netProfit: 0 };
      }
      productsMap[r.product].cnt += r.quantity;
      productsMap[r.product].revenue += details.revenue;
      productsMap[r.product].netProfit += details.netProfit;
    });

    // Take top 5 products by net profit
    return Object.values(productsMap)
      .sort((a, b) => b.netProfit - a.netProfit)
      .slice(0, 5);
  }, [records]);

  const customTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-stone-900 text-stone-100 p-3 rounded-xl border border-stone-800 shadow-xl text-xs font-mono">
          <p className="font-semibold mb-1 border-b border-stone-800 pb-1">{label}</p>
          {payload.map((entry: any, i: number) => (
            <p key={i} className="flex justify-between items-center gap-4 py-0.5" style={{ color: entry.color }}>
              <span>{entry.name}:</span>
              <span className="font-bold">{formatRubles(entry.value)}</span>
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const customPieTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const entry = payload[0].payload;
      const total = expenseData.reduce((acc, curr) => acc + curr.value, 0);
      const share = total > 0 ? (entry.value / total) * 100 : 0;
      return (
        <div className="bg-stone-900 text-stone-100 p-3 rounded-xl border border-stone-800 shadow-xl text-xs font-mono">
          <p className="font-semibold mb-0.5" style={{ color: entry.color }}>
            {entry.name}
          </p>
          <p className="flex justify-between items-center gap-4 py-0.5">
            <span>Сумма:</span>
            <span className="font-bold">{formatRubles(entry.value)}</span>
          </p>
          <p className="flex justify-between items-center gap-4 py-0.5 text-stone-400">
            <span>Доля:</span>
            <span className="font-bold">{share.toFixed(1)}%</span>
          </p>
        </div>
      );
    }
    return null;
  };

  if (records.length === 0) {
    return (
      <div className="bg-white border border-stone-200 rounded-2xl p-8 text-center text-stone-400 font-medium">
        Добавьте сделки или загрузите примеры для визуализации аналитики
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
      {/* 1. Dynamics of Revenue vs Profit */}
      <div id="chart-dynamics" className="bg-white border border-stone-150 rounded-2xl p-5 shadow-xs lg:col-span-2">
        <h3 className="text-sm font-semibold tracking-wide uppercase text-stone-600 mb-4 font-sans">
          Динамика продаж и чистой прибыли (по датам)
        </h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={timelineData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f5f5f5" />
              <XAxis dataKey="date" tick={{ fill: '#78716c', fontSize: 11 }} tickLine={false} />
              <YAxis tick={{ fill: '#78716c', fontSize: 11 }} tickLine={false} />
              <Tooltip content={customTooltip} />
              <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '12px' }} />
              <Bar name="Выручка" dataKey="revenue" fill="#10b981" radius={[4, 4, 0, 0]} barSize={35} />
              <Area name="Чистая прибыль" dataKey="netProfit" stroke="#0ea5e9" fill="url(#colorNetProfit)" strokeWidth={2} />
              <defs>
                <linearGradient id="colorNetProfit" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.1}/>
                  <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                </linearGradient>
              </defs>
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 2. Expense Structure */}
      <div id="chart-expenses" className="bg-white border border-stone-150 rounded-2xl p-5 shadow-xs">
        <h3 className="text-sm font-semibold tracking-wide uppercase text-stone-600 mb-4 font-sans">
          Структура всех расходов
        </h3>
        <div className="h-48 relative">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={expenseData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={75}
                paddingAngle={3}
                dataKey="value"
              >
                {expenseData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={customPieTooltip} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-2 space-y-1">
          {expenseData.map((item, index) => (
            <div key={index} className="flex justify-between items-center text-xs text-stone-600 font-sans">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                <span className="truncate">{item.name}</span>
              </div>
              <span className="font-mono font-medium">{formatRubles(item.value)}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Top Products */}
      <div id="chart-top-products" className="bg-white border border-stone-150 rounded-2xl p-5 shadow-xs lg:col-span-3">
        <h3 className="text-sm font-semibold tracking-wide uppercase text-stone-600 mb-4 font-sans">
          Топ-5 самых прибыльных товаров
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {productData.map((p, idx) => {
            const margin = p.revenue > 0 ? (p.netProfit / p.revenue) * 100 : 0;
            return (
              <div
                key={p.name}
                className="border border-stone-100 bg-stone-50/50 p-4 rounded-xl flex flex-col justify-between transition-all hover:bg-stone-50"
              >
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] font-mono bg-stone-200 text-stone-700 px-1.5 py-0.5 rounded">
                      №{idx + 1}
                    </span>
                    <span className="text-[10px] font-semibold text-emerald-600 font-mono">
                      {margin.toFixed(1)}% Рент.
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-stone-800 line-clamp-1 mb-2">
                    {p.name}
                  </h4>
                </div>
                <div className="mt-1">
                  <div className="flex justify-between text-xs text-stone-500 mb-0.5">
                    <span>Продано:</span>
                    <span className="font-mono text-stone-800 font-medium">{p.cnt} шт</span>
                  </div>
                  <div className="flex justify-between text-xs text-stone-500">
                    <span>Выручка:</span>
                    <span className="font-mono text-stone-800">{formatRubles(p.revenue)}</span>
                  </div>
                  <div className="flex justify-between text-xs font-semibold text-sky-600 pt-1.5 border-t border-dashed border-stone-200 mt-2">
                    <span>Прибыль:</span>
                    <span className="font-mono">{formatRubles(p.netProfit)}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
