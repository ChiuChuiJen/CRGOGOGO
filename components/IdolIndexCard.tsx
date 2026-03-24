
import { Mic, Music, TrendingUp, TrendingDown } from 'lucide-react';
import React from 'react';

interface IdolIndexCardProps {
  value: number;
  prevValue: number;
  onClick?: () => void;
}

const IdolIndexCard: React.FC<IdolIndexCardProps> = ({ value, prevValue, onClick }) => {
  const change = value - prevValue;
  const changePercent = prevValue !== 0 ? (change / prevValue) * 100 : 0;
  
  const isUp = change >= 0;
  const colorClass = isUp ? 'text-pink-400' : 'text-purple-400';
  const arrowClass = isUp ? 'text-pink-500' : 'text-purple-500';

  return (
    <div 
      onClick={onClick}
      className="bg-gray-900 border border-gray-800 rounded-lg p-4 shadow-inner relative overflow-hidden cursor-pointer hover:bg-gray-800 hover:border-gray-600 transition-all group"
      title="IDOL 人氣指數 (基於前12大成交量)"
    >
      <div className="absolute top-0 right-0 p-2 opacity-5 group-hover:opacity-10 transition-opacity">
          <Music size={64} className="text-pink-500"/>
      </div>

      <div className="flex justify-between items-center mb-2">
        <h3 className="text-gray-300 text-sm font-bold flex items-center gap-2 group-hover:text-white">
          <Mic size={16} className="text-pink-500" />
          IDOL 人氣指數
        </h3>
      </div>

      <div className="flex items-end justify-between">
        <div>
           <div className={`text-2xl font-mono font-bold ${colorClass} tracking-tight`}>
             {value.toFixed(2)}
           </div>
           <div className="text-[10px] text-gray-500 font-mono mt-0.5">Top 12 Volume Weighted</div>
        </div>
        <div className="text-right">
           <div className={`text-sm font-bold flex items-center justify-end gap-1 ${arrowClass}`}>
             {isUp ? <TrendingUp size={14}/> : <TrendingDown size={14}/>}
             {change > 0 ? '+' : ''}{change.toFixed(2)}
           </div>
           <div className={`text-xs font-mono ${arrowClass} opacity-80`}>
             {change > 0 ? '+' : ''}{changePercent.toFixed(2)}%
           </div>
        </div>
      </div>
      
      {/* Decorative Line */}
      <div className="mt-3 h-1 w-full bg-gray-800 rounded-full overflow-hidden">
          <div 
            className={`h-full ${isUp ? 'bg-gradient-to-r from-pink-500 to-purple-500' : 'bg-purple-600'} transition-all duration-500`}
            style={{ width: '100%', opacity: 0.8 }}
          ></div>
      </div>
    </div>
  );
};

export default IdolIndexCard;
