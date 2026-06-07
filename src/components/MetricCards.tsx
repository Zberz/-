import React from 'react';
import { Coins, TrendingUp, Percent, ArrowUpRight, Scale } from 'lucide-react';
import { AvitoSaleRecord } from '../types';
import { calculateRecordDetails, formatRubles, formatPercent } from '../utils/calculations';

interface MetricCardsProps {
  records: AvitoSaleRecord[];
}

export default function MetricCards({ records }: MetricCardsProps) {
  const metrics = React.useMemo(() => {
    let totalRevenue = 0;
    let totalSelfCost = 0;
    let totalAvitoFees = 0;
    let totalTax = 0;
    let totalNetProfit = 0;
    let totalQty = 0;

    records.forEach(r => {
      const details = calculateRecordDetails(r);
      totalRevenue += details.revenue;
      totalSelfCost += details.selfCost;
      totalAvitoFees += details.avitoCommissionVolume;
      totalTax += details.taxVolume;
      totalNetProfit += details.netProfit;
      totalQty += r.quantity;
    });

    const averageMargin = totalRevenue > 0 ? (totalNetProfit / totalRevenue) * 100 : 0;
    // Roas (Return on Advertising Spend) or ROI (return on investment)
    // ROI = Net Profit / Total Costs
    const totalCosts = totalSelfCost + totalAvitoFees + totalTax;
    const roi = totalCosts > 0 ? (totalNetProfit / totalCosts) * 100 : 0;

    return {
      revenue: totalRevenue,
      costs: totalCosts,
      fees: totalAvitoFees,
      tax: totalTax,
      netProfit: totalNetProfit,
      quantity: totalQty,
      margin: averageMargin,
      roi,
    };
  }, [records]);

  const cards = [
    {
      id: 'metric-revenue',
      title: 'Общая Выручка',
      value: formatRubles(metrics.revenue),
      sub: `${metrics.quantity} шт. продано`,
      icon: Coins,
      color: 'bg-emerald-50 text-emerald-700 border-emerald-100',
      iconBg: 'bg-emerald-150',
    },
    {
      id: 'metric-netprofit',
      title: 'Чистая Прибыль',
      value: formatRubles(metrics.netProfit),
      sub: metrics.revenue > 0 ? `Налог: ${formatRubles(metrics.tax)}` : '0 ₽ налог',
      icon: TrendingUp,
      color: metrics.netProfit >= 0 ? 'bg-sky-50 text-sky-700 border-sky-100' : 'bg-rose-50 text-rose-700 border-rose-100',
      iconBg: metrics.netProfit >= 0 ? 'bg-sky-100' : 'bg-rose-100',
    },
    {
      id: 'metric-margin',
      title: 'Рентабельность (Margin)',
      value: formatPercent(metrics.margin),
      sub: `Окупаемость вложений (ROI): ${metrics.roi.toFixed(1)}%`,
      icon: Percent,
      color: 'bg-amber-50 text-amber-700 border-amber-100',
      iconBg: 'bg-amber-100',
    },
    {
      id: 'metric-costs',
      title: 'Общие Расходы',
      value: formatRubles(metrics.costs),
      sub: `Включая ${formatRubles(metrics.fees)} комиссии`,
      icon: Scale,
      color: 'bg-stone-50 text-stone-700 border-stone-100',
      iconBg: 'bg-stone-100',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {cards.map(card => {
        const Icon = card.icon;
        return (
          <div
            key={card.id}
            id={card.id}
            className={`p-5 rounded-2xl border ${card.color} flex flex-col justify-between transition-all hover:shadow-xs`}
          >
            <div className="flex justify-between items-start mb-3">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-stone-500 block mb-1">
                  {card.title}
                </span>
                <span className="text-2xl font-bold tracking-tight font-sans">
                  {card.value}
                </span>
              </div>
              <div className={`p-2 rounded-xl ${card.iconBg} flex items-center justify-center`}>
                <Icon className="w-5 h-5 stroke-[2]" />
              </div>
            </div>
            <div className="flex items-center text-xs opacity-80 mt-1 font-mono">
              <ArrowUpRight className="w-3.5 h-3.5 mr-0.5 shrink-0" />
              <span>{card.sub}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
