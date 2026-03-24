
import { X, Split, Calendar, ArrowRight } from 'lucide-react';
import React, { useMemo } from 'react';
import { Stock, InternationalIndex, SplitRecord } from '../types';

interface MarketSplitModalProps {
  stocks: Stock[];
  indices: InternationalIndex[];
  onClose: () => void;
}

interface EnrichedSplitRecord extends SplitRecord {
  id: string;
  name: string;
  category: string; // 'Stock' or 'Index'
  itemCategory: string; // e.g. 'Electronics', 'US Market'
}

const MarketSplitModal: React.FC<MarketSplitModalProps> = ({ stocks, indices, onClose }) => {
  const allSplits = useMemo(() => {
    let records: EnrichedSplitRecord[] = [];

    // Collect Stock Splits
    stocks.forEach(stock => {
      if (stock.splitHistory && stock.splitHistory.length > 0) {
        stock.splitHistory.forEach(rec => {
          records.push({
            ...rec,
            id: stock.id,
            name: stock.name,
            category: 'Stock',
            itemCategory: stock.category
          });
        });
      }
    });

    // Collect Index Splits
    indices.forEach(idx => {
        if (idx.splitHistory && idx.splitHistory.length > 0) {
            idx.splitHistory.forEach(rec => {
                records.push({
                    ...rec,
                    id: idx.id,
                    name: idx.name,
                    category: 'Index',
                    itemCategory: '國際指數'
                });
            });
        }
    });

    // Sort by date string (Descending)
    records.sort((a, b) => {
        // Simple string compare works for "Day X HH:MM" if Days < 10. 
        // Better to parse day number.
        const getDay = (s: string) => {
            const parts = s.split(' ');
            if (parts.length > 1 && parts[0] === 'Day') return parseInt(parts[1]);
            return 0;
        };
        const dayA = getDay(a.date);
        const dayB = getDay(b.date);
        
        if (dayA !== dayB) return dayB - dayA; 
        
        // Same day, compare time string (HH:MM)
        const getTime = (s: string) => {
             const parts = s.split(' ');
             return parts.length > 2 ? parts[2] : '';
        };
        return getTime(b.date).localeCompare(getTime(a.date));
    });

    return records;
  }, [stocks, indices]);

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gray-900 border border-gray-700 rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-gray-800 flex justify-between items-center bg-gray-950 sticky top-0 z-10">
          <div className="flex items-center gap-3">
             <div className="p-2 rounded-lg bg-blue-900/30 text-blue-400 border border-blue-800">
                <Split size={24} />
             </div>
             <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  市場拆分與調整全覽 <span className="text-gray-500 text-sm font-normal">Full Market Split Details</span>
                </h2>
                <div className="text-xs text-gray-400 mt-0.5">紀錄全市場所有股票分割與指數調整事件</div>
             </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-800 rounded-full text-gray-400 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
            {allSplits.length === 0 ? (
                <div className="text-center py-12 text-gray-500 flex flex-col items-center">
                    <Split size={48} className="mb-4 opacity-20"/>
                    <p className="text-lg">目前市場尚未發生任何拆分或調整事件。</p>
                    <p className="text-xs mt-2">當個股價格 &gt; 800 或 指數點位成長過高時將自動觸發。</p>
                </div>
            ) : (
                <div className="overflow-x-auto rounded-lg border border-gray-800">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-gray-950 text-xs uppercase text-gray-500">
                            <tr>
                                <th className="px-4 py-3">時間</th>
                                <th className="px-4 py-3">標的</th>
                                <th className="px-4 py-3">類型</th>
                                <th className="px-4 py-3">比例</th>
                                <th className="px-4 py-3 text-right">執行前</th>
                                <th className="px-4 py-3 text-center"></th>
                                <th className="px-4 py-3 text-right">執行後</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-800 bg-gray-900/50">
                            {allSplits.map((rec, idx) => (
                                <tr key={idx} className="hover:bg-gray-800 transition-colors">
                                    <td className="px-4 py-3 font-mono text-gray-400">
                                        <div className="flex items-center gap-2"><Calendar size={12}/> {rec.date}</div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="font-bold text-white">{rec.name}</div>
                                        <div className="text-xs text-gray-500 font-mono">{rec.id}</div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className={`px-2 py-0.5 rounded text-xs border ${rec.category === 'Stock' ? 'border-blue-800 text-blue-400 bg-blue-900/20' : 'border-indigo-800 text-indigo-400 bg-indigo-900/20'}`}>
                                            {rec.type}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 font-mono text-yellow-500 font-bold">
                                        {rec.ratio}
                                    </td>
                                    <td className="px-4 py-3 text-right font-mono text-gray-400">
                                        {rec.beforePrice.toFixed(2)}
                                    </td>
                                    <td className="px-4 py-3 text-center text-gray-600">
                                        <ArrowRight size={14}/>
                                    </td>
                                    <td className="px-4 py-3 text-right font-mono text-white font-bold">
                                        {rec.afterPrice.toFixed(2)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default MarketSplitModal;
