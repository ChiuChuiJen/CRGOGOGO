import React, { useEffect, useRef } from 'react';
import { Megaphone, AlertCircle, TrendingUp, Info } from 'lucide-react';
import { SimulationLog } from '../types';

interface EventLogProps {
  logs: SimulationLog[];
}

const EventLog: React.FC<EventLogProps> = ({ logs }) => {
  // Take the last 50 logs for the history view
  const recentLogs = logs.slice(-50);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new logs arrive
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-lg flex flex-col h-full overflow-hidden shadow-xl">
      <div className="p-3 border-b border-gray-800 bg-gray-950 flex items-center gap-2 sticky top-0 z-10 shrink-0">
         <Megaphone size={16} className="text-yellow-500 animate-pulse"/>
         <h3 className="text-gray-100 font-bold text-sm">交易所公告 / 即時新聞</h3>
      </div>
      
      <div 
        ref={scrollRef}
        className="overflow-y-auto flex-1 p-2 space-y-2 scroll-smooth"
      >
         {recentLogs.length === 0 && (
            <div className="text-gray-500 text-xs text-center mt-10 italic">系統連線正常<br/>尚無重大市場消息...</div>
         )}
         {recentLogs.map((log, idx) => {
            let colorClass = "text-gray-300";
            let bgClass = "bg-gray-800/40 border-gray-800";
            
            if (log.type === 'event') {
                colorClass = "text-blue-300";
                bgClass = "bg-blue-900/10 border-blue-900/30";
            } else if (log.type === 'rebalance') {
                colorClass = "text-yellow-300";
                bgClass = "bg-yellow-900/10 border-yellow-900/30";
            }

            return (
              <div key={idx} className={`p-2 rounded border ${bgClass} text-xs transition-all hover:bg-opacity-80`}>
                <div className="flex justify-between items-center mb-1 opacity-60">
                    <span className="font-mono text-[10px] text-gray-400">{log.time} <span className="mx-1">|</span> Day {log.day}</span>
                    {log.type === 'event' && <span className="bg-blue-900 text-blue-300 px-1 rounded text-[9px] border border-blue-800">NEWS</span>}
                    {log.type === 'rebalance' && <span className="bg-yellow-900 text-yellow-300 px-1 rounded text-[9px] border border-yellow-800">SYSTEM</span>}
                </div>
                <div className={`${colorClass} leading-relaxed font-medium`}>
                   {log.message}
                </div>
              </div>
            );
        })}
      </div>
    </div>
  );
};

export default EventLog;