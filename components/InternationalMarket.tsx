import React from 'react';
import { Globe } from 'lucide-react';
import { InternationalIndex } from '../types';

interface InternationalMarketProps {
  indices: InternationalIndex[];
  onSelectIndex?: (index: InternationalIndex) => void;
}

const InternationalMarket: React.FC<InternationalMarketProps> = ({ indices, onSelectIndex }) => {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-lg flex flex-col h-full overflow-hidden shadow-xl">
      <div className="p-4 border-b border-gray-800 bg-gray-950">
         <h3 className="text-gray-100 font-bold text-lg flex items-center gap-2">
            <Globe size={18} className="text-blue-400" />
            國際市場資訊
         </h3>
         <div className="text-xs text-gray-500 mt-1">全球主要指數即時行情 (模擬)</div>
      </div>
      
      <div className="overflow-y-auto flex-1 p-2">
         <div className="space-y-2">
            {indices.map(idx => {
                const isUp = idx.change >= 0;
                const colorClass = isUp ? 'text-red-500' : 'text-green-500';
                
                return (
                    <div 
                        key={idx.id} 
                        onClick={() => onSelectIndex && onSelectIndex(idx)}
                        className="bg-gray-800/40 p-3 rounded hover:bg-gray-800/80 transition-all border border-gray-800 cursor-pointer group"
                    >
                        <div className="flex justify-between items-start mb-1">
                            <div>
                                <div className="font-bold text-gray-200 group-hover:text-white transition-colors">{idx.name}</div>
                                <div className="text-[10px] text-gray-500">{idx.id}</div>
                            </div>
                            <div className="text-right">
                                <div className={`font-mono font-bold ${colorClass}`}>
                                    {idx.price.toFixed(2)}
                                </div>
                            </div>
                        </div>
                        <div className="flex justify-between items-center text-xs">
                             <div className={`px-1.5 rounded text-[10px] border ${idx.isOpen ? 'border-green-800 text-green-400 bg-green-900/20' : 'border-gray-700 text-gray-500 bg-gray-800'}`}>
                                {idx.isOpen ? '開盤中' : '已收盤'}
                             </div>
                             <div className={`font-mono ${colorClass}`}>
                                {idx.change > 0 ? '+' : ''}{idx.change.toFixed(2)} ({idx.change > 0 ? '+' : ''}{(idx.changePercent * 100).toFixed(2)}%)
                             </div>
                        </div>
                    </div>
                );
            })}
         </div>
      </div>
    </div>
  );
};

export default InternationalMarket;
