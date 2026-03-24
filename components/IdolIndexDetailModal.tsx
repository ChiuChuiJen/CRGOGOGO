
import { X, Mic, PieChart, Users, Info, Music, Star } from 'lucide-react';
import React, { useMemo } from 'react';
import { Stock, StockHistory } from '../types';
import MarketChart from './MarketChart';

interface IdolIndexDetailModalProps {
  currentValue: number;
  prevClose: number;
  history: StockHistory;
  constituents: Stock[];
  onClose: () => void;
}

const IdolIndexDetailModal: React.FC<IdolIndexDetailModalProps> = ({ currentValue, prevClose, history, constituents, onClose }) => {
  const change = currentValue - prevClose;
  const changePercent = prevClose !== 0 ? (change / prevClose) * 100 : 0;
  const isUp = change >= 0;
  const colorClass = isUp ? 'text-pink-400' : 'text-purple-400';

  // Calculate Weights based on current market cap relative to total constituent cap
  const constituentsData = useMemo(() => {
      const totalCap = constituents.reduce((acc, s) => acc + (s.price * s.issuedShares), 0);
      return constituents.map(s => ({
          ...s,
          weight: totalCap > 0 ? (s.price * s.issuedShares) / totalCap : 0
      })).sort((a, b) => b.weight - a.weight);
  }, [constituents]);

  // Simulated Chips Data for IDOL Market
  const chipData = useMemo(() => {
      // IDOL market tends to be more retail driven (Fans), but with some large holders
      const retail = 60;
      const large = 20;
      const institutional = 15;
      const foreign = 5;
      
      return { retail, large, institutional, foreign };
  }, []);

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gray-900 border border-gray-700 rounded-xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-y-auto flex flex-col">
         {/* Header */}
         <div className="p-4 border-b border-gray-800 flex justify-between items-center bg-gray-950 sticky top-0 z-10">
            <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-pink-900/30 text-pink-400 border border-pink-800">
                    <Music size={24} />
                </div>
                <div>
                    <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                        IDOL 人氣指數 <span className="text-gray-500 text-lg font-mono font-normal">Idol Index</span>
                    </h2>
                    <div className="text-xs text-gray-400 mt-0.5">娛樂產業二級市場綜合指標</div>
                </div>
            </div>
            <div className="flex flex-col items-end px-4 border-l border-gray-800">
                <span className={`text-3xl font-bold ${colorClass}`}>{currentValue.toFixed(2)}</span>
                <span className={`text-sm font-medium ${colorClass}`}>
                  {change > 0 ? '▲' : '▼'} {Math.abs(change).toFixed(2)} ({Math.abs(changePercent).toFixed(2)}%)
                </span>
             </div>
             <button onClick={onClose} className="p-2 hover:bg-gray-800 rounded-full text-gray-400 hover:text-white transition-colors">
                <X size={24} />
             </button>
         </div>

         {/* Content */}
         <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left Column: Chart & Constituents */}
            <div className="lg:col-span-2 space-y-6">
                <MarketChart 
                    intradayData={history.intraday} 
                    dailyData={history.daily} 
                    currentValue={currentValue} 
                    prevCloseValue={prevClose} 
                    title="IDOL 指數走勢" 
                    color={isUp ? "#f472b6" : "#a855f7"} 
                />

                {/* Constituents Table */}
                <div className="bg-gray-800/30 border border-gray-700 rounded-lg overflow-hidden">
                    <div className="p-3 bg-gray-800/50 border-b border-gray-700 flex items-center justify-between">
                        <h3 className="font-bold text-gray-200 flex items-center gap-2"><Star size={16} className="text-yellow-400"/> 權值成分股 (Top 12)</h3>
                        <span className="text-xs text-gray-500">依總市值加權</span>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-gray-900 text-xs uppercase text-gray-500">
                                <tr>
                                    <th className="px-4 py-2">藝人名稱</th>
                                    <th className="px-4 py-2">經紀公司</th>
                                    <th className="px-4 py-2 text-right">指數/價格</th>
                                    <th className="px-4 py-2 text-right">漲跌幅</th>
                                    <th className="px-4 py-2 text-right">累積量(5日)</th>
                                    <th className="px-4 py-2 text-right">權重占比</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-800">
                                {constituentsData.map(stock => {
                                    const sIsUp = stock.change >= 0;
                                    return (
                                        <tr key={stock.id} className="hover:bg-gray-800/50">
                                            <td className="px-4 py-2 font-medium text-gray-200">{stock.name}</td>
                                            <td className="px-4 py-2 text-gray-500 text-xs">{stock.agency}</td>
                                            <td className="px-4 py-2 text-right font-mono text-gray-300">{stock.price.toFixed(2)}</td>
                                            <td className={`px-4 py-2 text-right font-mono ${sIsUp ? 'text-red-400' : 'text-green-400'}`}>
                                                {sIsUp ? '+' : ''}{(stock.changePercent * 100).toFixed(2)}%
                                            </td>
                                            <td className="px-4 py-2 text-right font-mono text-gray-400">
                                                {stock.accumulatedVolume.toLocaleString()}
                                            </td>
                                            <td className="px-4 py-2 text-right font-mono text-pink-300">
                                                {(stock.weight * 100).toFixed(2)}%
                                            </td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Right Column: Chips & Info */}
            <div className="space-y-6">
                {/* Chip Distribution */}
                <div className="bg-gray-800/30 p-5 rounded-lg border border-gray-700">
                    <h3 className="text-gray-100 font-bold mb-4 flex items-center gap-2">
                        <Users size={16} className="text-pink-400"/>
                        籌碼分佈 (模擬)
                    </h3>
                    <div className="space-y-4">
                        {/* Retail */}
                        <div>
                            <div className="flex justify-between text-xs text-gray-400 mb-1">
                                <span>一般散戶 (Fans)</span>
                                <span>{chipData.retail}%</span>
                            </div>
                            <div className="w-full bg-gray-700 h-2 rounded-full overflow-hidden">
                                <div style={{width: `${chipData.retail}%`}} className="h-full bg-pink-500 shadow-[0_0_10px_rgba(236,72,153,0.5)]"></div>
                            </div>
                        </div>
                        {/* Large */}
                        <div>
                            <div className="flex justify-between text-xs text-gray-400 mb-1">
                                <span>市場大戶</span>
                                <span>{chipData.large}%</span>
                            </div>
                            <div className="w-full bg-gray-700 h-2 rounded-full overflow-hidden">
                                <div style={{width: `${chipData.large}%`}} className="h-full bg-yellow-500"></div>
                            </div>
                        </div>
                        {/* Institutional */}
                        <div>
                            <div className="flex justify-between text-xs text-gray-400 mb-1">
                                <span>投信法人</span>
                                <span>{chipData.institutional}%</span>
                            </div>
                            <div className="w-full bg-gray-700 h-2 rounded-full overflow-hidden">
                                <div style={{width: `${chipData.institutional}%`}} className="h-full bg-purple-500"></div>
                            </div>
                        </div>
                        {/* Foreign */}
                        <div>
                            <div className="flex justify-between text-xs text-gray-400 mb-1">
                                <span>外資</span>
                                <span>{chipData.foreign}%</span>
                            </div>
                            <div className="w-full bg-gray-700 h-2 rounded-full overflow-hidden">
                                <div style={{width: `${chipData.foreign}%`}} className="h-full bg-blue-500"></div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Info */}
                <div className="bg-gray-800/30 p-5 rounded-lg border border-gray-700 text-sm space-y-3">
                    <h3 className="text-gray-100 font-bold mb-2 flex items-center gap-2"><Info size={16} className="text-gray-400"/> 指數資訊</h3>
                    <div className="flex justify-between py-2 border-b border-gray-700/50"><span className="text-gray-500">基準點</span><span className="text-gray-200 font-mono">{100.00}</span></div>
                    <div className="flex justify-between py-2 border-b border-gray-700/50"><span className="text-gray-500">成分股數量</span><span className="text-gray-200 font-mono">{constituents.length}</span></div>
                    <div className="flex justify-between py-2 border-b border-gray-700/50"><span className="text-gray-500">計算方式</span><span className="text-gray-200 font-mono">市值加權</span></div>
                    <div className="flex justify-between py-2 border-b border-gray-700/50"><span className="text-gray-500">交易時間</span><span className="text-gray-200 font-mono">01:00 - 23:00</span></div>
                    <div className="mt-4 text-xs text-gray-500 leading-relaxed">
                        IDOL 指數反映虛擬娛樂市場中高人氣藝人的綜合身價波動。由 5 日成交量最多的前 12 名列為權值成分股，每 5 日收盤後調整。
                    </div>
                </div>
            </div>
         </div>
      </div>
    </div>
  );
};

export default IdolIndexDetailModal;
