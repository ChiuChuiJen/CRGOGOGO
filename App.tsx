
import { Activity, Pause, Play, Zap, Moon, Sun, Scale, Globe2, Layers, Monitor, Smartphone, RotateCw } from 'lucide-react';
import React, { useEffect, useState, useRef } from 'react';
import EventLog from './components/EventLog';
import MarketChart from './components/MarketChart';
import StockTable from './components/StockTable';
import StockDetailModal from './components/StockDetailModal';
import FuturesModal from './components/FuturesModal';
import IndexDetailModal from './components/IndexDetailModal';
import SectorDetailModal from './components/SectorDetailModal'; 
import GreedIndexCard from './components/GreedIndexCard';
import GreedIndexModal from './components/GreedIndexModal'; 
import CurrencyRateCard from './components/CurrencyRateCard';
import CurrencyDetailModal from './components/CurrencyDetailModal';
import MarketSplitModal from './components/MarketSplitModal';
import IdolIndexCard from './components/IdolIndexCard'; 
import IdolIndexDetailModal from './components/IdolIndexDetailModal'; // New Import
import { INITIAL_INDEX, INITIAL_AACO_INDEX, INITIAL_EXCHANGE_RATE, REBALANCE_PERIOD, INITIAL_IDOL_INDEX } from './constants';
import { PricePoint, SimulationLog, Stock, StockHistory, SessionType, MarketStatus, InternationalIndex, SectorIndex } from './types';
import { calculateIndex, calculateMarketCap, initialConstituentSelection, initializeStocks, initializeInternationalIndices, performRebalance, processTick, updateDailyStatus, simulateFuturesMovement, simulateInternationalIndices, calculateAACOIndex, calculateNextGreedIndex, simulateExchangeRate, performDayCloseSplits, calculateIdolIndex, performIdolRebalance } from './utils/marketEngine';

// Time Config (Minutes from 00:00)
const MIN_06_00 = 6 * 60;  // 360
const MIN_07_00 = 7 * 60;  // 420
const MIN_08_00 = 8 * 60;  // 480
const MIN_17_00 = 17 * 60; // 1020
const MIN_19_00 = 19 * 60; // 1140
const MINUTES_PER_DAY = 24 * 60;

const TICK_MINUTES = 10;
const INITIAL_TIME = MIN_08_00; // Start at Day Open

const formatTime = (minutes: number): string => {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
};

const App: React.FC = () => {
  // --- State ---
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [intIndices, setIntIndices] = useState<InternationalIndex[]>([]);
  const [sectorIndices, setSectorIndices] = useState<SectorIndex[]>([]);
  
  // Time State
  const [day, setDay] = useState(1);
  const [currentTimeMinutes, setCurrentTimeMinutes] = useState(INITIAL_TIME);
  const [session, setSession] = useState<SessionType>('Day');
  const [marketStatus, setMarketStatus] = useState<MarketStatus>('Open');

  // Index Data (Spot)
  const [indexValue, setIndexValue] = useState(INITIAL_INDEX);
  const [indexPrevClose, setIndexPrevClose] = useState(INITIAL_INDEX); 
  const [indexIntraday, setIndexIntraday] = useState<PricePoint[]>([{ label: '08:00', value: INITIAL_INDEX }]);
  const [indexDaily, setIndexDaily] = useState<PricePoint[]>([]); 
  
  // IDOL Index Data
  const [idolIndexValue, setIdolIndexValue] = useState(INITIAL_IDOL_INDEX);
  const [idolIndexPrevClose, setIdolIndexPrevClose] = useState(INITIAL_IDOL_INDEX);
  const [idolIndexHistory, setIdolIndexHistory] = useState<StockHistory>({
      intraday: [{ label: '08:00', value: INITIAL_IDOL_INDEX }],
      daily: []
  });

  // Futures Data
  const [futuresValue, setFuturesValue] = useState(INITIAL_INDEX);
  const [futuresPrevClose, setFuturesPrevClose] = useState(INITIAL_INDEX);
  const [futuresHistory, setFuturesHistory] = useState<StockHistory>({
     intraday: [{ label: '08:00', value: INITIAL_INDEX }],
     daily: []
  });

  // AACO Index Data
  const [aacoValue, setAacoValue] = useState(INITIAL_AACO_INDEX);
  const [aacoPrevClose, setAacoPrevClose] = useState(INITIAL_AACO_INDEX); // Daily Reset Base
  const [aacoHistory, setAacoHistory] = useState<StockHistory>({ intraday: [], daily: [] });

  // Greed Index Data
  const [greedIndex, setGreedIndex] = useState(50);
  const [prevGreedIndex, setPrevGreedIndex] = useState(50);
  const [greedHistory, setGreedHistory] = useState<PricePoint[]>([{ label: 'Day 1', value: 50 }]);
  const [showGreedModal, setShowGreedModal] = useState(false);

  // Currency Data
  const [exchangeRate, setExchangeRate] = useState(INITIAL_EXCHANGE_RATE);
  const [prevExchangeRate, setPrevExchangeRate] = useState(INITIAL_EXCHANGE_RATE);
  const [exchangeRateHistory, setExchangeRateHistory] = useState<StockHistory>({ intraday: [{ label: '08:00', value: INITIAL_EXCHANGE_RATE }], daily: [] });
  const [showCurrencyModal, setShowCurrencyModal] = useState(false);

  // View Mode State
  const [viewMode, setViewMode] = useState<'desktop' | 'portrait' | 'landscape'>('desktop');

  // Stock & Index History Map
  const [stockHistories, setStockHistories] = useState<Record<string, StockHistory>>({});
  const [intIndicesHistories, setIntIndicesHistories] = useState<Record<string, StockHistory>>({});
  const [sectorHistories, setSectorHistories] = useState<Record<string, StockHistory>>({});

  const [baseDivisor, setBaseDivisor] = useState(0);
  const [idolBaseDivisor, setIdolBaseDivisor] = useState(0); // For IDOL Index

  const [logs, setLogs] = useState<SimulationLog[]>([]);
  
  // Sector Baseline Refs (for calculating indices)
  const sectorBaselines = useRef<Record<string, number>>({});

  // UI State
  const [selectedStock, setSelectedStock] = useState<Stock | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<InternationalIndex | 'AACO' | 'WEIGHTED' | null>(null);
  const [selectedSector, setSelectedSector] = useState<SectorIndex | null>(null);
  const [showFuturesModal, setShowFuturesModal] = useState(false);
  const [showSplitModal, setShowSplitModal] = useState(false);
  const [showIdolModal, setShowIdolModal] = useState(false); // New State

  // Simulation Control
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(500); 
  const timerRef = useRef<number | null>(null);

  // --- Initialization ---
  useEffect(() => {
    let initStocks = initializeStocks();
    initStocks = initialConstituentSelection(initStocks);
    
    // Main Market Divisor
    const mainStocks = initStocks.filter(s => s.marketType === 'Main');
    const initialMarketCap = calculateMarketCap(mainStocks, true);
    const initialDivisor = initialMarketCap / INITIAL_INDEX;

    // IDOL Market Divisor
    const idolStocks = initStocks.filter(s => s.marketType === 'Idol');
    const initialIdolCap = idolStocks.filter(s => s.isConstituent).reduce((acc, s) => acc + (s.price * s.issuedShares), 0);
    const initialIdolDivisor = initialIdolCap / INITIAL_IDOL_INDEX;

    const initialHistories: Record<string, StockHistory> = {};
    initStocks.forEach(s => {
      initialHistories[s.id] = {
        intraday: [{ label: '08:00', value: s.price }],
        daily: [] 
      };
    });

    const initIntIndices = initializeInternationalIndices();
    const initialIntHistories: Record<string, StockHistory> = {};
    initIntIndices.forEach(idx => {
        initialIntHistories[idx.id] = {
            intraday: [{ label: '08:00', value: idx.startPrice }],
            daily: []
        };
    });

    // Initialize Sectors
    const categories = Array.from(new Set(mainStocks.map(s => s.category))).sort();
    const initSectorIndices: SectorIndex[] = [];
    const initSectorHistories: Record<string, StockHistory> = {};
    const baselines: Record<string, number> = {};

    categories.forEach(cat => {
        const catStocks = mainStocks.filter(s => s.category === cat);
        const cap = catStocks.reduce((sum, s) => sum + (s.price * s.issuedShares), 0);
        baselines[cat] = cap;

        initSectorIndices.push({
            id: cat,
            name: cat,
            price: 1000,
            prevClose: 1000,
            change: 0,
            changePercent: 0,
            volume: 0,
            buyVolume: 0,
            sellVolume: 0
        });

        initSectorHistories[cat] = {
            intraday: [{ label: '08:00', value: 1000 }],
            daily: []
        };
    });
    sectorBaselines.current = baselines;

    setStocks(initStocks);
    setIntIndices(initIntIndices);
    setSectorIndices(initSectorIndices);
    setStockHistories(initialHistories);
    setIntIndicesHistories(initialIntHistories);
    setSectorHistories(initSectorHistories);
    setAacoHistory({ intraday: [{ label: '08:00', value: INITIAL_AACO_INDEX }], daily: [] });
    setExchangeRateHistory({ intraday: [{ label: '08:00', value: INITIAL_EXCHANGE_RATE }], daily: [] });

    setBaseDivisor(initialDivisor);
    setIdolBaseDivisor(initialIdolDivisor);
    setLogs([{ day: 1, time: '08:00', type: 'system', message: 'CR 證卷交易所系統啟動。日盤開始。' }]);
  }, []);

  // --- Simulation Loop ---
  const handleTick = () => {
    let nextMinutes = currentTimeMinutes + TICK_MINUTES;
    let currentDay = day;
    
    // Day wrap handling
    if (nextMinutes >= MINUTES_PER_DAY) {
        nextMinutes = nextMinutes % MINUTES_PER_DAY;
        currentDay += 1;
        
        // --- 00:00 Daily Greed Update Logic ---
        const marketChange = (indexValue - indexPrevClose) / indexPrevClose;
        const globalChange = (aacoValue - aacoPrevClose) / aacoPrevClose;
        const newGreed = calculateNextGreedIndex(greedIndex, marketChange, globalChange);
        
        setPrevGreedIndex(greedIndex);
        setGreedIndex(newGreed);
        setGreedHistory(prev => [...prev, { label: `Day ${currentDay}`, value: newGreed }]);
        
        setLogs(prev => [...prev, {
            day: currentDay,
            time: '00:00',
            type: 'system',
            message: `恐懼與貪婪指數更新: ${Math.round(newGreed)} (昨日: ${Math.round(greedIndex)})`
        }]);
    }

    // Determine Next Phase
    let nextSession: SessionType = session;
    let nextStatus: MarketStatus = marketStatus;
    let transitionLog: SimulationLog | null = null;
    let resetVolume = false;

    // Phase Transitions
    if (currentTimeMinutes < MIN_06_00 && nextMinutes >= MIN_06_00) {
        nextSession = 'Day';
        nextStatus = 'Trial';
        resetVolume = true;
        transitionLog = { day: currentDay, time: formatTime(nextMinutes), type: 'system', message: '夜盤結束，日盤試撮開始 (06:00-08:00)。' };
        
        setIndexIntraday([{ label: formatTime(nextMinutes), value: indexValue }]);
        setIdolIndexHistory(prev => ({ ...prev, intraday: [{ label: formatTime(nextMinutes), value: idolIndexValue }] }));
        setFuturesHistory(prev => ({ ...prev, intraday: [{ label: formatTime(nextMinutes), value: futuresValue }] }));
        setAacoHistory(prev => ({ ...prev, intraday: [{ label: formatTime(nextMinutes), value: aacoValue }] }));
        setExchangeRateHistory(prev => ({ ...prev, intraday: [{ label: formatTime(nextMinutes), value: exchangeRate }] }));
        
        setStockHistories(prev => {
             const nextH = { ...prev };
             stocks.forEach(s => { if(nextH[s.id]) nextH[s.id].intraday = [{ label: formatTime(nextMinutes), value: s.price }]; });
             return nextH;
        });
        setIntIndicesHistories(prev => {
             const nextH = { ...prev };
             intIndices.forEach(idx => { if(nextH[idx.id]) nextH[idx.id].intraday = [{ label: formatTime(nextMinutes), value: idx.price }]; });
             return nextH;
        });
        setSectorHistories(prev => {
            const nextH = { ...prev };
            sectorIndices.forEach(s => { if(nextH[s.id]) nextH[s.id].intraday = [{ label: formatTime(nextMinutes), value: s.price }]; });
            return nextH;
        });
    }
    else if (currentTimeMinutes < MIN_08_00 && nextMinutes >= MIN_08_00) {
        nextSession = 'Day';
        nextStatus = 'Open';
        transitionLog = { day: currentDay, time: formatTime(nextMinutes), type: 'system', message: '日盤開盤 (08:00-17:00)。' };
    }
    else if (currentTimeMinutes < MIN_17_00 && nextMinutes >= MIN_17_00) {
        nextSession = 'Night';
        nextStatus = 'Trial';
        resetVolume = true;
        
        // --- Day Close Logic ---
        setIndexDaily(prev => [...prev, { label: `Day ${currentDay}`, value: indexValue }]);
        setIdolIndexHistory(prev => ({ ...prev, daily: [...prev.daily, { label: `Day ${currentDay}`, value: idolIndexValue }] }));
        setIndexPrevClose(indexValue);
        setIdolIndexPrevClose(idolIndexValue);
        setFuturesPrevClose(futuresValue);
        setFuturesHistory(prev => ({ ...prev, daily: [...prev.daily, { label: `Day ${currentDay}`, value: futuresValue }] }));
        setAacoHistory(prev => ({ ...prev, daily: [...prev.daily, { label: `Day ${currentDay}`, value: aacoValue }] }));
        setExchangeRateHistory(prev => ({ ...prev, daily: [...prev.daily, { label: `Day ${currentDay}`, value: exchangeRate }] }));
        setPrevExchangeRate(exchangeRate);
        
        setStockHistories(prev => {
             const nextH = { ...prev };
             stocks.forEach(s => { 
                 if(nextH[s.id]) nextH[s.id].daily = [...nextH[s.id].daily, { label: `Day ${currentDay}`, value: s.price }];
             });
             return nextH;
        });
        setIntIndicesHistories(prev => {
            const nextH = { ...prev };
            intIndices.forEach(idx => {
                if(nextH[idx.id]) nextH[idx.id].daily = [...nextH[idx.id].daily, { label: `Day ${currentDay}`, value: idx.price }];
            });
            return nextH;
        });
        setSectorHistories(prev => {
            const nextH = { ...prev };
            sectorIndices.forEach(s => {
                if (nextH[s.id]) nextH[s.id].daily = [...nextH[s.id].daily, { label: `Day ${currentDay}`, value: s.price }];
            });
            return nextH;
        });
        
        // Reset Sector Daily
        setSectorIndices(prev => prev.map(s => ({ ...s, prevClose: s.price, change: 0, changePercent: 0 })));

        // 1. Rebalance Logic
        let systemMsg = '';
        let currentStocksState = [...stocks];
        let currentDivisor = baseDivisor;
        let currentIdolDivisor = idolBaseDivisor;

        if ((currentDay) % REBALANCE_PERIOD === 0) {
             const result = performRebalance(currentStocksState, indexValue);
             currentStocksState = result.updatedStocks; 
             currentDivisor = result.newDivisor;
             systemMsg += result.log;

             // IDOL Rebalance
             const idolRes = performIdolRebalance(currentStocksState, idolIndexValue);
             currentIdolDivisor = idolRes.newDivisor;
        }

        // 2. Perform Split Checks (New V4.3 Logic: Daily Check)
        const splitResult = performDayCloseSplits(currentStocksState, intIndices, currentDay, formatTime(nextMinutes));
        currentStocksState = splitResult.updatedStocks;
        const updatedIndicesState = splitResult.updatedIndices;
        
        if (splitResult.logs.length > 0) {
            setLogs(prev => [...prev, ...splitResult.logs]);
        }

        // 3. Update Status
        const statusUpdatedStocks = updateDailyStatus(currentStocksState);
        setStocks(statusUpdatedStocks);
        setIntIndices(updatedIndicesState); // Update indices if split happened
        setBaseDivisor(currentDivisor); // Update divisor if rebalanced
        setIdolBaseDivisor(currentIdolDivisor);

        transitionLog = { day: currentDay, time: formatTime(nextMinutes), type: 'system', message: `日盤收盤，夜盤 (個股休市)。${systemMsg}` };

        // Reset Intraday for Night
        setIndexIntraday([{ label: formatTime(nextMinutes), value: indexValue }]);
        setIdolIndexHistory(prev => ({ ...prev, intraday: [{ label: formatTime(nextMinutes), value: idolIndexValue }] }));
        setFuturesHistory(prev => ({ ...prev, intraday: [{ label: formatTime(nextMinutes), value: futuresValue }] }));
        setAacoHistory(prev => ({ ...prev, intraday: [{ label: formatTime(nextMinutes), value: aacoValue }] }));
        setExchangeRateHistory(prev => ({ ...prev, intraday: [{ label: formatTime(nextMinutes), value: exchangeRate }] }));
        
        setStockHistories(prev => {
             const nextH = { ...prev };
             stocks.forEach(s => { if(nextH[s.id]) nextH[s.id].intraday = [{ label: formatTime(nextMinutes), value: s.price }]; });
             return nextH;
        });
        setIntIndicesHistories(prev => {
            const nextH = { ...prev };
            updatedIndicesState.forEach(idx => { if(nextH[idx.id]) nextH[idx.id].intraday = [{ label: formatTime(nextMinutes), value: idx.price }]; });
            return nextH;
       });
        setSectorHistories(prev => {
            const nextH = { ...prev };
            sectorIndices.forEach(s => { if(nextH[s.id]) nextH[s.id].intraday = [{ label: formatTime(nextMinutes), value: s.price }]; });
            return nextH;
        });
    }
    else if (currentTimeMinutes < MIN_19_00 && nextMinutes >= MIN_19_00) {
        nextSession = 'Night';
        nextStatus = 'Open';
        transitionLog = { day: currentDay, time: formatTime(nextMinutes), type: 'system', message: '夜盤交易時段 (個股休市)。' };
    }

    // --- Market Movement Logic ---
    const timeString = formatTime(nextMinutes);
    const isDailyReset = currentTimeMinutes < MIN_07_00 && nextMinutes >= MIN_07_00;
    
    // Pass current indices state (which might have been updated at 17:00 if tick happens to cross it exactly, but effect simulation relies on state)
    const { indices: nextIntIndices, log: intLog } = simulateInternationalIndices(
        intIndices, 
        nextMinutes, 
        currentDay, 
        timeString,
        isDailyReset
    );
    const nextAacoValue = calculateAACOIndex(nextIntIndices);
    const aacoTickChangePercent = (nextAacoValue - aacoValue) / (aacoValue || 1);

    if (intLog && !transitionLog) {
         setLogs(prev => [...prev, intLog!]);
    }

    if (isDailyReset) {
        setAacoPrevClose(nextAacoValue);
        setLogs(prev => [...prev, { day: currentDay, time: formatTime(nextMinutes), type: 'system', message: '國際市場指數 & AACO 基準重置 (07:00)。' }]);
    }

    // Stocks Processing (Main + IDOL)
    const tickResult = processTick(stocks, currentDay, timeString, resetVolume, nextStatus, aacoTickChangePercent, greedIndex);
    const nextStocks = tickResult.stocks;
        
    if (tickResult.log && !transitionLog) {
          setLogs(prev => [...prev, tickResult.log!]);
    }

    setStockHistories(prev => {
        const nextH = { ...prev };
        nextStocks.forEach(s => {
            if (nextH[s.id]) nextH[s.id].intraday = [...nextH[s.id].intraday, { label: timeString, value: s.price }];
        });
        return nextH;
    });

    // Main Market Index Update (Only during Day Session)
    let nextIndexValue = indexValue;
    let nextSectorIndices = sectorIndices;
    if (nextSession === 'Day') {
        const mainMarketStocks = nextStocks.filter(s => s.marketType === 'Main');
        const newMarketCap = calculateMarketCap(mainMarketStocks, true);
        nextIndexValue = calculateIndex(newMarketCap, baseDivisor);
        
        setIndexIntraday(prev => [...prev, { label: timeString, value: nextIndexValue }]);

        // Sector Updates
        nextSectorIndices = sectorIndices.map(sector => {
            const catStocks = mainMarketStocks.filter(s => s.category === sector.id);
            const currentCap = catStocks.reduce((sum, s) => sum + (s.price * s.issuedShares), 0);
            const aggregatedVolume = catStocks.reduce((sum, s) => sum + s.dayVolume, 0);
            const aggregatedBuy = catStocks.reduce((sum, s) => sum + (s.buyVolume || 0), 0);
            const aggregatedSell = catStocks.reduce((sum, s) => sum + (s.sellVolume || 0), 0);
            const baseCap = sectorBaselines.current[sector.id] || currentCap;
            const nextPrice = (currentCap / baseCap) * 1000;
            return { ...sector, price: nextPrice, change: nextPrice - sector.prevClose, changePercent: (nextPrice - sector.prevClose) / (sector.prevClose || 1), volume: aggregatedVolume, buyVolume: aggregatedBuy, sellVolume: aggregatedSell };
        });
        
        setSectorHistories(prev => {
            const nextH = { ...prev };
            nextSectorIndices.forEach(s => {
                if (nextH[s.id]) nextH[s.id].intraday = [...nextH[s.id].intraday, { label: timeString, value: s.price }];
            });
            return nextH;
        });
    }

    // IDOL Index Update (01:00 - 23:00)
    let nextIdolIndexValue = idolIndexValue;
    // Check if IDOL market is open: 01:00 (60) - 23:00 (1380)
    const nm = nextMinutes % MINUTES_PER_DAY;
    if (nm >= 60 && nm < 1380) {
        nextIdolIndexValue = calculateIdolIndex(nextStocks, idolBaseDivisor);
        setIdolIndexHistory(prev => ({ ...prev, intraday: [...prev.intraday, { label: timeString, value: nextIdolIndexValue }] }));
    }

    const indexTickChangePercent = (nextIndexValue - indexValue) / (indexValue || 1);

    const nextFuturesValue = simulateFuturesMovement(futuresValue, indexTickChangePercent, aacoTickChangePercent); 
    setFuturesHistory(prev => ({ ...prev, intraday: [...prev.intraday, { label: timeString, value: nextFuturesValue }] }));

    setIntIndicesHistories(prev => {
        const nextH = { ...prev };
        nextIntIndices.forEach(idx => {
            if (nextH[idx.id]) nextH[idx.id].intraday = [...nextH[idx.id].intraday, { label: timeString, value: idx.price }];
        });
        return nextH;
    });
    setAacoHistory(prev => ({ ...prev, intraday: [...prev.intraday, { label: timeString, value: nextAacoValue }] }));

    const nextExchangeRate = simulateExchangeRate(exchangeRate, indexTickChangePercent, aacoTickChangePercent);
    setExchangeRateHistory(prev => ({ ...prev, intraday: [...prev.intraday, { label: timeString, value: nextExchangeRate }] }));

    if (transitionLog) {
        setLogs(prev => [...prev, transitionLog!]);
        // Note: 17:00 updates are handled in the transition block above now
    }

    setDay(currentDay);
    setCurrentTimeMinutes(nextMinutes);
    setSession(nextSession);
    setMarketStatus(nextStatus);
    setStocks(nextStocks);
    setIndexValue(nextIndexValue);
    setIdolIndexValue(nextIdolIndexValue);
    setFuturesValue(nextFuturesValue);
    setIntIndices(nextIntIndices);
    setSectorIndices(nextSectorIndices);
    setAacoValue(nextAacoValue);
    setExchangeRate(nextExchangeRate);
  };

  useEffect(() => {
    if (isPlaying) {
      timerRef.current = window.setInterval(handleTick, speed);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [isPlaying, speed, stocks, day, currentTimeMinutes, baseDivisor, indexValue, futuresValue, session, marketStatus, intIndices, sectorIndices, exchangeRate, idolIndexValue, idolBaseDivisor]);

  const togglePlay = () => setIsPlaying(!isPlaying);
  const changeSpeed = () => {
    if (speed === 500) setSpeed(100);
    else if (speed === 100) setSpeed(1000);
    else setSpeed(500);
  };

  const getSpeedLabel = () => {
    if (speed === 500) return '正常';
    if (speed === 100) return '極速';
    return '慢速';
  };

  const futuresChange = futuresValue - futuresPrevClose;
  const futuresChangePercent = (futuresChange / futuresPrevClose) * 100;
  const isFuturesUp = futuresChange >= 0;

  const aacoChange = aacoValue - aacoPrevClose;
  const aacoChangePercent = (aacoChange / aacoPrevClose) * 100;
  const isAacoUp = aacoChange >= 0;

  const handleSelectIndexItem = (type: 'weighted' | 'futures' | 'aaco' | 'greed' | 'sector' | 'international', data?: any) => {
      switch(type) {
          case 'weighted': setSelectedIndex('WEIGHTED'); break;
          case 'futures': setShowFuturesModal(true); break;
          case 'aaco': setSelectedIndex('AACO'); break;
          case 'greed': setShowGreedModal(true); break;
          case 'sector': if (data) setSelectedSector(data); break;
          case 'international': setSelectedIndex(data); break;
      }
  };

  const renderSectorCard = (sector: SectorIndex, keyPrefix = '') => {
      const isSectorUp = sector.change >= 0;
      const color = isSectorUp ? 'text-red-400' : 'text-green-400';
      return (
          <button key={`${keyPrefix}${sector.id}`} onClick={() => setSelectedSector(sector)} className="flex-shrink-0 w-28 bg-gray-900 border border-gray-800 hover:border-gray-600 rounded p-2 transition-all text-left group flex flex-col justify-between" >
              <div className="text-xs font-bold text-gray-300 mb-0.5 group-hover:text-white truncate">{sector.name}</div>
              <div className={`font-mono font-bold text-sm ${color}`}>{sector.price.toFixed(2)}</div>
              <div className={`text-[10px] font-mono ${color} text-right`}>{isSectorUp ? '+' : ''}{sector.changePercent.toFixed(2)}%</div>
          </button>
      );
  };

  const isDesktop = viewMode === 'desktop';
  const getMainClass = () => {
    if (isDesktop) return "max-w-[1400px] mx-auto px-4 py-6 grid grid-cols-1 xl:grid-cols-12 gap-6";
    const widthClass = viewMode === 'portrait' ? 'max-w-[430px]' : 'max-w-[932px]';
    return `${widthClass} mx-auto px-2 py-6 grid grid-cols-1 gap-6 transition-all duration-300 border-x border-gray-900/50 shadow-[0_0_50px_rgba(0,0,0,0.5)]`;
  };

  return (
    <div className="min-h-screen bg-black text-gray-100 font-sans selection:bg-blue-900">
      <header className="border-b border-gray-800 bg-gray-950/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-[1400px] mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-red-600 to-red-800 rounded flex items-center justify-center font-bold text-white">CR</div>
            <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-white hidden md:block">CR 證卷交易所 <span className="text-gray-500 text-sm font-normal ml-2">CR Securities Exchange</span></h1>
                <span className="text-xs bg-gray-800 text-gray-400 px-1.5 py-0.5 rounded border border-gray-700">V4.3</span>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex flex-col items-end">
               <span className="text-xs text-gray-500 uppercase flex items-center gap-1">
                 {session === 'Day' ? <Sun size={12} className="text-yellow-500"/> : <Moon size={12} className="text-blue-400"/>}
                 Market Time ({session})
               </span>
               <div className="font-mono text-xl font-bold text-blue-400 flex items-center gap-2">
                 <span>Day {day}</span><span className="text-gray-600">|</span><span>{formatTime(currentTimeMinutes)}</span>
                 <span className={`text-xs ml-1 px-1.5 py-0.5 rounded border ${marketStatus === 'Trial' ? 'border-yellow-600 text-yellow-500 bg-yellow-900/20' : 'border-green-600 text-green-500 bg-green-900/20'}`}>
                    {marketStatus === 'Trial' ? '試撮' : '盤中'}
                 </span>
               </div>
            </div>
            <div className="h-8 w-px bg-gray-800 hidden md:block"></div>
            <div className="hidden md:flex bg-gray-800/50 rounded-lg p-1 border border-gray-700 items-center">
              <button onClick={() => setViewMode('desktop')} className={`px-2 py-1.5 rounded text-xs font-medium flex items-center gap-1 transition-all ${viewMode === 'desktop' ? 'bg-blue-600 text-white shadow' : 'text-gray-400 hover:text-gray-200'}`}><Monitor size={14} /> PC</button>
              <button onClick={() => setViewMode('portrait')} className={`px-2 py-1.5 rounded text-xs font-medium flex items-center gap-1 transition-all ${viewMode === 'portrait' ? 'bg-blue-600 text-white shadow' : 'text-gray-400 hover:text-gray-200'}`}><Smartphone size={14} /> Mobile</button>
              {viewMode !== 'desktop' && <button onClick={() => setViewMode(viewMode === 'portrait' ? 'landscape' : 'portrait')} className="px-2 py-1.5 rounded text-xs font-medium text-gray-400 hover:text-white hover:bg-gray-700 transition-all ml-1"><RotateCw size={14} /></button>}
            </div>
            <div className="h-8 w-px bg-gray-800 mx-2"></div>
            <div className="flex items-center gap-2">
              <button onClick={togglePlay} className={`flex items-center gap-2 px-4 py-2 rounded font-medium transition-all ${isPlaying ? 'bg-yellow-600 hover:bg-yellow-700 text-white' : 'bg-green-600 hover:bg-green-700 text-white'}`} >
                {isPlaying ? <Pause size={18} /> : <Play size={18} />}
                {isPlaying ? '暫停' : '開始模擬'}
              </button>
              <button onClick={changeSpeed} className="flex items-center gap-2 px-3 py-2 bg-gray-800 hover:bg-gray-700 rounded text-gray-300 font-medium transition-all" >
                <Zap size={16} className={speed < 500 ? 'text-yellow-400 fill-yellow-400' : ''} /><span>{getSpeedLabel()}</span>
              </button>
              <button onClick={handleTick} disabled={isPlaying} className="flex items-center gap-2 px-3 py-2 bg-gray-800 hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed rounded text-gray-300 font-medium transition-all" >
                <Activity size={16} /><span className="hidden sm:inline">下一步</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className={getMainClass()}>
        <div className={`flex flex-col gap-6 ${isDesktop ? 'xl:col-span-3 h-auto' : 'h-auto space-y-6'}`}>
           <div className="space-y-4">
             <div onClick={() => setSelectedIndex('WEIGHTED')} className="cursor-pointer transition-transform hover:scale-[1.01] active:scale-[0.99] relative group" >
                 <div className="absolute inset-0 bg-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg pointer-events-none border border-blue-500/30"></div>
                 <MarketChart intradayData={indexIntraday} dailyData={indexDaily} currentValue={indexValue} prevCloseValue={indexPrevClose} secondaryIntradayData={futuresHistory.intraday} secondaryDailyData={futuresHistory.daily} secondaryName="CR 期貨" hideGraph={true} />
             </div>
             <div onClick={() => setShowFuturesModal(true)} className="bg-gray-900 border border-gray-800 p-4 rounded-lg cursor-pointer hover:bg-gray-800 transition-colors flex justify-between items-center group relative overflow-hidden" >
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-yellow-500 to-yellow-700"></div>
                <div>
                   <div className="text-gray-400 text-xs font-bold uppercase mb-1 flex items-center gap-2">CR 期貨指數 <span className={`px-1.5 py-0.5 rounded text-[10px] ${session === 'Day' ? 'bg-yellow-900 text-yellow-500' : 'bg-blue-900 text-blue-400'}`}>{session === 'Day' ? '一般交易' : '盤後交易'}{marketStatus === 'Trial' && '(試撮)'}</span></div>
                   <div className="text-xl font-mono text-white group-hover:text-yellow-400 transition-colors">CR Futures Index</div>
                </div>
                <div className="text-right">
                    <div className={`text-2xl font-mono font-bold ${isFuturesUp ? 'text-red-500' : 'text-green-500'}`}>{futuresValue.toFixed(2)}</div>
                    <div className={`text-xs font-medium ${isFuturesUp ? 'text-red-400' : 'text-green-400'}`}>{futuresChange > 0 ? '+' : ''}{futuresChange.toFixed(2)} ({futuresChangePercent.toFixed(2)}%)</div>
                </div>
             </div>
             <div className="bg-gray-900/50 border border-gray-800 rounded-lg p-2 overflow-hidden relative group">
                <div className="flex items-center gap-2 px-2 py-1 mb-1 z-10 relative bg-gray-900/50 backdrop-blur-sm w-fit rounded-br-lg border-b border-r border-gray-800/50">
                    <Layers size={14} className="text-teal-400"/><span className="text-xs font-bold text-gray-300">類股行情指數</span>
                </div>
                <div className="flex gap-2 overflow-hidden mask-gradient relative"> 
                   <div className="flex gap-2 animate-scroll w-max hover-pause">
                       {sectorIndices.map(sector => renderSectorCard(sector, 'A'))}
                       {sectorIndices.map(sector => renderSectorCard(sector, 'B'))}
                   </div>
                </div>
                <style>{`
                    @keyframes scroll { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
                    .animate-scroll { animation: scroll 40s linear infinite; }
                    .hover-pause:hover { animation-play-state: paused; }
                    .mask-gradient { mask-image: linear-gradient(to right, transparent, black 5%, black 95%, transparent); -webkit-mask-image: linear-gradient(to right, transparent, black 5%, black 95%, transparent); }
                `}</style>
             </div>
           </div>
           
           <div onClick={() => setSelectedIndex('AACO')} className="bg-gradient-to-br from-indigo-900/50 to-purple-900/50 border border-indigo-500/30 p-4 rounded-lg shadow-lg relative overflow-hidden group cursor-pointer hover:border-indigo-400 transition-all" >
               <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity"><Globe2 size={64} className="text-white"/></div>
               <div className="text-indigo-300 text-xs font-bold uppercase mb-1 flex items-center gap-1 group-hover:text-indigo-200"><Globe2 size={12}/> AACO 國際市場指數</div>
               <div className="flex justify-between items-end relative z-10">
                   <div className="text-2xl font-mono text-white font-bold group-hover:text-indigo-100 transition-colors">{aacoValue.toFixed(2)}</div>
                   <div className={`text-sm font-medium ${isAacoUp ? 'text-red-400' : 'text-green-400'}`}>{aacoChange > 0 ? '+' : ''}{aacoChange.toFixed(2)} ({aacoChangePercent.toFixed(2)}%)</div>
               </div>
               <div className="mt-2 h-1 w-full bg-gray-800 rounded-full overflow-hidden">
                   <div className={`h-full transition-all duration-500 ${isAacoUp ? 'bg-red-500' : 'bg-green-500'}`} style={{width: `${Math.min(Math.abs(aacoChangePercent) * 20, 100)}%`}}></div>
               </div>
           </div>

           {/* IDOL Index Card */}
           <IdolIndexCard value={idolIndexValue} prevValue={idolIndexPrevClose} onClick={() => setShowIdolModal(true)} />

        </div>

        <div className={`${isDesktop ? 'xl:col-span-7 h-[calc(100vh-120px)]' : 'h-[600px]'} min-h-[500px]`}>
          <StockTable 
            stocks={stocks} 
            onSelectStock={(stock) => setSelectedStock(stock)} 
            rebalanceInfo={{ count: 25, total: 50, nextDay: Math.ceil(day / REBALANCE_PERIOD) * REBALANCE_PERIOD }} 
            indicesData={{ weighted: { price: indexValue, change: indexValue - indexPrevClose, changePercent: (indexValue - indexPrevClose) / indexPrevClose }, futures: { price: futuresValue, change: futuresValue - futuresPrevClose, changePercent: (futuresValue - futuresPrevClose) / futuresPrevClose }, aaco: { price: aacoValue, change: aacoValue - aacoPrevClose, changePercent: (aacoValue - aacoPrevClose) / aacoPrevClose }, greed: { value: greedIndex, change: greedIndex - prevGreedIndex, prev: prevGreedIndex }, sectors: sectorIndices }} 
            internationalIndices={intIndices} 
            onSelectIndexItem={handleSelectIndexItem}
            onOpenSplitModal={() => setShowSplitModal(true)}
          />
        </div>

        <div className={`${isDesktop ? 'xl:col-span-2 h-[calc(100vh-120px)]' : 'h-[400px]'} min-h-[400px] flex flex-col gap-6`}>
           <GreedIndexCard value={greedIndex} prevValue={prevGreedIndex} onClick={() => setShowGreedModal(true)} />
           <CurrencyRateCard rate={exchangeRate} prevRate={prevExchangeRate} onClick={() => setShowCurrencyModal(true)} />
           <div className="flex-1 min-h-0">
                <EventLog logs={logs} />
           </div>
        </div>
      </main>

      {selectedStock && <StockDetailModal stock={selectedStock} history={stockHistories[selectedStock.id] || { intraday: [], daily: [] }} onClose={() => setSelectedStock(null)} />}
      {selectedSector && <SectorDetailModal sector={selectedSector} history={sectorHistories[selectedSector.id] || { intraday: [], daily: [] }} onClose={() => setSelectedSector(null)} />}
      {selectedIndex && <IndexDetailModal indexInfo={ selectedIndex === 'AACO' ? { id: 'AACO', name: 'AACO 國際市場指數', price: aacoValue, change: aacoValue - aacoPrevClose, changePercent: (aacoValue - aacoPrevClose) / aacoPrevClose, description: '全球市場綜合加權指數' } : selectedIndex === 'WEIGHTED' ? { id: 'TWSE', name: '加權股價指數', price: indexValue, change: indexValue - indexPrevClose, changePercent: (indexValue - indexPrevClose) / indexPrevClose, description: '台灣證券交易所發行量加權股價指數' } : { id: selectedIndex.id, name: selectedIndex.name, price: selectedIndex.price, change: selectedIndex.change, changePercent: selectedIndex.changePercent } } history={ selectedIndex === 'AACO' ? aacoHistory : selectedIndex === 'WEIGHTED' ? { intraday: indexIntraday, daily: indexDaily } : intIndicesHistories[selectedIndex.id] || { intraday: [], daily: [] } } onClose={() => setSelectedIndex(null)} composition={selectedIndex === 'AACO' ? intIndices : undefined} rawIndex={selectedIndex !== 'AACO' && selectedIndex !== 'WEIGHTED' ? selectedIndex : undefined} />}
      {showFuturesModal && <FuturesModal currentValue={futuresValue} prevClose={futuresPrevClose} history={futuresHistory} onClose={() => setShowFuturesModal(false)} session={session} />}
      {showGreedModal && <GreedIndexModal currentValue={greedIndex} prevValue={prevGreedIndex} history={greedHistory} onClose={() => setShowGreedModal(false)} />}
      {showCurrencyModal && <CurrencyDetailModal rate={exchangeRate} prevRate={prevExchangeRate} history={exchangeRateHistory} onClose={() => setShowCurrencyModal(false)} />}
      {showSplitModal && <MarketSplitModal stocks={stocks} indices={intIndices} onClose={() => setShowSplitModal(false)} />}
      {showIdolModal && (
        <IdolIndexDetailModal 
            currentValue={idolIndexValue} 
            prevClose={idolIndexPrevClose} 
            history={idolIndexHistory} 
            constituents={stocks.filter(s => s.marketType === 'Idol' && s.isConstituent)} 
            onClose={() => setShowIdolModal(false)} 
        />
      )}
    </div>
  );
};

export default App;
