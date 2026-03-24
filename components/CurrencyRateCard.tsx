import { DollarSign, RefreshCw, TrendingDown, TrendingUp } from 'lucide-react';
import React from 'react';

interface CurrencyRateCardProps {
  rate: number;
  prevRate: number;
  onClick?: () => void;
}

const CurrencyRateCard: React.FC<CurrencyRateCardProps> = ({ rate, prevRate, onClick }) => {
  const change = rate - prevRate;
  const changePercent = (change / prevRate) * 100;
  
  // FX Convention:
  // USD/CR: If rate goes DOWN, CR Appreciates (Stronger) -> Green in Taiwan stock context usually means DOWN, Red UP.
  // But for "Value", Stronger is usually Green/Red? 
  // Let's stick to numerical color: Red for Increase (Depreciation), Green for Decrease (Appreciation).
  const isZero = Math.abs(change) < 0.005;
  const isUp = change >= 0;
  
  // Color logic: Red for Up, Green for Down, Gray for Zero/Flat
  const colorClass = isZero ? 'text-gray-400' : (isUp ? 'text-red-500' : 'text-green-500');

  return (
    <div 
      onClick={onClick}
      className="bg-gray-900 border border-gray-800 rounded-lg p-4 shadow-inner relative overflow-hidden cursor-pointer hover:bg-gray-800 hover:border-gray-600 transition-all group"
      title="點擊查看詳細匯率走勢與盤口"
    >
      <div className="flex justify-between items-center mb-2">
        <h3 className="text-gray-300 text-sm font-bold flex items-center gap-2 group-hover:text-white">
          <DollarSign size={16} className="text-cyan-400" />
          CR 通用貨幣匯率
        </h3>
        <RefreshCw size={12} className="text-gray-600 group-hover:text-cyan-400 transition-colors" />
      </div>

      <div className="flex items-end justify-between">
        <div>
           <div className="flex items-baseline gap-2">
             <span className="text-xs text-gray-500 font-mono">USD : CR</span>
             <div className="text-2xl font-mono font-bold text-white tracking-tight">
               1 : {rate.toFixed(2)}
             </div>
           </div>
        </div>
        <div className="text-right">
           <div className={`text-sm font-bold flex items-center justify-end gap-1 ${colorClass}`}>
             {!isZero && (isUp ? <TrendingUp size={14}/> : <TrendingDown size={14}/>)}
             {change > 0 ? '+' : ''}{change.toFixed(2)}
           </div>
           <div className={`text-xs font-mono ${colorClass} opacity-80`}>
             {change > 0 ? '+' : ''}{changePercent.toFixed(2)}%
           </div>
           {/* Daily Label */}
           <div className="text-[10px] text-gray-600 uppercase font-mono mt-0.5 tracking-wider">
             Daily Change
           </div>
        </div>
      </div>
      
      {/* Decorative Line */}
      <div className="mt-3 h-1 w-full bg-gray-800 rounded-full overflow-hidden">
          <div 
            className={`h-full w-1/2 ${isZero ? 'bg-gray-700' : (isUp ? 'bg-red-500/50' : 'bg-green-500/50')} transition-all duration-500`}
            style={{ width: '100%', opacity: Math.min(Math.abs(changePercent) * 20, 1) }}
          ></div>
      </div>
    </div>
  );
};

export default CurrencyRateCard;