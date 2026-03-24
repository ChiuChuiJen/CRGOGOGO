import { Gauge, Info } from 'lucide-react';
import React from 'react';

interface GreedIndexCardProps {
  value: number; // 1-100
  prevValue: number;
  onClick?: () => void;
}

const GreedIndexCard: React.FC<GreedIndexCardProps> = ({ value, prevValue, onClick }) => {
  // Determine Status
  let status = 'Neutral';
  let color = 'text-gray-400';
  
  if (value <= 25) {
    status = 'Extreme Fear';
    color = 'text-orange-600';
  } else if (value <= 44) {
    status = 'Fear';
    color = 'text-orange-400';
  } else if (value <= 55) {
    status = 'Neutral';
    color = 'text-gray-400';
  } else if (value <= 74) {
    status = 'Greed';
    color = 'text-green-400';
  } else {
    status = 'Extreme Greed';
    color = 'text-green-600';
  }

  const change = value - prevValue;

  return (
    <div 
      onClick={onClick}
      className="bg-gray-900 border border-gray-800 rounded-lg p-4 shadow-inner relative overflow-hidden cursor-pointer hover:bg-gray-800 hover:border-gray-600 transition-all group"
      title="點擊查看詳細歷史與說明"
    >
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-gray-300 text-sm font-bold flex items-center gap-2 group-hover:text-white">
          <Gauge size={16} className="text-purple-400" />
          恐懼與貪婪指數
        </h3>
        <div className="relative">
           <Info size={14} className="text-gray-600 group-hover:text-gray-400" />
        </div>
      </div>

      <div className="flex items-end justify-between mb-2">
        <div>
           <div className={`text-3xl font-black ${color} tracking-tight`}>
             {Math.round(value)}
           </div>
           <div className={`text-xs font-bold uppercase ${color} opacity-80`}>
             {status}
           </div>
        </div>
        <div className="text-right">
           <div className="text-xs text-gray-500 mb-0.5">昨日: {Math.round(prevValue)}</div>
           <div className={`text-xs font-mono ${change >= 0 ? 'text-gray-300' : 'text-gray-500'}`}>
             {change > 0 ? '+' : ''}{Math.round(change)} change
           </div>
        </div>
      </div>

      {/* Gauge Visual */}
      <div className="relative h-3 w-full bg-gray-800 rounded-full mt-2 overflow-hidden flex">
         <div className="h-full w-[25%] bg-orange-800/80 border-r border-black/20"></div>
         <div className="h-full w-[20%] bg-orange-600/60 border-r border-black/20"></div>
         <div className="h-full w-[10%] bg-gray-600/60 border-r border-black/20"></div>
         <div className="h-full w-[20%] bg-green-500/60 border-r border-black/20"></div>
         <div className="h-full w-[25%] bg-green-600/80"></div>
         
         {/* Pointer */}
         <div 
           className="absolute top-0 bottom-0 w-1 bg-white shadow-[0_0_10px_white] transition-all duration-1000 ease-out z-10"
           style={{ left: `${Math.max(2, Math.min(98, value))}%`, transform: 'translateX(-50%)' }}
         ></div>
      </div>
      
      <div className="flex justify-between text-[10px] text-gray-600 mt-1 font-mono">
         <span>0</span>
         <span>25</span>
         <span>50</span>
         <span>75</span>
         <span>100</span>
      </div>
    </div>
  );
};

export default GreedIndexCard;