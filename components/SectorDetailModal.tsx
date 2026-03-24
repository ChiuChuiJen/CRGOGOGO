import { X, PieChart, Info, Layers, BarChart3 } from 'lucide-react';
import React, { useMemo } from 'react';
import { SectorIndex, StockHistory } from '../types';
import MarketChart from './MarketChart';

interface SectorDetailModalProps {
  sector: SectorIndex;
  history: StockHistory;
  onClose: () => void;
}

const SectorDetailModal: React.FC<SectorDetailModalProps> = ({ sector, history, onClose }) => {
  const isUp = sector.change >= 0;
  const colorClass = isUp ? 'text-red-500' : 'text-green-500';

  // Simulate Sector Chip Data
  // Based on sector name hash
  const chipData = useMemo(() => {
    const hash = sector.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    
    // Sector specific bias
    const institutional = 35 + (hash % 40); // 35-75%
    const retail = 100 - institutional;
    
    // Sentiment
    const longRatio = 45 + (hash % 20) + (isUp ? 5 : -5);
    
    // Volume/Heat
    const hotLevel = Math.abs(sector.changePercent) * 200; // 0-20 scale approx
    
    return { institutional, retail, longRatio, hotLevel };
  }, [sector.id, isUp, sector.changePercent]);

  // Calculate percentages for Buy/Sell volume
  const totalVol = (sector.buyVolume || 0) + (sector.sellVolume || 0);
  const buyPct = totalVol > 0 ? (sector.buyVolume / totalVol) * 100 : 50;
  const sellPct = 100 - buyPct;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gray-900 border border-gray-700 rounded-xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-y-auto flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-gray-800 flex justify-between items-center bg-gray-950 sticky top-0 z-10">
          <div className="flex items-center gap-4">
             <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-teal-900/30 text-teal-400 border border-teal-800">
                    <Layers size={24} />
                </div>
                <div>
                    <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                    {sector.name} <span className="text-gray-500 text-sm font-normal">類股指數</span>
                    </h2>
                </div>
             </div>
             <div className="flex flex-col items-end px-4 border-l border-gray-800">
                <span className={`text-3xl font-bold ${colorClass}`}>{sector.price.toFixed(2)}</span>
                <span className={`text-sm font-medium ${colorClass}`}>
                  {sector.change > 0 ? '▲' : '▼'} {Math.abs(sector.change).toFixed(2)} ({Math.abs(sector.changePercent * 100).toFixed(2)}%)
                </span>
             </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-800 rounded-full text-gray-400 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Main Chart Section */}
          <div className="lg:col-span-2 space-y-6">
             <MarketChart 
                intradayData={history.intraday}
                dailyData={history.daily}
                currentValue={sector.price}
                prevCloseValue={sector.prevClose}
                title={`${sector.name} 類股走勢`}
                color={isUp ? "#ef4444" : "#22c55e"}
             />

             {/* Volume Info */}
             <div className="bg-gray-800/30 p-4 rounded-lg border border-gray-700 flex justify-between items-center">
                 <div>
                    <div className="text-xs text-gray-500 mb-1">類股總成交量</div>
                    <div className="text-xl font-mono text-white">{sector.volume.toLocaleString()}</div>
                 </div>
                 <div className="text-right">
                    <div className="text-xs text-gray-500 mb-1">權值調整狀態</div>
                    <div className="text-sm font-medium text-yellow-500">已同步 (Day {Math.ceil(history.daily.length / 5) * 5})</div>
                 </div>
             </div>
          </div>

          {/* Side Panel */}
          <div className="space-y-6">
            
            {/* Buy/Sell Volume Pressure */}
            <div className="bg-gray-800/30 p-5 rounded-lg border border-gray-700">
                <h3 className="text-gray-100 font-bold mb-4 flex items-center gap-2">
                    <BarChart3 size={16} className="text-blue-400"/>
                    買賣盤力道 (口數)
                </h3>
                <div className="space-y-4">
                    <div className="flex justify-between items-center text-sm font-mono">
                         <div className="text-red-400 font-bold flex flex-col items-start">
                             <span className="text-xs text-gray-500 font-sans">買盤 (Buy)</span>
                             {sector.buyVolume.toLocaleString()}
                         </div>
                         <div className="text-green-400 font-bold flex flex-col items-end">
                             <span className="text-xs text-gray-500 font-sans">賣盤 (Sell)</span>
                             {sector.sellVolume.toLocaleString()}
                         </div>
                    </div>
                    <div className="relative pt-1">
                        <div className="flex h-4 overflow-hidden rounded-full bg-gray-800 border border-gray-700">
                            <div style={{ width: `${buyPct}%` }} className="bg-red-600 shadow-[0_0_15px_rgba(220,38,38,0.5)] transition-all duration-500"></div>
                            <div style={{ width: `${sellPct}%` }} className="bg-green-600 shadow-[0_0_15px_rgba(22,163,74,0.5)] transition-all duration-500"></div>
                        </div>
                        {/* Center Marker */}
                        <div className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-white/20"></div>
                    </div>
                    <div className="flex justify-between text-xs text-gray-400 font-mono">
                         <span>{buyPct.toFixed(1)}%</span>
                         <span>{sellPct.toFixed(1)}%</span>
                    </div>
                </div>
            </div>

            {/* Sector Sentiment / Chips */}
            <div className="bg-gray-800/30 p-5 rounded-lg border border-gray-700">
               <h3 className="text-gray-100 font-bold mb-4 flex items-center gap-2">
                 <PieChart size={16} className="text-teal-400"/> 
                 類股籌碼與權重分析
               </h3>
               
               <div className="space-y-6">
                  {/* Institutional vs Retail */}
                  <div>
                      <div className="flex justify-between text-xs text-gray-400 mb-2">
                        <span>法人佔比</span>
                        <span>散戶佔比</span>
                      </div>
                      <div className="flex h-3 rounded-full overflow-hidden bg-gray-700">
                        <div style={{ width: `${chipData.institutional}%` }} className="bg-teal-500 shadow-[0_0_10px_rgba(20,184,166,0.5)]"></div>
                        <div style={{ width: `${chipData.retail}%` }} className="bg-orange-500"></div>
                      </div>
                      <div className="flex justify-between text-sm mt-1 font-mono font-bold">
                         <span className="text-teal-400">{chipData.institutional}%</span>
                         <span className="text-orange-400">{chipData.retail}%</span>
                      </div>
                  </div>

                  <div className="border-t border-gray-700"></div>

                  {/* Buying Heat */}
                  <div>
                      <div className="text-xs text-gray-400 mb-2 flex items-center gap-1">
                        <Info size={12}/> 買盤熱度
                      </div>
                      <div className="flex items-center gap-2">
                          <div className="flex-1 bg-gray-700 h-2 rounded-full overflow-hidden">
                             <div 
                                style={{ width: `${Math.min(chipData.longRatio, 100)}%` }} 
                                className={`h-full ${chipData.longRatio > 50 ? 'bg-red-500' : 'bg-green-500'}`}
                             ></div>
                          </div>
                          <span className={`text-sm font-bold ${chipData.longRatio > 50 ? 'text-red-400' : 'text-green-400'}`}>
                              {chipData.longRatio > 50 ? '多方強勢' : '空方主導'}
                          </span>
                      </div>
                  </div>
               </div>
            </div>

            {/* Description */}
            <div className="bg-gray-800/30 p-5 rounded-lg border border-gray-700 text-sm">
                <h4 className="font-bold text-gray-200 mb-2">權重調整說明</h4>
                <p className="text-gray-400 leading-relaxed text-xs">
                    本類股指數採市值加權法計算，每 5 日隨大盤權值股進行權重再平衡。籌碼分佈數據依據該類股內所有個股之即時成交明細彙整計算。
                </p>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default SectorDetailModal;