
import { X, Split, Info, Hash, Activity, Users, Briefcase, UserCircle, Globe } from 'lucide-react';
import React, { useMemo } from 'react';
import { Stock, StockHistory } from '../types';
import MarketChart from './MarketChart';

interface StockDetailModalProps {
  stock: Stock;
  history: StockHistory;
  onClose: () => void;
}

const StockDetailModal: React.FC<StockDetailModalProps> = ({ stock, history, onClose }) => {
  const isUp = stock.change >= 0;
  const colorClass = isUp ? 'text-red-500' : 'text-green-500';

  // Calculate detailed holding counts based on issuedShares
  const holdingData = useMemo(() => {
    const total = stock.issuedShares;
    const hash = stock.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    
    // Percentages (Sum to 100)
    const foreignPct = 25 + (hash % 20); // 25-45%
    const institutionalPct = 15 + (hash % 15); // 15-30%
    const largePct = 10 + (hash % 10); // 10-20%
    const retailPct = 100 - foreignPct - institutionalPct - largePct;

    const formatShares = (pct: number) => {
        const count = Math.floor(total * (pct / 100));
        return {
            pct,
            count,
            formatted: (count / 1000).toLocaleString(undefined, { maximumFractionDigits: 0 }) + ' 張'
        };
    };

    return {
        foreign: formatShares(foreignPct),
        institutional: formatShares(institutionalPct),
        large: formatShares(largePct),
        retail: formatShares(retailPct),
        longRatio: 40 + (hash % 20) + (isUp ? 10 : -10)
    };
  }, [stock.id, stock.issuedShares, isUp]);

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gray-900 border border-gray-700 rounded-xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-y-auto flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-gray-800 flex justify-between items-center bg-gray-950 sticky top-0 z-10">
          <div className="flex items-center gap-4">
             <div>
                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                  {stock.name} <span className="text-gray-500 text-lg font-mono font-normal">{stock.id}</span>
                </h2>
                <div className="text-xs text-gray-400 mt-0.5">{stock.category}</div>
             </div>
             <div className="flex flex-col items-end px-4 border-l border-gray-800">
                <span className={`text-3xl font-bold ${colorClass}`}>{stock.price.toFixed(2)}</span>
                <span className={`text-sm font-medium ${colorClass}`}>
                  {stock.change > 0 ? '▲' : '▼'} {Math.abs(stock.change).toFixed(2)} ({Math.abs(stock.changePercent * 100).toFixed(2)}%)
                </span>
             </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-800 rounded-full text-gray-400 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          <div className="lg:col-span-2 space-y-6">
             <MarketChart intradayData={history.intraday} dailyData={history.daily} currentValue={stock.price} prevCloseValue={stock.lastPrice} title={`${stock.name} 走勢圖`} color={isUp ? "#ef4444" : "#22c55e"} />

             {/* Split History Section */}
             <div className="bg-gray-800/30 border border-gray-700 rounded-lg p-4">
                <h3 className="text-gray-200 font-bold mb-3 flex items-center gap-2">
                    <Split size={18} className="text-blue-400" />
                    歷史分割紀錄 (Stock Splits)
                </h3>
                {stock.splitHistory && stock.splitHistory.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-gray-900 text-xs uppercase text-gray-500">
                                <tr>
                                    <th className="px-3 py-2">日期</th>
                                    <th className="px-3 py-2">比例</th>
                                    <th className="px-3 py-2 text-right">前股價</th>
                                    <th className="px-3 py-2 text-right">後股價</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-800">
                                {stock.splitHistory.map((rec, idx) => (
                                    <tr key={idx} className="hover:bg-gray-800/50">
                                        <td className="px-3 py-2 font-mono text-gray-400">{rec.date}</td>
                                        <td className="px-3 py-2 text-blue-300">{rec.ratio}</td>
                                        <td className="px-3 py-2 text-right font-mono text-gray-500">{rec.beforePrice.toFixed(2)}</td>
                                        <td className="px-3 py-2 text-right font-mono text-white">{rec.afterPrice.toFixed(2)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="text-xs text-gray-500 italic py-4 text-center">尚無分割紀錄。當股價高於 800 時將自動觸發 1:2 拆分。</div>
                )}
             </div>
          </div>

          <div className="space-y-6">
             {/* Holding Details */}
             <div className="bg-gray-800/30 p-5 rounded-lg border border-gray-700">
                <h3 className="text-gray-100 font-bold mb-4 flex items-center gap-2">
                  <Users size={16} className="text-purple-400"/>
                  詳細持股狀況 (張數)
                </h3>
                
                <div className="space-y-4">
                   <div className="bg-gray-900/50 p-3 rounded border border-gray-800">
                       <div className="flex justify-between items-center mb-1">
                           <div className="flex items-center gap-2 text-blue-400 font-bold text-xs"><Globe size={12}/> 外資</div>
                           <div className="text-[10px] text-gray-500 font-mono">{holdingData.foreign.pct}%</div>
                       </div>
                       <div className="text-lg font-mono text-white font-bold">{holdingData.foreign.formatted}</div>
                   </div>

                   <div className="bg-gray-900/50 p-3 rounded border border-gray-800">
                       <div className="flex justify-between items-center mb-1">
                           <div className="flex items-center gap-2 text-purple-400 font-bold text-xs"><Briefcase size={12}/> 投信法人</div>
                           <div className="text-[10px] text-gray-500 font-mono">{holdingData.institutional.pct}%</div>
                       </div>
                       <div className="text-lg font-mono text-white font-bold">{holdingData.institutional.formatted}</div>
                   </div>

                   <div className="bg-gray-900/50 p-3 rounded border border-gray-800">
                       <div className="flex justify-between items-center mb-1">
                           <div className="flex items-center gap-2 text-yellow-500 font-bold text-xs"><Users size={12}/> 市場大戶</div>
                           <div className="text-[10px] text-gray-500 font-mono">{holdingData.large.pct}%</div>
                       </div>
                       <div className="text-lg font-mono text-white font-bold">{holdingData.large.formatted}</div>
                   </div>

                   <div className="bg-gray-900/50 p-3 rounded border border-gray-800">
                       <div className="flex justify-between items-center mb-1">
                           <div className="flex items-center gap-2 text-gray-400 font-bold text-xs"><UserCircle size={12}/> 一般散戶</div>
                           <div className="text-[10px] text-gray-500 font-mono">{holdingData.retail.pct}%</div>
                       </div>
                       <div className="text-lg font-mono text-white font-bold">{holdingData.retail.formatted}</div>
                   </div>
                </div>
             </div>

             <div className="bg-gray-800/30 p-5 rounded-lg border border-gray-700 text-sm space-y-3">
               <h3 className="text-gray-100 font-bold mb-2 flex items-center gap-2"><Info size={16} className="text-gray-400"/> 基本資料</h3>
               <div className="flex justify-between py-2 border-b border-gray-700/50"><span className="text-gray-500">EPS</span><span className={`font-mono font-bold ${stock.eps >= 0 ? 'text-red-400' : 'text-green-400'}`}>{stock.eps}</span></div>
               <div className="flex justify-between py-2 border-b border-gray-700/50"><span className="text-gray-500">本益比 (P/E)</span><span className="text-gray-200 font-mono">{stock.eps > 0 ? (stock.price / stock.eps).toFixed(1) : '-'}</span></div>
               <div className="flex justify-between py-2 border-b border-gray-700/50"><span className="text-gray-500">總發行股數</span><span className="text-gray-200 font-mono">{(stock.issuedShares / 1000).toLocaleString()} 張</span></div>
               <div className="flex justify-between py-2 border-b border-gray-700/50"><span className="text-gray-500">參考價 (Ref)</span><span className="text-gray-200 font-mono">{stock.lastPrice.toFixed(2)}</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StockDetailModal;
