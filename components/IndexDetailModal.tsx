
import { X, Globe, PieChart, TrendingUp, Info, Split, Users, Briefcase, Globe2 } from 'lucide-react';
import React, { useMemo } from 'react';
import { InternationalIndex, StockHistory } from '../types';
import MarketChart from './MarketChart';
import { AACO_WEIGHTS } from '../constants';

interface IndexDetailModalProps {
  indexInfo: {
    id: string;
    name: string;
    price: number;
    change: number;
    changePercent: number;
    description?: string;
  };
  history: StockHistory;
  onClose: () => void;
  composition?: InternationalIndex[]; 
  rawIndex?: InternationalIndex;
}

const IndexDetailModal: React.FC<IndexDetailModalProps> = ({ indexInfo, history, onClose, composition, rawIndex }) => {
  const isUp = indexInfo.change >= 0;
  const colorClass = isUp ? 'text-red-500' : 'text-green-500';
  const isAACO = indexInfo.id === 'AACO';

  // Holding units simulation
  const holdingData = useMemo(() => {
    const total = rawIndex?.issuedShares || 1000000000;
    const hash = indexInfo.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    
    const foreignPct = 40 + (hash % 10);
    const institutionalPct = 30 + (hash % 10);
    const largePct = 20;
    const retailPct = 100 - foreignPct - institutionalPct - largePct;

    const formatUnits = (pct: number) => {
        const count = Math.floor(total * (pct / 100));
        return {
            pct,
            count,
            formatted: (count / 1000000).toLocaleString(undefined, { maximumFractionDigits: 1 }) + ' 百萬單位'
        };
    };

    return {
        foreign: formatUnits(foreignPct),
        institutional: formatUnits(institutionalPct),
        large: formatUnits(largePct),
        retail: formatUnits(retailPct)
    };
  }, [indexInfo.id, rawIndex?.issuedShares]);

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gray-900 border border-gray-700 rounded-xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-y-auto flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-gray-800 flex justify-between items-center bg-gray-950 sticky top-0 z-10">
          <div className="flex items-center gap-4">
             <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${isAACO ? 'bg-indigo-900/50 text-indigo-400' : 'bg-gray-800 text-blue-400'}`}>
                    {isAACO ? <Globe size={24} /> : <TrendingUp size={24} />}
                </div>
                <div>
                    <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                    {indexInfo.name} <span className="text-gray-500 text-lg font-mono font-normal">{indexInfo.id}</span>
                    </h2>
                    {indexInfo.description && <span className="text-xs text-gray-400 block mt-0.5">{indexInfo.description}</span>}
                </div>
             </div>
             <div className="flex flex-col items-end px-4 border-l border-gray-800">
                <span className={`text-3xl font-bold ${colorClass}`}>{indexInfo.price.toFixed(2)}</span>
                <span className={`text-sm font-medium ${colorClass}`}>
                  {indexInfo.change > 0 ? '▲' : '▼'} {Math.abs(indexInfo.change).toFixed(2)} ({Math.abs(indexInfo.changePercent * 100).toFixed(2)}%)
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
             <MarketChart intradayData={history.intraday} dailyData={history.daily} currentValue={indexInfo.price} prevCloseValue={indexInfo.price - indexInfo.change} title={`${indexInfo.name} 走勢圖`} color={isUp ? "#ef4444" : "#22c55e"} />

             {/* Adjustment History */}
             {!isAACO && rawIndex && (
                 <div className="bg-gray-800/30 border border-gray-700 rounded-lg p-4">
                    <h3 className="text-gray-200 font-bold mb-3 flex items-center gap-2">
                        <Split size={18} className="text-indigo-400" />
                        指數拆分/調整歷史 (Index Adjustments)
                    </h3>
                    {rawIndex.splitHistory && rawIndex.splitHistory.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-gray-900 text-xs uppercase text-gray-500">
                                    <tr>
                                        <th className="px-3 py-2">日期</th>
                                        <th className="px-3 py-2">比例</th>
                                        <th className="px-3 py-2 text-right">前點位</th>
                                        <th className="px-3 py-2 text-right">後點位</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-800">
                                    {rawIndex.splitHistory.map((rec, idx) => (
                                        <tr key={idx} className="hover:bg-gray-800/50">
                                            <td className="px-3 py-2 font-mono text-gray-400">{rec.date}</td>
                                            <td className="px-3 py-2 text-indigo-300">{rec.ratio}</td>
                                            <td className="px-3 py-2 text-right font-mono text-gray-500">{rec.beforePrice.toFixed(2)}</td>
                                            <td className="px-3 py-2 text-right font-mono text-white">{rec.afterPrice.toFixed(2)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="text-xs text-gray-500 italic py-4 text-center">目前無調整紀錄。點位增長過快時將自動執行拆分。</div>
                    )}
                 </div>
             )}

             {isAACO && composition && (
                <div className="bg-gray-800/30 border border-gray-700 rounded-lg overflow-hidden">
                    <div className="p-3 bg-gray-800/50 border-b border-gray-700 flex items-center justify-between">
                        <h3 className="font-bold text-gray-200 flex items-center gap-2"><PieChart size={16} className="text-indigo-400"/> 成分指數權重與表現</h3>
                        <span className="text-xs text-gray-500">採固定權重 1%</span>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-gray-900 text-xs uppercase text-gray-500">
                                <tr>
                                    <th className="px-4 py-2">指數</th><th className="px-4 py-2 text-right">權重</th><th className="px-4 py-2 text-right">現價</th><th className="px-4 py-2 text-right">漲跌幅</th><th className="px-4 py-2 text-center">狀態</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-800">
                                {composition.map(idx => {
                                    const subIsUp = idx.change >= 0;
                                    return (
                                        <tr key={idx.id} className="hover:bg-gray-800/50">
                                            <td className="px-4 py-2 font-medium text-gray-300">{idx.name} <span className="text-gray-600 text-xs ml-1">{idx.id}</span></td>
                                            <td className="px-4 py-2 text-right font-mono text-indigo-300">1.00%</td>
                                            <td className="px-4 py-2 text-right font-mono text-gray-400">{idx.price.toFixed(2)}</td>
                                            <td className={`px-4 py-2 text-right font-mono ${subIsUp ? 'text-red-400' : 'text-green-400'}`}>{subIsUp ? '+' : ''}{(idx.changePercent * 100).toFixed(2)}%</td>
                                            <td className="px-4 py-2 text-center"><span className={`text-[10px] px-1.5 py-0.5 rounded border ${idx.isOpen ? 'border-green-800 text-green-500' : 'border-gray-700 text-gray-500'}`}>{idx.isOpen ? '開盤' : '收盤'}</span></td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
          </div>

          <div className="space-y-6">
             {/* Holding Units Details */}
             {!isAACO && (
                 <div className="bg-gray-800/30 p-5 rounded-lg border border-gray-700">
                    <h3 className="text-gray-100 font-bold mb-4 flex items-center gap-2">
                    <Users size={16} className="text-indigo-400"/>
                    市場持有分佈 (單位)
                    </h3>
                    <div className="space-y-3">
                    <div className="flex justify-between items-center text-xs">
                        <span className="text-blue-400 flex items-center gap-1"><Globe2 size={12}/> 全球主權基金</span>
                        <span className="text-white font-mono">{holdingData.foreign.formatted} ({holdingData.foreign.pct}%)</span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                        <span className="text-purple-400 flex items-center gap-1"><Briefcase size={12}/> 國際對沖基金</span>
                        <span className="text-white font-mono">{holdingData.institutional.formatted} ({holdingData.institutional.pct}%)</span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                        <span className="text-yellow-500 flex items-center gap-1"><Users size={12}/> 大型投資機構</span>
                        <span className="text-white font-mono">{holdingData.large.formatted} ({holdingData.large.pct}%)</span>
                    </div>
                    </div>
                 </div>
             )}

            <div className="bg-gray-800/30 p-5 rounded-lg border border-gray-700 text-sm space-y-3">
               <h3 className="text-gray-100 font-bold mb-2">指數資訊</h3>
               <div className="flex justify-between py-2 border-b border-gray-700/50"><span className="text-gray-500">代號</span><span className="text-gray-200 font-mono">{indexInfo.id}</span></div>
               <div className="flex justify-between py-2 border-b border-gray-700/50"><span className="text-gray-500">市場總發行量</span><span className="text-gray-200 font-mono">{(holdingData.foreign.count + holdingData.institutional.count + holdingData.large.count + holdingData.retail.count).toLocaleString()}</span></div>
               <div className="flex justify-between py-2 border-b border-gray-700/50"><span className="text-gray-500">基準點/開盤</span><span className="text-gray-200 font-mono">{(indexInfo.price - indexInfo.change).toFixed(2)}</span></div>
               <div className="mt-4 text-xs text-gray-500 leading-relaxed">
                   {isAACO ? "AACO 指數由 12 個主要市場採固定權重計算，反映全球股市整體脈動。" : "本指數受該市場拆分機制保護，以維持數據可讀性。"}
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IndexDetailModal;
