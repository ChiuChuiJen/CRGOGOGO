import { X, Info, BarChart3 } from 'lucide-react';
import React, { useMemo } from 'react';
import { StockHistory } from '../types';
import MarketChart from './MarketChart';

interface FuturesModalProps {
  currentValue: number;
  prevClose: number;
  history: StockHistory;
  onClose: () => void;
  session: 'Day' | 'Night';
}

const FuturesModal: React.FC<FuturesModalProps> = ({ currentValue, prevClose, history, onClose, session }) => {
  const change = currentValue - prevClose;
  const changePercent = (change / prevClose) * 100;
  const isUp = change >= 0;
  const colorClass = isUp ? 'text-red-500' : 'text-green-500';

  // Simulate Chip Data for Futures
  const chipData = useMemo(() => {
    // Deterministic "random" based on value to keep it stable-ish per render if values don't change much
    // Using session as a simple seed variation
    const institutional = 55; // Futures often heavily institutional
    const retail = 45;
    
    // Sentiment often correlates with trend
    const longRatio = isUp ? 60 : 40; 
    
    // Open Interest (Estimated) - Simulated
    const openInterest = 85000 + Math.floor(Math.random() * 2000); 

    // Simulate Volume based on trend strength
    const baseVolume = 120000;
    const volVariation = Math.floor(Math.abs(changePercent) * 20000);
    const totalVolume = baseVolume + volVariation;
    
    // Buy/Sell split heavily influenced by current trend direction
    const trendBias = changePercent * 2; // amplify effect
    let buyRatio = 0.5 + trendBias;
    if (buyRatio > 0.9) buyRatio = 0.9;
    if (buyRatio < 0.1) buyRatio = 0.1;

    const buyVolume = Math.floor(totalVolume * buyRatio);
    const sellVolume = totalVolume - buyVolume;

    return { institutional, retail, longRatio, openInterest, totalVolume, buyVolume, sellVolume, buyRatio };
  }, [isUp, changePercent]);

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gray-900 border border-gray-700 rounded-xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-y-auto flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-gray-800 flex justify-between items-center bg-gray-950 sticky top-0 z-10">
          <div className="flex items-center gap-4">
             <div>
                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                  CR 期貨指數 <span className="text-gray-500 text-lg font-mono font-normal">CRF</span>
                </h2>
                <div className="flex gap-2 mt-1">
                   <span className={`text-xs px-2 py-0.5 rounded border ${session === 'Day' ? 'border-yellow-600 bg-yellow-600/20 text-yellow-500' : 'border-blue-600 bg-blue-600/20 text-blue-400'}`}>
                     {session === 'Day' ? '一般交易' : '盤後交易'}
                   </span>
                </div>
             </div>
             <div className="flex flex-col items-end px-4 border-l border-gray-800">
                <span className={`text-3xl font-bold ${colorClass}`}>{currentValue.toFixed(2)}</span>
                <span className={`text-sm font-medium ${colorClass}`}>
                  {change > 0 ? '▲' : '▼'} {Math.abs(change).toFixed(2)} ({Math.abs(changePercent).toFixed(2)}%)
                </span>
             </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-800 rounded-full text-gray-400 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
             
             {/* Main Chart */}
             <div className="lg:col-span-2 space-y-6">
                <MarketChart 
                    intradayData={history.intraday}
                    dailyData={history.daily}
                    currentValue={currentValue}
                    prevCloseValue={prevClose}
                    title={`CR 期貨走勢 (${session === 'Day' ? '08:00-17:00' : '17:00-08:00'})`}
                    color={isUp ? "#ef4444" : "#22c55e"}
                />
                
                <div className="p-4 bg-gray-800/30 border border-gray-700 rounded-lg text-sm text-gray-400">
                    <h4 className="font-bold text-gray-300 mb-2">指數說明</h4>
                    <ul className="list-disc list-inside space-y-1">
                    <li><strong className="text-white">獨立運作:</strong> CR 期貨指數與加權指數<span className="text-red-400">無直接連動</span>，反映市場對於未來走勢的獨立預期。</li>
                    <li><strong className="text-yellow-500">一般交易 (08:00 - 17:00):</strong> 隨市場即時情緒波動。</li>
                    <li><strong className="text-blue-400">盤後交易 (17:00 - 08:00):</strong> 持續交易，反映國際盤勢或夜間重大消息。</li>
                    </ul>
                </div>
             </div>

             {/* Side Panel: Chips */}
             <div className="space-y-6">
                 
                {/* Futures Volume Analysis (New) */}
                <div className="bg-gray-800/30 p-5 rounded-lg border border-gray-700">
                    <h3 className="text-gray-100 font-bold mb-4 flex items-center gap-2">
                        <BarChart3 size={16} className="text-blue-400"/>
                        期貨總量交易分析
                    </h3>
                    <div className="space-y-4">
                        <div className="flex justify-between items-center text-sm font-mono">
                                <div className="text-red-400 font-bold flex flex-col items-start">
                                    <span className="text-xs text-gray-500 font-sans">買盤 (Buy)</span>
                                    {chipData.buyVolume.toLocaleString()}
                                </div>
                                <div className="text-green-400 font-bold flex flex-col items-end">
                                    <span className="text-xs text-gray-500 font-sans">賣盤 (Sell)</span>
                                    {chipData.sellVolume.toLocaleString()}
                                </div>
                        </div>
                        <div className="relative pt-1">
                            <div className="flex h-4 overflow-hidden rounded-full bg-gray-800 border border-gray-700">
                                <div style={{ width: `${chipData.buyRatio * 100}%` }} className="bg-red-600 shadow-[0_0_15px_rgba(220,38,38,0.5)] transition-all duration-500"></div>
                                <div style={{ width: `${(1-chipData.buyRatio) * 100}%` }} className="bg-green-600 shadow-[0_0_15px_rgba(22,163,74,0.5)] transition-all duration-500"></div>
                            </div>
                            <div className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-white/20"></div>
                        </div>
                         <div className="flex justify-between text-xs text-gray-400 font-mono">
                             <span>{(chipData.buyRatio * 100).toFixed(1)}%</span>
                             <span>{((1-chipData.buyRatio) * 100).toFixed(1)}%</span>
                        </div>
                        <div className="bg-gray-900/50 p-2 rounded border border-gray-700 flex justify-between items-center mt-2">
                             <span className="text-gray-400 text-xs">預估總成交量</span>
                             <span className="text-white font-mono font-bold">{chipData.totalVolume.toLocaleString()}</span>
                         </div>
                    </div>
                </div>

                <div className="bg-gray-800/30 p-5 rounded-lg border border-gray-700">
                    <h3 className="text-gray-100 font-bold mb-4 flex items-center gap-2">
                        期貨籌碼分佈 <span className="text-xs font-normal text-gray-500">(模擬數據)</span>
                    </h3>
                    
                    <div className="space-y-6">
                        {/* Institutional vs Retail */}
                        <div>
                            <div className="flex justify-between text-xs text-gray-400 mb-2">
                                <span>大戶 / 機構</span>
                                <span>散戶</span>
                            </div>
                            <div className="flex h-3 rounded-full overflow-hidden bg-gray-700">
                                <div style={{ width: `${chipData.institutional}%` }} className="bg-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.5)]"></div>
                                <div style={{ width: `${chipData.retail}%` }} className="bg-gray-500"></div>
                            </div>
                            <div className="flex justify-between text-sm mt-1 font-mono font-bold">
                                <span className="text-purple-400">{chipData.institutional}%</span>
                                <span className="text-gray-400">{chipData.retail}%</span>
                            </div>
                        </div>

                        <div className="border-t border-gray-700"></div>

                        {/* Long vs Short Sentiment */}
                        <div>
                            <div className="text-xs text-gray-400 mb-2 flex items-center gap-1">
                                <Info size={12}/> 多空未平倉趨勢
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="flex-1 text-center">
                                    <div className="text-red-500 font-bold text-lg">{chipData.longRatio}%</div>
                                    <div className="text-xs text-red-900 bg-red-900/20 px-2 py-0.5 rounded border border-red-900/50">多單 (Long)</div>
                                </div>
                                <div className="flex-1 text-center">
                                    <div className="text-green-500 font-bold text-lg">{100 - chipData.longRatio}%</div>
                                    <div className="text-xs text-green-900 bg-green-900/20 px-2 py-0.5 rounded border border-green-900/50">空單 (Short)</div>
                                </div>
                            </div>
                            <div className="mt-3 flex h-1.5 rounded-full overflow-hidden bg-gray-800">
                                <div style={{ width: `${chipData.longRatio}%` }} className="bg-red-600"></div>
                            </div>
                        </div>

                        {/* Open Interest */}
                         <div className="bg-gray-900/50 p-3 rounded border border-gray-700 flex justify-between items-center">
                             <span className="text-gray-400 text-xs">未平倉口數 (OI)</span>
                             <span className="text-white font-mono font-bold">{chipData.openInterest.toLocaleString()}</span>
                         </div>
                    </div>
                </div>

                {/* Contract Specs */}
                <div className="bg-gray-800/30 p-5 rounded-lg border border-gray-700 text-sm space-y-3">
                    <h3 className="text-gray-100 font-bold mb-2">合約規格</h3>
                    <div className="flex justify-between py-2 border-b border-gray-700/50">
                        <span className="text-gray-500">商品代號</span>
                        <span className="text-gray-200 font-mono">CRF</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-gray-700/50">
                        <span className="text-gray-500">合約月份</span>
                        <span className="text-gray-200 font-mono">近月</span>
                    </div>
                     <div className="flex justify-between py-2 border-b border-gray-700/50">
                        <span className="text-gray-500">保證金</span>
                        <span className="text-gray-200 font-mono">22,000</span>
                    </div>
                </div>
             </div>
        </div>
      </div>
    </div>
  );
};

export default FuturesModal;