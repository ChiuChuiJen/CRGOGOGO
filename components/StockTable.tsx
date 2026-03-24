
import { ArrowDown, ArrowUp, Star, AlertTriangle, Lock, Globe, Gauge, Layers, TrendingUp, Clock, AlertOctagon, ShieldAlert, ShieldCheck, Split, Mic, ThermometerSnowflake, Snail } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { InternationalIndex, SectorIndex, Stock } from '../types';

interface StockTableProps {
  stocks: Stock[];
  onSelectStock?: (stock: Stock) => void;
  rebalanceInfo: {
    count: number;
    total: number;
    nextDay: number;
  };
  // Data for the "Indices" tab
  indicesData: {
    weighted: { price: number; change: number; changePercent: number };
    futures: { price: number; change: number; changePercent: number };
    aaco: { price: number; change: number; changePercent: number };
    greed: { value: number; change: number; prev: number };
    sectors: SectorIndex[];
  };
  // Data for the "International" tab
  internationalIndices: InternationalIndex[];
  onSelectIndexItem: (type: 'weighted' | 'futures' | 'aaco' | 'greed' | 'sector' | 'international', data?: any) => void;
  onOpenSplitModal: () => void; // New Prop
}

const StockTable: React.FC<StockTableProps> = ({ 
  stocks, 
  onSelectStock, 
  rebalanceInfo,
  indicesData,
  internationalIndices,
  onSelectIndexItem,
  onOpenSplitModal
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('all'); // 'all', 'indices', 'international', 'constituent', ...
  const [sortConfig, setSortConfig] = useState<{ key: keyof Stock; direction: 'asc' | 'desc' } | null>({ key: 'accumulatedVolume', direction: 'desc' });

  // Statistics Calculation
  const stats = useMemo(() => {
      let limitUp = 0;
      let limitDown = 0;
      let attention = 0;
      let disposition = 0;

      // Only count Main market stocks for stats to avoid skewing
      stocks.filter(s => s.marketType !== 'Idol').forEach(stock => {
          if (stock.changePercent >= 0.095) limitUp++;
          else if (stock.changePercent <= -0.095) limitDown++;
          if (Math.abs(stock.changePercent) > 0.07) attention++;
          if (stock.dispositionDaysLeft > 0) disposition++;
      });
      return { limitUp, limitDown, attention, disposition };
  }, [stocks]);

  // Extract unique categories (Excluding IDOL)
  const categories = useMemo(() => {
    const cats = new Set(stocks.filter(s => s.marketType !== 'Idol').map(s => s.category));
    return Array.from(cats).sort();
  }, [stocks]);

  // Create Pseudo-Stock objects for Indices Display
  const indicesList = useMemo(() => {
      if (activeCategory !== 'indices') return [];

      const list: any[] = [];

      // 1. Weighted Index
      list.push({
          id: 'TWSE',
          name: '加權指數',
          category: '市場指數',
          price: indicesData.weighted.price,
          change: indicesData.weighted.change,
          changePercent: indicesData.weighted.changePercent,
          dayVolume: 0,
          accumulatedVolume: 0,
          type: 'weighted'
      });

      // 2. CR Futures
      list.push({
          id: 'CRF',
          name: 'CR期貨指數',
          category: '期貨',
          price: indicesData.futures.price,
          change: indicesData.futures.change,
          changePercent: indicesData.futures.changePercent,
          dayVolume: 0, 
          accumulatedVolume: 0,
          type: 'futures'
      });

      // 3. AACO
      list.push({
          id: 'AACO',
          name: 'AACO指數',
          category: '國際指數',
          price: indicesData.aaco.price,
          change: indicesData.aaco.change,
          changePercent: indicesData.aaco.changePercent,
          dayVolume: 0,
          accumulatedVolume: 0,
          type: 'aaco'
      });

      // 4. Greed Index
      list.push({
          id: 'F&G',
          name: '貪婪指數',
          category: '情緒指標',
          price: indicesData.greed.value,
          change: indicesData.greed.change,
          changePercent: indicesData.greed.prev !== 0 ? indicesData.greed.change / indicesData.greed.prev : 0,
          dayVolume: 0,
          accumulatedVolume: 0,
          type: 'greed'
      });

      // 5. Sectors
      indicesData.sectors.forEach(sec => {
          list.push({
              id: sec.id,
              name: sec.name,
              category: '類股指數',
              price: sec.price,
              change: sec.change,
              changePercent: sec.changePercent,
              dayVolume: sec.volume,
              accumulatedVolume: 0,
              type: 'sector',
              rawSector: sec
          });
      });

      return list;
  }, [activeCategory, indicesData]);

  // Create Pseudo-Stock objects for International Display
  const internationalList = useMemo(() => {
      if (activeCategory !== 'international') return [];
      
      return internationalIndices.map(idx => ({
          id: idx.id,
          name: idx.name,
          category: '國際市場',
          price: idx.price,
          change: idx.change,
          changePercent: idx.changePercent,
          dayVolume: idx.volume, 
          accumulatedVolume: 0,
          type: 'international',
          rawIndex: idx,
          isOpen: idx.isOpen,
          status: idx.status,
          statusDaysLeft: idx.statusDaysLeft,
          isStabilizing: idx.isStabilizing // Pass stabilizing status
      }));
  }, [activeCategory, internationalIndices]);

  const sortedStocks = useMemo(() => {
    if (activeCategory === 'indices') {
        return indicesList;
    }
    if (activeCategory === 'international') {
        return internationalList;
    }
    
    let sortableStocks: any[] = [];
    
    // Filtering
    if (activeCategory === 'idol') {
        sortableStocks = stocks.filter(s => s.marketType === 'Idol');
    } else {
        // Main Market Filtering
        sortableStocks = stocks.filter(s => s.marketType === 'Main' || s.marketType === undefined);
        
        if (activeCategory === 'constituent') {
          sortableStocks = sortableStocks.filter(s => s.isConstituent);
        } else if (activeCategory === 'limitUp') {
          sortableStocks = sortableStocks.filter(s => s.changePercent >= 0.095);
        } else if (activeCategory === 'limitDown') {
          sortableStocks = sortableStocks.filter(s => s.changePercent <= -0.095);
        } else if (activeCategory === 'attention') {
          sortableStocks = sortableStocks.filter(s => Math.abs(s.changePercent) > 0.07);
        } else if (activeCategory === 'disposition') {
          sortableStocks = sortableStocks.filter(s => s.dispositionDaysLeft > 0);
        } else if (activeCategory !== 'all') {
          sortableStocks = sortableStocks.filter(s => s.category === activeCategory);
        }
    }
    
    // Sorting
    if (sortConfig !== null) {
      sortableStocks.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableStocks;
  }, [stocks, sortConfig, activeCategory, indicesList, internationalList]);

  const requestSort = (key: keyof Stock) => {
    if (activeCategory === 'indices' || activeCategory === 'international') return;
    let direction: 'asc' | 'desc' = 'desc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'desc') {
      direction = 'asc';
    }
    setSortConfig({ key, direction });
  };

  const getSortIcon = (key: keyof Stock) => {
    if (activeCategory === 'indices' || activeCategory === 'international') return null;
    if (!sortConfig || sortConfig.key !== key) return null;
    return sortConfig.direction === 'asc' ? <ArrowUp size={14} className="inline ml-1" /> : <ArrowDown size={14} className="inline ml-1" />;
  };

  const handleRowClick = (item: any) => {
      if (activeCategory === 'indices') {
          if (item.type === 'sector') {
              onSelectIndexItem('sector', item.rawSector);
          } else {
              onSelectIndexItem(item.type);
          }
      } else if (activeCategory === 'international') {
          onSelectIndexItem('international', item.rawIndex);
      } else {
          onSelectStock && onSelectStock(item);
      }
  };

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-lg flex flex-col h-full overflow-hidden shadow-xl">
      
      {/* Stats Bar */}
      <div className="bg-blue-900/10 border-b border-blue-900/30 px-4 py-2 flex items-center gap-4 text-sm font-mono overflow-x-auto shrink-0 scrollbar-hide">
         <button 
             onClick={() => setActiveCategory('limitUp')}
             className={`flex items-center gap-2 whitespace-nowrap transition-all rounded p-1 cursor-pointer ${activeCategory === 'limitUp' ? 'bg-red-500/20 ring-1 ring-red-500' : 'hover:bg-white/5'}`}
         >
            <span className="font-bold text-red-400">漲停 (+10%)</span>
            <span className="bg-red-500/20 px-2 rounded text-red-300 border border-red-500/30 min-w-[30px] text-center">{stats.limitUp}</span>
         </button>
         <button 
             onClick={() => setActiveCategory('limitDown')}
             className={`flex items-center gap-2 whitespace-nowrap transition-all rounded p-1 cursor-pointer ${activeCategory === 'limitDown' ? 'bg-green-500/20 ring-1 ring-green-500' : 'hover:bg-white/5'}`}
         >
            <span className="font-bold text-green-400">跌停 (-10%)</span>
            <span className="bg-green-500/20 px-2 rounded text-green-300 border border-green-500/30 min-w-[30px] text-center">{stats.limitDown}</span>
         </button>
         <button 
             onClick={() => setActiveCategory('attention')}
             className={`flex items-center gap-2 whitespace-nowrap transition-all rounded p-1 cursor-pointer ${activeCategory === 'attention' ? 'bg-yellow-500/20 ring-1 ring-yellow-500' : 'hover:bg-white/5'}`}
         >
            <span className="font-bold text-yellow-500">注意 (&gt;7%)</span>
            <span className="bg-yellow-500/20 px-2 rounded text-yellow-300 border border-yellow-500/30 min-w-[30px] text-center">{stats.attention}</span>
         </button>
         <button 
             onClick={() => setActiveCategory('disposition')}
             className={`flex items-center gap-2 whitespace-nowrap transition-all rounded p-1 cursor-pointer ${activeCategory === 'disposition' ? 'bg-gray-700 ring-1 ring-gray-500' : 'hover:bg-white/5'}`}
         >
            <span className="font-bold text-gray-400">處置 (限制交易)</span>
            <span className="bg-gray-700 px-2 rounded text-gray-300 border border-gray-600 min-w-[30px] text-center">{stats.disposition}</span>
         </button>

         {/* Full Market Split Button */}
         <button 
             onClick={onOpenSplitModal}
             className="flex items-center gap-2 whitespace-nowrap transition-all rounded p-1 cursor-pointer hover:bg-white/5 group ml-auto border-l border-blue-900/50 pl-4"
         >
            <Split size={14} className="text-blue-400 group-hover:text-blue-300" />
            <span className="font-bold text-blue-400 group-hover:text-blue-300">市場拆分明細</span>
         </button>
      </div>

      {/* Header and Filter */}
      <div className="p-4 border-b border-gray-800 bg-gray-950 flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-4">
             <h3 className="text-gray-100 font-bold text-lg flex items-center gap-2 whitespace-nowrap">
                市場報價
             </h3>

             {/* Moved Tabs Container */}
             <div className="flex items-center gap-1 bg-gray-900 p-1 rounded-lg border border-gray-800 overflow-x-auto scrollbar-hide">
                <button 
                    onClick={() => setActiveCategory('constituent')}
                    className={`whitespace-nowrap px-3 py-1 text-xs rounded-md transition-all ${activeCategory === 'constituent' ? 'bg-yellow-600 text-white shadow' : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800'}`}
                >
                    權值股 (Top 25)
                </button>

                <button 
                    onClick={() => setActiveCategory('idol')}
                    className={`whitespace-nowrap px-3 py-1 text-xs rounded-md transition-all ${activeCategory === 'idol' ? 'bg-pink-600 text-white shadow' : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800'}`}
                >
                    IDOL 市場
                </button>
                
                <div className="w-px h-3 bg-gray-700 mx-1 shrink-0"></div>

                <button 
                    onClick={() => setActiveCategory('indices')}
                    className={`whitespace-nowrap px-3 py-1 text-xs rounded-md transition-all ${activeCategory === 'indices' ? 'bg-purple-600 text-white shadow' : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800'}`}
                >
                    指數類
                </button>

                <button 
                    onClick={() => setActiveCategory('international')}
                    className={`whitespace-nowrap px-3 py-1 text-xs rounded-md transition-all ${activeCategory === 'international' ? 'bg-indigo-600 text-white shadow' : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800'}`}
                >
                    國際市場
                </button>
             </div>
             
             {/* Rebalance Info */}
             <div className="ml-auto text-xs font-mono text-gray-400 flex items-center gap-4 bg-gray-900 border border-gray-800 px-3 py-1 rounded-full whitespace-nowrap">
                <div>
                   <span className="text-gray-500">權值股:</span> <span className="text-white font-bold">{rebalanceInfo.count}</span> / {rebalanceInfo.total}
                </div>
                <div className="w-px h-3 bg-gray-700"></div>
                <div>
                   <span className="text-gray-500">下次調整:</span> <span className="text-yellow-500 font-bold">Day {rebalanceInfo.nextDay}</span> (收盤)
                </div>
             </div>
        </div>
        
        {/* Category Filters - Horizontal Scroll */}
        <div className="flex gap-2 overflow-x-auto pb-2 items-center">
            <button 
                onClick={() => setActiveCategory('all')}
                className={`whitespace-nowrap px-3 py-1 text-xs rounded-full transition-all border ${activeCategory === 'all' ? 'bg-blue-600 text-white border-blue-500 shadow-md shadow-blue-900/20' : 'bg-gray-900 text-gray-400 border-gray-800 hover:bg-gray-800 hover:text-gray-200'}`}
            >
                全部
            </button>
            
            <div className="w-px h-4 bg-gray-800 mx-1 shrink-0"></div>

            {categories.map(cat => (
                <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`whitespace-nowrap px-3 py-1 text-xs rounded-full transition-all border ${activeCategory === cat ? 'bg-gray-700 text-white border-gray-600' : 'bg-gray-900 text-gray-400 border-gray-800 hover:bg-gray-800 hover:text-gray-200'}`}
                >
                    {cat}
                </button>
            ))}
        </div>
      </div>
      
      <div className="overflow-auto flex-1">
        <table className="w-full text-left border-collapse">
          <thead className="bg-gray-950 sticky top-0 z-10 text-xs uppercase text-gray-500 shadow-sm">
            <tr>
              <th className="p-3 font-semibold w-10 bg-gray-950"></th>
              <th className="p-3 font-semibold cursor-pointer hover:text-gray-300 bg-gray-950" onClick={() => requestSort('id')}>代號 {getSortIcon('id')}</th>
              <th className="p-3 font-semibold cursor-pointer hover:text-gray-300 bg-gray-950" onClick={() => requestSort('name')}>名稱 {getSortIcon('name')}</th>
              <th className="p-3 font-semibold text-right cursor-pointer hover:text-gray-300 bg-gray-950" onClick={() => requestSort('price')}>
                  {activeCategory === 'indices' || activeCategory === 'international' || activeCategory === 'idol' ? '指數/數值' : '成交價'} {getSortIcon('price')}
              </th>
              <th className="p-3 font-semibold text-right cursor-pointer hover:text-gray-300 bg-gray-950" onClick={() => requestSort('changePercent')}>漲跌幅 {getSortIcon('changePercent')}</th>
              <th className="p-3 font-semibold text-right cursor-pointer hover:text-gray-300 bg-gray-950" onClick={() => requestSort('dayVolume')}>
                  {activeCategory === 'idol' ? '當日量' : (activeCategory === 'indices' || activeCategory === 'international' ? '狀態/其他' : '當日量')} {getSortIcon('dayVolume')}
              </th>
              <th className="p-3 font-semibold text-right cursor-pointer hover:text-gray-300 bg-gray-950" onClick={() => requestSort('accumulatedVolume')}>
                  {activeCategory === 'idol' ? '累積量(5日)' : (activeCategory === 'indices' || activeCategory === 'international' ? '' : '累積量(5日)')} {getSortIcon('accumulatedVolume')}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800 text-sm">
            {sortedStocks.map((item) => {
              // Taiwan Style: Red Up, Green Down
              const isUp = item.change >= 0;
              const colorClass = isUp ? 'text-red-500' : 'text-green-500';
              const isAttention = !item.category.includes('指數') && !item.category.includes('期貨') && !item.category.includes('情緒') && !item.category.includes('市場') && Math.abs(item.changePercent) > 0.07;
              const isDisposition = item.dispositionDaysLeft > 0;
              
              // Icon logic for indices/international
              let IconComponent = null;
              let iconColor = "";
              if (item.type === 'weighted') { IconComponent = TrendingUp; iconColor = "text-blue-400"; }
              else if (item.type === 'futures') { IconComponent = TrendingUp; iconColor = "text-yellow-500"; }
              else if (item.type === 'aaco') { IconComponent = Globe; iconColor = "text-indigo-400"; }
              else if (item.type === 'greed') { IconComponent = Gauge; iconColor = "text-purple-400"; }
              else if (item.type === 'sector') { IconComponent = Layers; iconColor = "text-teal-400"; }
              else if (item.type === 'international') { IconComponent = Globe; iconColor = "text-gray-400"; }
              else if (item.marketType === 'Idol') { IconComponent = Mic; iconColor = "text-pink-400"; }

              // Greed Index specific formatting
              let priceDisplay = item.price.toFixed(2);
              let changeDisplay = `${item.change > 0 ? '+' : ''}${(item.changePercent * 100).toFixed(2)}%`;
              
              if (item.type === 'greed') {
                  priceDisplay = Math.round(item.price).toString();
                  changeDisplay = `${item.change > 0 ? '+' : ''}${Math.round(item.change)} (變動)`;
              }

              // International Mechanism Status
              const isFuwei = item.status === 'Fuwei';
              const isYahu = item.status === 'Yahu';
              const isStabilizing = item.isStabilizing;

              // Display Logic for IDOL
              const isIdol = item.marketType === 'Idol';
              let displayCategory = item.category;
              if (isIdol) displayCategory = `${item.agency} | ${item.idolType}`;

              // IDOL Status Flags
              const isCoolingOff = isIdol && item.circuitBreakerEndTime;
              const isSlowMovement = isIdol && (item.slowMovementDaysLeft > 0);

              return (
                <tr 
                  key={item.id} 
                  onClick={() => handleRowClick(item)}
                  className={`hover:bg-gray-800 transition-colors cursor-pointer ${item.isConstituent ? 'bg-gray-900/50' : ''} ${activeCategory === 'indices' || activeCategory === 'international' || activeCategory === 'idol' ? 'bg-gray-900/30' : ''}`}
                >
                  <td className="p-3 text-center relative">
                    {IconComponent ? (
                        <IconComponent size={14} className={iconColor} />
                    ) : (
                        <>
                            {item.isConstituent && <Star size={12} className="text-yellow-500 fill-yellow-500 absolute top-2 left-2" />}
                            {isDisposition && <Lock size={12} className="text-gray-400 absolute bottom-2 left-2" title="處置中" />}
                            {!isDisposition && isAttention && <AlertTriangle size={12} className="text-yellow-500 absolute bottom-2 left-2" title="注意股" />}
                        </>
                    )}
                  </td>
                  <td className="p-3 text-gray-400 font-mono">
                      {item.id}
                      {/* Main Market Tags */}
                      {isDisposition && <span className="ml-1 text-[10px] text-gray-500 bg-gray-800 px-1 rounded">處置</span>}
                      {/* International Tags */}
                      {isFuwei && <span className="ml-1 text-[10px] text-yellow-900 bg-yellow-500/20 border border-yellow-500/50 px-1 rounded">弗偉</span>}
                      {isYahu && <span className="ml-1 text-[10px] text-red-900 bg-red-500/20 border border-red-500/50 px-1 rounded">牙壺({item.statusDaysLeft})</span>}
                      {isStabilizing && <span className="ml-1 text-[10px] text-blue-200 bg-blue-600 px-1 rounded animate-pulse">保障機制</span>}
                      
                      {/* IDOL Tags */}
                      {isIdol && (
                          <>
                            {isCoolingOff && (
                                <span className="ml-1 flex items-center gap-1 text-[10px] text-cyan-200 bg-cyan-900/50 px-1.5 rounded border border-cyan-700 animate-pulse" title="熔斷冷靜期 (2H)">
                                    <ThermometerSnowflake size={10}/> 冷靜中
                                </span>
                            )}
                            {isSlowMovement && (
                                <span className="ml-1 flex items-center gap-1 text-[10px] text-orange-300 bg-orange-900/30 px-1.5 rounded border border-orange-700" title={`緩漲跌機制 (剩餘 ${item.slowMovementDaysLeft} 天)`}>
                                    <Snail size={10}/> 緩漲跌
                                </span>
                            )}
                          </>
                      )}
                  </td>
                  <td className="p-3 text-gray-200 font-medium">
                    <div>{item.name}</div>
                    <div className="text-xs text-gray-500">{displayCategory}</div>
                  </td>
                  <td className={`p-3 text-right font-bold ${item.type === 'greed' ? 'text-gray-200' : colorClass}`}>
                    {priceDisplay}
                  </td>
                  <td className={`p-3 text-right font-medium ${colorClass}`}>
                    {changeDisplay}
                  </td>
                  <td className="p-3 text-right text-gray-300 font-mono">
                    {activeCategory === 'international' ? (
                         <div className="flex flex-col items-end gap-1">
                             <div className="flex items-center gap-1">
                                {isStabilizing && <ShieldCheck size={10} className="text-blue-400" title="國家保障機制啟動 (強制護盤)" />}
                                {isFuwei && <AlertTriangle size={10} className="text-yellow-500" title="交易量 -35%" />}
                                {isYahu && <ShieldAlert size={10} className="text-red-500" title="交易量 -50%" />}
                                <span className={`px-2 py-0.5 rounded text-xs border ${item.isOpen ? 'border-green-800 text-green-500 bg-green-900/20' : 'border-gray-700 text-gray-500 bg-gray-800'}`}>
                                    {item.isOpen ? '開盤中' : '已收盤'}
                                </span>
                             </div>
                             {item.dayVolume > 0 && <span className="text-[10px] text-gray-500">Vol: {item.dayVolume.toLocaleString()}</span>}
                         </div>
                    ) : (
                        item.dayVolume > 0 ? item.dayVolume.toLocaleString() : '-'
                    )}
                  </td>
                  <td className="p-3 text-right text-gray-400 font-mono text-xs">
                    {item.accumulatedVolume > 0 ? item.accumulatedVolume.toLocaleString() : ''}
                  </td>
                </tr>
              );
            })}
            {sortedStocks.length === 0 && (
                <tr>
                    <td colSpan={7} className="p-8 text-center text-gray-500 italic">
                        無符合條件之項目
                    </td>
                </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default StockTable;
