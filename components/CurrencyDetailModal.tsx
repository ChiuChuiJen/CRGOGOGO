import { X, DollarSign, BarChart3, TrendingUp, Briefcase } from 'lucide-react';
import React, { useMemo } from 'react';
import { PricePoint } from '../types';
import MarketChart from './MarketChart';

interface CurrencyDetailModalProps {
  rate: number;
  prevRate: number; // Previous Day Close
  history: { intraday: PricePoint[]; daily: PricePoint[] };
  onClose: () => void;
}

const CurrencyDetailModal: React.FC<CurrencyDetailModalProps> = ({ rate, prevRate, history, onClose }) => {
  const change = rate - prevRate;
  const changePercent = (change / prevRate) * 100;
  const isUp = change >= 0;
  const colorClass = isUp ? 'text-red-500' : 'text-green-500';

  // Simulate Order Book (Bid/Ask)
  const orderBook = useMemo(() => {
    const spread = 0.02;
    const asks = [];
    const bids = [];
    
    // Generate 5 levels
    for (let i = 1; i <= 5; i++) {
        const askPrice = rate + (i * spread) + (Math.random() * 0.01);
        const bidPrice = rate - (i * spread) - (Math.random() * 0.01);
        
        // Random volumes based on "Foreign Interest" simulation
        const baseVol = 500;
        const askVol = Math.floor(baseVol + Math.random() * 1000);
        const bidVol = Math.floor(baseVol + Math.random() * 1000);
        
        asks.unshift({ price: askPrice, vol: askVol }); // Highest ask at top? No, lowest ask at bottom of ask list
        bids.push({ price: bidPrice, vol: bidVol });
    }
    // Reorder asks so lowest is at bottom (closest to spread)
    asks.sort((a, b) => b.price - a.price);
    
    return { asks, bids };
  }, [rate]);

  // Simulate Trading Info
  const tradingInfo = useMemo(() => {
      // Heat: 0-100
      const heat = 40 + Math.random() * 40; 
      // Foreign Participation
      const foreignPart = 60 + Math.random() * 20; 
      return { heat, foreignPart };
  }, []);

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gray-900 border border-gray-700 rounded-xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-y-auto flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-gray-800 flex justify-between items-center bg-gray-950 sticky top-0 z-10">
          <div className="flex items-center gap-3">
             <div className="p-2 rounded-lg bg-cyan-900/30 text-cyan-400 border border-cyan-800">
                <DollarSign size={24} />
             </div>
             <div>
                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                  CR 通用貨幣匯率 <span className="text-gray-500 text-lg font-mono font-normal">USD/CR</span>
                </h2>
                <div className="text-xs text-gray-400 mt-0.5">模擬外匯市場即時報價</div>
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
             <div className="flex items-end gap-4 mb-2">
                 <span className={`text-4xl font-bold font-mono ${colorClass}`}>{rate.toFixed(2)}</span>
                 <span className={`text-lg font-medium mb-1 ${colorClass}`}>
                    {change > 0 ? '▲' : '▼'} {Math.abs(change).toFixed(2)} ({Math.abs(changePercent).toFixed(2)}%)
                 </span>
             </div>

             <MarketChart 
                intradayData={history.intraday}
                dailyData={history.daily}
                currentValue={rate}
                prevCloseValue={prevRate}
                title="USD/CR 匯率走勢"
                color={isUp ? "#ef4444" : "#22c55e"}
             />
             
             {/* Trading Info Cards */}
             <div className="grid grid-cols-2 gap-4">
                 <div className="bg-gray-800/30 p-4 rounded-lg border border-gray-700">
                     <div className="flex items-center gap-2 mb-2 text-gray-300 font-bold text-sm">
                         <BarChart3 size={16} className="text-cyan-400"/> 交易熱度
                     </div>
                     <div className="w-full bg-gray-700 h-2 rounded-full overflow-hidden mb-1">
                         <div style={{width: `${tradingInfo.heat}%`}} className="h-full bg-cyan-500 shadow-[0_0_10px_cyan]"></div>
                     </div>
                     <div className="text-right text-xs text-cyan-300 font-mono">{tradingInfo.heat.toFixed(1)}/100</div>
                 </div>
                 <div className="bg-gray-800/30 p-4 rounded-lg border border-gray-700">
                     <div className="flex items-center gap-2 mb-2 text-gray-300 font-bold text-sm">
                         <Briefcase size={16} className="text-purple-400"/> 外資參與度
                     </div>
                     <div className="w-full bg-gray-700 h-2 rounded-full overflow-hidden mb-1">
                         <div style={{width: `${tradingInfo.foreignPart}%`}} className="h-full bg-purple-500"></div>
                     </div>
                     <div className="text-right text-xs text-purple-300 font-mono">{tradingInfo.foreignPart.toFixed(1)}%</div>
                 </div>
             </div>
          </div>

          {/* Side Panel: Order Book */}
          <div className="space-y-6">
            <div className="bg-gray-800/30 p-5 rounded-lg border border-gray-700 h-full">
               <h3 className="text-gray-100 font-bold mb-4 flex items-center gap-2">
                 <TrendingUp size={16} className="text-yellow-400"/>
                 最佳五檔 (Order Book)
               </h3>
               
               <div className="font-mono text-sm">
                   {/* Headers */}
                   <div className="grid grid-cols-3 text-xs text-gray-500 mb-2 pb-2 border-b border-gray-700">
                       <div className="text-center">賣量</div>
                       <div className="text-center">價格</div>
                       <div className="text-center">買量</div>
                   </div>

                   {/* Asks (Sells) - Red */}
                   <div className="space-y-1 mb-2">
                       {orderBook.asks.map((ask, idx) => (
                           <div key={`ask-${idx}`} className="grid grid-cols-3 hover:bg-gray-800/50 rounded py-0.5">
                               <div className="text-center text-green-300">{ask.vol}</div>
                               <div className="text-center text-green-500 font-bold">{ask.price.toFixed(2)}</div>
                               <div className="text-center text-gray-700">-</div>
                           </div>
                       ))}
                   </div>

                   {/* Current Price Separator */}
                   <div className="py-2 bg-gray-700/30 text-center font-bold text-white border-y border-gray-600 my-2">
                       {rate.toFixed(2)}
                   </div>

                   {/* Bids (Buys) - Red (Taiwan style: Buy/Up is Red) */} 
                   {/* Correction: In Order Book, usually Ask is Sell (Green/Red depending on region). 
                       Taiwan: Up=Red. 
                       Usually Sell Orders are above current price. 
                       Buy Orders are below. 
                       Let's stick to Taiwan colors: 
                       Ask (Sell) = Green (Pressure to go down? Or just Sell side). 
                       Bid (Buy) = Red (Support).
                   */}
                   <div className="space-y-1">
                       {orderBook.bids.map((bid, idx) => (
                           <div key={`bid-${idx}`} className="grid grid-cols-3 hover:bg-gray-800/50 rounded py-0.5">
                               <div className="text-center text-gray-700">-</div>
                               <div className="text-center text-red-500 font-bold">{bid.price.toFixed(2)}</div>
                               <div className="text-center text-red-300">{bid.vol}</div>
                           </div>
                       ))}
                   </div>
               </div>
               
               <div className="mt-6 text-xs text-gray-500 leading-relaxed border-t border-gray-700 pt-4">
                   <p>
                       <span className="text-cyan-400 font-bold">說明:</span> 匯率受外資進出、法人避險及投機大戶交易影響。
                       若 CR 匯率數值上升 (e.g. 23.3 -&gt; 23.5) 代表 CR 貶值 (USD 升值)；反之代表 CR 升值。
                   </p>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CurrencyDetailModal;