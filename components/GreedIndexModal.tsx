import { X, Gauge, History, Info } from 'lucide-react';
import React from 'react';
import { PricePoint } from '../types';
import MarketChart from './MarketChart';

interface GreedIndexModalProps {
  currentValue: number;
  prevValue: number;
  history: PricePoint[];
  onClose: () => void;
}

const GreedIndexModal: React.FC<GreedIndexModalProps> = ({ currentValue, prevValue, history, onClose }) => {
  const change = currentValue - prevValue;
  
  const getStatus = (val: number) => {
    if (val <= 25) return { label: 'Extreme Fear (極度恐懼)', color: 'text-orange-600' };
    if (val <= 44) return { label: 'Fear (恐懼)', color: 'text-orange-400' };
    if (val <= 55) return { label: 'Neutral (中立)', color: 'text-gray-400' };
    if (val <= 74) return { label: 'Greed (貪婪)', color: 'text-green-400' };
    return { label: 'Extreme Greed (極度貪婪)', color: 'text-green-600' };
  };

  const status = getStatus(currentValue);

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gray-900 border border-gray-700 rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-gray-800 flex justify-between items-center bg-gray-950 sticky top-0 z-10">
          <div className="flex items-center gap-3">
             <div className="p-2 rounded-lg bg-purple-900/30 text-purple-400 border border-purple-800">
                <Gauge size={24} />
             </div>
             <div>
                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                  恐懼與貪婪指數 <span className="text-gray-500 text-lg font-mono font-normal">F&G Index</span>
                </h2>
                <div className="text-xs text-gray-400 mt-0.5">衡量市場情緒的綜合指標</div>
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
             {/* Current Status Banner */}
             <div className="bg-gray-800/50 p-6 rounded-lg border border-gray-700 flex items-center justify-between relative overflow-hidden">
                <div className="absolute top-0 bottom-0 left-0 w-1 bg-gradient-to-b from-orange-500 to-green-500"></div>
                <div>
                    <div className="text-sm text-gray-400 mb-1">當前指數 (Current)</div>
                    <div className={`text-5xl font-black ${status.color} tracking-tighter`}>
                        {Math.round(currentValue)}
                    </div>
                </div>
                <div className="text-right">
                    <div className={`text-xl font-bold ${status.color} uppercase mb-1`}>{status.label}</div>
                    <div className={`text-sm font-mono ${change >= 0 ? 'text-gray-300' : 'text-gray-500'}`}>
                        昨日變動: {change > 0 ? '+' : ''}{Math.round(change)}
                    </div>
                </div>
             </div>

             <MarketChart 
                intradayData={[]} // No intraday for this metric usually
                dailyData={history}
                currentValue={currentValue}
                prevCloseValue={prevValue}
                title="指數歷史走勢 (History)"
                color="#a855f7" // Purple
                hideGraph={false}
             />
             
             <div className="p-4 bg-gray-800/30 border border-gray-700 rounded-lg text-sm text-gray-400">
                <h4 className="font-bold text-gray-300 mb-2 flex items-center gap-2">
                    <Info size={14}/> 影響因素說明
                </h4>
                <p className="leading-relaxed mb-2">
                    本指數綜合考量加權指數動能、類股輪動強度、AACO 國際指數表現、市場成交量能及隨機市場事件。
                </p>
                <p className="leading-relaxed">
                    <span className="text-green-400 font-bold">極度貪婪 (&gt;75):</span> 市場過熱，追價意願高，但需留意泡沫風險。個股波動率放大。<br/>
                    <span className="text-orange-400 font-bold">極度恐懼 (&lt;25):</span> 市場恐慌，非理性拋售出現，成交量可能因恐慌性殺盤而放大。
                </p>
             </div>
          </div>

          {/* Side Panel: Zones Definition */}
          <div className="space-y-4">
            <h3 className="text-gray-100 font-bold mb-2 flex items-center gap-2">
                <History size={16} className="text-gray-400"/>
                情緒區間定義
            </h3>
            
            <div className="space-y-2">
                <div className="p-3 bg-green-900/20 border border-green-800/50 rounded-lg">
                    <div className="flex justify-between items-center mb-1">
                        <span className="text-green-400 font-bold">75 - 100</span>
                        <span className="text-xs text-green-300 bg-green-900/50 px-2 py-0.5 rounded">極度貪婪</span>
                    </div>
                    <div className="text-xs text-gray-400">市場過熱，資金湧入高風險資產，投機氣氛濃厚。</div>
                </div>

                <div className="p-3 bg-green-900/10 border border-green-800/30 rounded-lg opacity-80">
                    <div className="flex justify-between items-center mb-1">
                        <span className="text-green-500 font-bold">56 - 74</span>
                        <span className="text-xs text-green-400 bg-green-900/30 px-2 py-0.5 rounded">貪婪</span>
                    </div>
                    <div className="text-xs text-gray-400">投資人信心偏向樂觀，買盤穩定進駐。</div>
                </div>

                <div className="p-3 bg-gray-800 border border-gray-700 rounded-lg">
                    <div className="flex justify-between items-center mb-1">
                        <span className="text-gray-300 font-bold">45 - 55</span>
                        <span className="text-xs text-gray-400 bg-gray-700 px-2 py-0.5 rounded">中立</span>
                    </div>
                    <div className="text-xs text-gray-500">市場情緒穩定，多空勢力均衡，觀望氣氛為主。</div>
                </div>

                <div className="p-3 bg-orange-900/10 border border-orange-800/30 rounded-lg opacity-80">
                    <div className="flex justify-between items-center mb-1">
                        <span className="text-orange-400 font-bold">26 - 44</span>
                        <span className="text-xs text-orange-400 bg-orange-900/30 px-2 py-0.5 rounded">恐懼</span>
                    </div>
                    <div className="text-xs text-gray-400">市場信心不足，資金趨於保守，避險需求增加。</div>
                </div>

                <div className="p-3 bg-orange-900/20 border border-orange-800/50 rounded-lg">
                    <div className="flex justify-between items-center mb-1">
                        <span className="text-orange-500 font-bold">0 - 25</span>
                        <span className="text-xs text-orange-500 bg-orange-900/50 px-2 py-0.5 rounded">極度恐懼</span>
                    </div>
                    <div className="text-xs text-gray-400">市場極度悲觀，常伴隨恐慌性拋售，但也可能是反彈契機。</div>
                </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GreedIndexModal;