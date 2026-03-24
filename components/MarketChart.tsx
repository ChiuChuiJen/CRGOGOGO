import { Activity, Calendar } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { Area, AreaChart, CartesianGrid, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { PricePoint } from '../types';

interface MarketChartProps {
  intradayData: PricePoint[];
  dailyData: PricePoint[];
  currentValue: number;
  prevCloseValue: number; // To calculate change
  title?: string;
  color?: string;
  // Comparison Data (e.g., Futures)
  secondaryIntradayData?: PricePoint[];
  secondaryDailyData?: PricePoint[];
  secondaryName?: string;
  hideGraph?: boolean;
}

const MarketChart: React.FC<MarketChartProps> = ({ 
  intradayData, 
  dailyData, 
  currentValue, 
  prevCloseValue,
  title = "加權指數走勢 (Weighted Index)",
  color,
  secondaryIntradayData,
  secondaryDailyData,
  secondaryName,
  hideGraph = false
}) => {
  const [viewMode, setViewMode] = useState<'intraday' | 'daily'>('intraday');

  const change = currentValue - prevCloseValue;
  const changePercent = (change / prevCloseValue) * 100;
  
  // Taiwan/CR style: Red is UP, Green is DOWN.
  const isUp = change >= 0;
  const themeColor = isUp ? "#ef4444" : "#22c55e"; 
  const displayColor = color || themeColor;

  // Merge Data logic
  const chartData = useMemo(() => {
    if (hideGraph) return [];

    const primary = viewMode === 'intraday' ? intradayData : dailyData;
    const secondary = viewMode === 'intraday' ? secondaryIntradayData : secondaryDailyData;

    if (!secondary || secondary.length === 0) return primary;

    // Map to merge by label (assuming unique labels for time/day)
    // Using a Map ensures we handle disparate lengths correctly (e.g., Night session futures continue while spot stops)
    const mergedMap = new Map<string, { label: string, value: number | null, secondaryValue: number | null }>();

    // 1. Add Primary Data
    primary.forEach(p => {
        mergedMap.set(p.label, { label: p.label, value: p.value, secondaryValue: null });
    });

    // 2. Merge Secondary Data
    secondary.forEach(s => {
        if (mergedMap.has(s.label)) {
            const item = mergedMap.get(s.label)!;
            item.secondaryValue = s.value;
        } else {
            // New entry (e.g. late night futures)
            mergedMap.set(s.label, { label: s.label, value: null, secondaryValue: s.value });
        }
    });

    return Array.from(mergedMap.values());
  }, [intradayData, dailyData, secondaryIntradayData, secondaryDailyData, viewMode, hideGraph]);

  return (
    <div className={`w-full ${hideGraph ? 'h-auto pb-4' : 'h-72'} bg-gray-900 rounded-lg p-4 border border-gray-800 shadow-inner flex flex-col transition-all`}>
      <div className="mb-3 flex justify-between items-start shrink-0">
        <div>
           <h3 className="text-gray-400 text-sm font-medium">{title}</h3>
           <div className="flex items-baseline gap-3 mt-1">
             <span className={`text-2xl font-bold ${isUp ? 'text-red-500' : 'text-green-500'}`}>
               {currentValue.toFixed(2)}
             </span>
             <span className={`text-sm font-medium ${isUp ? 'text-red-400' : 'text-green-400'}`}>
               {change > 0 ? '+' : ''}{change.toFixed(2)} ({change > 0 ? '+' : ''}{changePercent.toFixed(2)}%)
             </span>
           </div>
           {secondaryName && !hideGraph && (
             <div className="flex items-center gap-2 mt-1">
                <div className="w-2 h-0.5 bg-blue-500"></div>
                <span className="text-xs text-blue-400">{secondaryName}</span>
             </div>
           )}
        </div>
        
        {!hideGraph && (
            <div className="flex bg-gray-800 rounded-md p-1">
            <button 
                onClick={() => setViewMode('intraday')}
                className={`px-3 py-1 text-xs rounded transition-all flex items-center gap-1 ${viewMode === 'intraday' ? 'bg-gray-700 text-white shadow' : 'text-gray-400 hover:text-gray-200'}`}
            >
                <Activity size={12} />
                時分
            </button>
            <button 
                onClick={() => setViewMode('daily')}
                className={`px-3 py-1 text-xs rounded transition-all flex items-center gap-1 ${viewMode === 'daily' ? 'bg-gray-700 text-white shadow' : 'text-gray-400 hover:text-gray-200'}`}
            >
                <Calendar size={12} />
                日線
            </button>
            </div>
        )}
      </div>
      
      {!hideGraph && (
          <div className="flex-1 w-full min-h-0">
            <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
                <defs>
                <linearGradient id={`colorValue-${title}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={displayColor} stopOpacity={0.3}/>
                    <stop offset="95%" stopColor={displayColor} stopOpacity={0}/>
                </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                <XAxis 
                dataKey="label" 
                stroke="#9ca3af" 
                tick={{fontSize: 10}} 
                interval="preserveStartEnd"
                minTickGap={30}
                />
                <YAxis 
                domain={['auto', 'auto']} 
                stroke="#9ca3af" 
                tick={{fontSize: 10}}
                width={40}
                tickFormatter={(val) => val.toFixed(0)}
                />
                <Tooltip 
                contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', color: '#f3f4f6' }}
                labelStyle={{ color: '#9ca3af' }}
                formatter={(value: number, name: string) => {
                    if (name === 'value') return [value?.toFixed(2), 'Price'];
                    if (name === 'secondaryValue') return [value?.toFixed(2), secondaryName || 'Comparison'];
                    return [value, name];
                }}
                />
                <Area 
                type="monotone" 
                dataKey="value" 
                stroke={displayColor} 
                fillOpacity={1} 
                fill={`url(#colorValue-${title})`} 
                isAnimationActive={false}
                strokeWidth={2}
                connectNulls={false} 
                />
                {secondaryName && (
                    <Line 
                        type="monotone"
                        dataKey="secondaryValue"
                        stroke="#3b82f6"
                        strokeWidth={2}
                        dot={false}
                        isAnimationActive={false}
                        connectNulls={true}
                    />
                )}
            </AreaChart>
            </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default MarketChart;