
import { AACO_WEIGHTS, INITIAL_AACO_INDEX, INITIAL_INDEX, INITIAL_IDOL_INDEX, INT_INDICES_CONFIG, RAW_EVENTS, RAW_IDOL_EVENTS, RAW_IDOL_STOCKS, RAW_INTERNATIONAL_EVENTS, RAW_STOCKS, SPLIT_PERIOD } from '../constants';
import { EventNature, EventScope, InternationalEvent, InternationalIndex, MarketEvent, MarketStatus, SimulationLog, Stock, SplitRecord } from '../types';
import { simulateGBM, simulateOU, simulateMerton, simulateHeston, simulateGARCH, simulateRegimeSwitching, simulateBates, simulateKou, simulateHawkes, simulateHurst } from './stochasticModels';

const STOCHASTIC_MODELS = ['GBM', 'OU', 'Merton', 'Heston', 'GARCH', 'RegimeSwitching', 'Bates', 'Kou', 'Hawkes', 'Hurst'];

const initStochasticState = (modelName: string, initialPrice: number) => {
  switch (modelName) {
    case 'GBM': return { model: 'GBM', mu: 0, sigma: 0.02 };
    case 'OU': return { model: 'OU', theta: 0.1, mu: initialPrice, sigma: 0.02 };
    case 'Merton': return { model: 'Merton', mu: 0, sigma: 0.015, lambda: 0.05, muJ: 0, sigmaJ: 0.05 };
    case 'Heston': return { model: 'Heston', v: 0.0004, mu: 0, kappa: 2.0, theta: 0.0004, xi: 0.01, rho: -0.5 };
    case 'GARCH': return { model: 'GARCH', sigma2: 0.0004, mu: 0, omega: 0.00001, alpha: 0.05, beta: 0.9 };
    case 'RegimeSwitching': return { model: 'RegimeSwitching', state: 0, P: [[0.95, 0.05], [0.1, 0.9]], mus: [0.001, -0.002], sigmas: [0.01, 0.03] };
    case 'Bates': return { model: 'Bates', v: 0.0004, mu: 0, kappa: 2.0, theta: 0.0004, xi: 0.01, rho: -0.5, lambda: 0.05, muJ: 0, sigmaJ: 0.05 };
    case 'Kou': return { model: 'Kou', mu: 0, sigma: 0.015, lambda: 0.05, p_up: 0.5, eta1: 20, eta2: 20 };
    case 'Hawkes': return { model: 'Hawkes', lambda: 0.01, mu: 0, sigma: 0.015, alpha: 0.05, beta: 0.1, jumpSize: 0.02 };
    case 'Hurst': return { model: 'Hurst', prevZ: 0, mu: 0, sigma: 0.02, H: 0.7 };
    default: return { model: 'GBM', mu: 0, sigma: 0.02 };
  }
};

// Helper to generate random int range
const randomInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

// Helper to generate random float
const randomFloat = (min: number, max: number) => Math.random() * (max - min) + min;

export const initializeStocks = (): Stock[] => {
  const mainStocks = RAW_STOCKS.map(stock => {
    const modelName = STOCHASTIC_MODELS[randomInt(0, STOCHASTIC_MODELS.length - 1)];
    return {
      ...stock,
      lastPrice: stock.price,
      initialPrice: stock.price,
      change: 0,
      changePercent: 0,
      dayVolume: 0,
      buyVolume: 0,
      sellVolume: 0,
      accumulatedVolume: 0,
      isConstituent: false,
      consecutiveWarningDays: 0,
      dispositionDaysLeft: 0,
      splitHistory: [],
      lastSplitBasePrice: stock.price,
      stochasticState: initStochasticState(modelName, stock.price)
    };
  });

  const idolStocks = RAW_IDOL_STOCKS.map(stock => {
    const modelName = STOCHASTIC_MODELS[randomInt(0, STOCHASTIC_MODELS.length - 1)];
    return {
      ...stock,
      lastPrice: stock.price,
      initialPrice: stock.price,
      change: 0,
      changePercent: 0,
      dayVolume: 0,
      buyVolume: 0,
      sellVolume: 0,
      accumulatedVolume: 0,
      isConstituent: false, // Will be set by IDOL index logic
      consecutiveWarningDays: 0,
      dispositionDaysLeft: 0,
      splitHistory: [],
      lastSplitBasePrice: stock.price,
      // IDOL Mechanisms defaults
      consecutiveHighVolatilityDays: 0,
      slowMovementDaysLeft: 0,
      circuitBreakerTriggered: false,
      circuitBreakerEndTime: undefined,
      consecutiveCircuitBreakerDays: 0,
      stochasticState: initStochasticState(modelName, stock.price)
    };
  });

  return [...mainStocks, ...idolStocks];
};

export const initializeInternationalIndices = (): InternationalIndex[] => {
  return INT_INDICES_CONFIG.map(cfg => ({
      ...cfg,
      price: cfg.startPrice,
      change: 0,
      changePercent: 0,
      isOpen: false,
      prevClose: cfg.startPrice, // Initialize prevClose with startPrice
      volume: 0,
      status: 'Normal',
      statusDaysLeft: 0,
      isStabilizing: false,
      consecutiveHighChangeDays: 0,
      historyPrices: [], // Initialize empty history
      issuedShares: 1000000000, // Initialize virtual shares (1 Billion base)
      splitHistory: [],
      lastSplitBasePrice: cfg.startPrice
  }));
};

// Initial constituent selection
export const initialConstituentSelection = (stocks: Stock[]): Stock[] => {
  // Simulate some initial volume for setup
  const stocksWithVol = stocks.map(s => ({
    ...s,
    accumulatedVolume: randomInt(1000000, 50000000)
  }));
  
  // 1. Main Market Constituents (Top 25)
  const mainStocks = stocksWithVol.filter(s => s.marketType === 'Main');
  const sortedMain = [...mainStocks].sort((a, b) => b.accumulatedVolume - a.accumulatedVolume);
  const mainTop25Ids = new Set(sortedMain.slice(0, 25).map(s => s.id));

  // 2. IDOL Market Constituents (Top 12)
  const idolStocks = stocksWithVol.filter(s => s.marketType === 'Idol');
  const sortedIdol = [...idolStocks].sort((a, b) => b.accumulatedVolume - a.accumulatedVolume);
  const idolTop12Ids = new Set(sortedIdol.slice(0, 12).map(s => s.id));

  return stocks.map(s => ({
    ...s,
    accumulatedVolume: 0, // Reset for the actual game
    isConstituent: s.marketType === 'Main' ? mainTop25Ids.has(s.id) : idolTop12Ids.has(s.id)
  }));
};

export const calculateMarketCap = (stocks: Stock[], onlyConstituents = false): number => {
  return stocks.reduce((acc, stock) => {
    if (onlyConstituents && !stock.isConstituent) return acc;
    return acc + (stock.price * stock.issuedShares);
  }, 0);
};

export const calculateIndex = (currentConstituentMarketCap: number, baseDivisor: number): number => {
  if (baseDivisor === 0) return INITIAL_INDEX;
  return currentConstituentMarketCap / baseDivisor;
};

// Calculate IDOL Popularity Index
export const calculateIdolIndex = (stocks: Stock[], baseDivisor: number): number => {
    const idolConstituents = stocks.filter(s => s.marketType === 'Idol' && s.isConstituent);
    const marketCap = idolConstituents.reduce((acc, s) => acc + (s.price * s.issuedShares), 0);
    
    if (baseDivisor === 0) return INITIAL_IDOL_INDEX;
    return marketCap / baseDivisor;
};

// Calculate AACO Index based on weighted performance of constituents
export const calculateAACOIndex = (indices: InternationalIndex[]): number => {
    let weightedChangeSum = 0;

    indices.forEach(idx => {
        const weight = AACO_WEIGHTS[idx.id];
        if (weight !== undefined) {
            const cumulativeChangePercent = (idx.price - idx.startPrice) / idx.startPrice;
            weightedChangeSum += (cumulativeChangePercent * weight);
        }
    });

    return INITIAL_AACO_INDEX * (1 + weightedChangeSum);
};

// Rebalancing Logic
export const performRebalance = (
  stocks: Stock[], 
  currentIndex: number
): { updatedStocks: Stock[], newDivisor: number, log: string } => {
  
  // 1. Main Market Rebalance (Top 25)
  const mainStocks = stocks.filter(s => s.marketType === 'Main');
  const sortedMain = [...mainStocks].sort((a, b) => b.accumulatedVolume - a.accumulatedVolume);
  const newMainConstituentIds = new Set(sortedMain.slice(0, 25).map(s => s.id));

  // 2. IDOL Market Rebalance (Top 12) - Handled but returns unified list
  const idolStocks = stocks.filter(s => s.marketType === 'Idol');
  const sortedIdol = [...idolStocks].sort((a, b) => b.accumulatedVolume - a.accumulatedVolume);
  const newIdolConstituentIds = new Set(sortedIdol.slice(0, 12).map(s => s.id));

  // Mark new constituents
  const updatedStocks = stocks.map(s => ({
    ...s,
    isConstituent: s.marketType === 'Main' ? newMainConstituentIds.has(s.id) : newIdolConstituentIds.has(s.id),
    accumulatedVolume: 0 // Reset accumulated volume for next period
  }));

  // Calculate Market Cap of the NEW set (Main Market Only for standard Divisor)
  const newMainSetMarketCap = calculateMarketCap(updatedStocks.filter(s => s.marketType === 'Main'), true);
  
  // Calculate new divisor: NewCap / OldIndex = NewDivisor
  const newDivisor = newMainSetMarketCap / currentIndex;

  return {
    updatedStocks,
    newDivisor,
    log: `權值股調整完成。基準除數已更新。`
  };
};

export const performIdolRebalance = (stocks: Stock[], currentIdolIndex: number): { newDivisor: number } => {
    const idolConstituents = stocks.filter(s => s.marketType === 'Idol' && s.isConstituent);
    const newCap = idolConstituents.reduce((acc, s) => acc + (s.price * s.issuedShares), 0);
    const newDivisor = newCap / currentIdolIndex;
    return { newDivisor };
};

// Simulate movement for futures
export const simulateFuturesMovement = (
    currentPrice: number, 
    spotChangePercent: number, 
    globalChangePercent: number
): number => {
    const wSpot = 0.6;    
    const wGlobal = 0.25; 
    const noise = randomFloat(-0.0015, 0.0015); 
    const compositeChange = (spotChangePercent * wSpot) + (globalChangePercent * wGlobal) + noise;
    return currentPrice * (1 + compositeChange);
};

// Simulate Exchange Rate (USD/CR)
export const simulateExchangeRate = (
    currentRate: number,
    marketChangePercent: number, 
    globalChangePercent: number 
): number => {
    const marketWeight = 0.20; 
    const globalWeight = 0.15; 
    const noise = randomFloat(-0.0005, 0.0005); 
    const expectedChangePercent = - (marketChangePercent * marketWeight) - (globalChangePercent * globalWeight) + noise;
    return currentRate * (1 + expectedChangePercent);
};

// Simulate International Indices
export const simulateInternationalIndices = (
    indices: InternationalIndex[], 
    currentTimeMinutes: number,
    day: number,
    time: string,
    shouldResetDaily: boolean = false
): { indices: InternationalIndex[], event: InternationalEvent | null, log: SimulationLog | null } => {
    
    const openIndicesIds = new Set<string>();
    
    indices.forEach(idx => {
         let isOpen = false;
        if (idx.openTime < idx.closeTime) {
            isOpen = currentTimeMinutes >= idx.openTime && currentTimeMinutes < idx.closeTime;
        } else {
            isOpen = currentTimeMinutes >= idx.openTime || currentTimeMinutes < idx.closeTime;
        }
        if (isOpen) openIndicesIds.add(idx.id);
    });

    let activeEvent: InternationalEvent | null = null;
    let logMessage: SimulationLog | null = null;
    const eventChance = Math.random();
    
    if (eventChance < 0.05 && openIndicesIds.size > 0) {
        const possibleEvents = RAW_INTERNATIONAL_EVENTS.filter(evt => {
            const idx = indices.find(i => i.name === evt.targetMarket);
            return idx && openIndicesIds.has(idx.id);
        });

        if (possibleEvents.length > 0) {
            const eventIdx = randomInt(0, possibleEvents.length - 1);
            activeEvent = possibleEvents[eventIdx];

            logMessage = {
                day,
                time,
                type: 'event',
                message: `[${activeEvent.targetMarket}] ${activeEvent.content} (${activeEvent.nature})`
            };
        }
    }

    const updatedIndices = indices.map(idx => {
        let newIdx = { ...idx };
        let currentStatus = idx.status;
        let currentStatusDays = idx.statusDaysLeft;
        let currentConsecutive = idx.consecutiveHighChangeDays;
        let currentHistory = [...idx.historyPrices];
        let dailyBase = idx.prevClose;
        let dailyVolume = idx.volume;
        let isStabilizing = idx.isStabilizing;

        if (shouldResetDaily) {
            dailyBase = idx.price; 
            dailyVolume = 0; 
            isStabilizing = false;

            currentHistory.unshift(idx.price);
            if (currentHistory.length > 5) currentHistory.pop();

            const closeChangePercent = (idx.price - idx.prevClose) / (idx.prevClose || 1);
            const absChange = Math.abs(closeChangePercent);

            if (absChange > 0.07) {
                currentConsecutive++;
            } else {
                currentConsecutive = 0;
            }

            let accumulatedChange = 0;
            if (currentHistory.length >= 5) {
                const price5DaysAgo = currentHistory[4];
                accumulatedChange = Math.abs((idx.price - price5DaysAgo) / price5DaysAgo);
            }

            if (currentStatus === 'Yahu') {
                currentStatusDays--;
                if (currentStatusDays <= 0) {
                    currentStatus = 'Normal'; 
                    currentConsecutive = 0; 
                }
            } else {
                if (currentConsecutive >= 3 || accumulatedChange > 0.30) {
                    currentStatus = 'Yahu';
                    currentStatusDays = 5; 
                    if (!logMessage) {
                         logMessage = {
                             day,
                             time,
                             type: 'system',
                             message: `[${idx.name}] 觸發牙壺機制 (連續波動或累積漲跌幅過大)，未來 5 日交易量減少 50%。`
                         };
                    }
                } 
                else {
                    currentStatus = 'Normal';
                }
            }
        }

        const isOpen = openIndicesIds.has(idx.id);

        if (!isOpen) {
            const closedChange = idx.price - dailyBase;
            const closedChangePercent = closedChange / (dailyBase || 1);

            return { 
                ...newIdx, 
                isOpen: false, 
                prevClose: dailyBase,
                change: closedChange,
                changePercent: closedChangePercent,
                volume: dailyVolume,
                status: currentStatus,
                statusDaysLeft: currentStatusDays,
                isStabilizing: isStabilizing,
                consecutiveHighChangeDays: currentConsecutive,
                historyPrices: currentHistory
            };
        }

        const currentChangePercent = (idx.price - dailyBase) / (dailyBase || 1);
        const cumulativeChangePercent = (idx.price - idx.startPrice) / idx.startPrice;
        const dampeningForce = currentChangePercent * -0.05; 

        if (!isStabilizing) {
             if (currentChangePercent < -0.05 || cumulativeChangePercent < -0.15) {
                 if (Math.random() > 0.3) {
                     isStabilizing = true;
                     if (!logMessage && !shouldResetDaily) {
                         logMessage = {
                             day,
                             time,
                             type: 'system',
                             message: `[${idx.name}] 指數跌幅過深 (觸發保障線)，該國啟動強制護盤機制 (Safeguard Mechanism)。`
                         };
                     }
                 }
             }
        }

        if (isStabilizing) {
            const safeIntraday = currentChangePercent > -0.02;
            const safeCumulative = cumulativeChangePercent > -0.12;
            if (safeIntraday && safeCumulative) {
                isStabilizing = false;
            }
        }

        const baseVol = randomFloat(-0.003, 0.003); 
        let percentChange = baseVol + dampeningForce;
        
        if (activeEvent && activeEvent.targetMarket === idx.name) {
             if (isStabilizing && activeEvent.impact < 0) {
             } else {
                 percentChange += activeEvent.impact;
             }
        }

        if (isStabilizing) {
            percentChange = randomFloat(0.003, 0.008); 
        }

        let newPrice = idx.price * (1 + percentChange);
        const totalChange = newPrice - dailyBase;
        const totalChangePercent = totalChange / (dailyBase || 1);

        if (currentStatus !== 'Yahu' && Math.abs(totalChangePercent) > 0.07) {
            if (currentStatus !== 'Fuwei') {
                 currentStatus = 'Fuwei';
                 if (!logMessage && !shouldResetDaily) { 
                     logMessage = {
                         day,
                         time,
                         type: 'system',
                         message: `[${idx.name}] 漲跌幅達 7%，啟動弗偉機制 (緩漲緩跌)，交易量減少 35%。`
                     };
                 }
            }
        }

        let tickVolume = randomInt(500, 5000); 
        if (currentStatus === 'Yahu') tickVolume = Math.floor(tickVolume * 0.50); 
        else if (currentStatus === 'Fuwei') tickVolume = Math.floor(tickVolume * 0.65); 
        tickVolume += Math.floor(Math.abs(percentChange) * 1000000);

        if (isStabilizing) {
            tickVolume = Math.floor(tickVolume * 2.0) + randomInt(10000, 20000); 
        }

        return {
            ...newIdx,
            isOpen: true,
            prevClose: dailyBase,
            price: newPrice,
            change: totalChange,
            changePercent: totalChangePercent,
            volume: dailyVolume + tickVolume,
            status: currentStatus,
            statusDaysLeft: currentStatusDays,
            isStabilizing: isStabilizing,
            consecutiveHighChangeDays: currentConsecutive,
            historyPrices: currentHistory
        };
    });

    return { indices: updatedIndices, event: activeEvent, log: logMessage };
};

// End of Day Status Update (Warning / Disposition)
export const updateDailyStatus = (stocks: Stock[]): Stock[] => {
  return stocks.map(stock => {
    // IDOL Specific Logic
    if (stock.marketType === 'Idol') {
        const absChange = Math.abs(stock.changePercent);
        
        // 1. High Volatility (> 6%) Tracking
        let highVolDays = stock.consecutiveHighVolatilityDays || 0;
        if (absChange > 0.06) highVolDays++;
        else highVolDays = 0;

        // 2. Circuit Breaker (> 10%) Tracking
        let cbDays = stock.consecutiveCircuitBreakerDays || 0;
        if (stock.circuitBreakerTriggered) cbDays++;
        else cbDays = 0;

        // 3. Slow Movement Status Countdown
        let slowDays = stock.slowMovementDaysLeft || 0;
        if (slowDays > 0) slowDays--;

        // Trigger Slow Movement (3 days duration)
        // Rule: 連2天超過6%漲跌幅 則進入緩漲跌機制3天
        // Rule: 連續兩天進入融斷機制 隔日進入緩慢機制 (Volume -60%)
        if (highVolDays >= 2 || cbDays >= 2) {
            slowDays = 3;
            // Reset counters usually after penalty applied, or keep them? 
            // "隔日進入" implies punishment starts. Let's reset counters to avoid extending it indefinitely unless triggered again.
            highVolDays = 0; 
            cbDays = 0;
        }

        return {
            ...stock,
            consecutiveHighVolatilityDays: highVolDays,
            consecutiveCircuitBreakerDays: cbDays,
            slowMovementDaysLeft: slowDays,
            circuitBreakerTriggered: false, // Reset trigger flag for new day
            circuitBreakerEndTime: undefined // Clear cooling off timer
        };
    }

    // Main Market Logic (Existing)
    const isAttention = Math.abs(stock.changePercent) > 0.07;
    let consecutiveWarningDays = stock.consecutiveWarningDays || 0;
    if (isAttention) {
        consecutiveWarningDays += 1;
    } else {
        consecutiveWarningDays = 0;
    }

    let dispositionDaysLeft = stock.dispositionDaysLeft || 0;
    if (dispositionDaysLeft > 0) {
        dispositionDaysLeft -= 1;
        consecutiveWarningDays = 0;
    } else if (consecutiveWarningDays >= 3) {
        dispositionDaysLeft = randomInt(3, 5);
        consecutiveWarningDays = 0; 
    }

    return {
        ...stock,
        consecutiveWarningDays,
        dispositionDaysLeft
    };
  });
};

export const calculateNextGreedIndex = (
    currentGreed: number,
    marketChangePercent: number, 
    globalChangePercent: number 
  ): number => {
     const gravity = (50 - currentGreed) * 0.15; 
     const marketImpact = marketChangePercent * 500;
     const globalImpact = globalChangePercent * 200;
     const noise = randomFloat(-2, 2);
     const randomFlux = randomFloat(-4, 4);

     let next = currentGreed + gravity + marketImpact + globalImpact + noise + randomFlux;
     return Math.max(1, Math.min(100, next));
};

export const processTick = (
  currentStocks: Stock[],
  day: number,
  timeString: string, // Changed from time
  resetVolume: boolean,
  marketStatus: MarketStatus,
  globalTrend: number = 0, 
  greedIndex: number = 50 
): { stocks: Stock[], event: MarketEvent | null, log: SimulationLog | null } => {
  
  // Parse current time to check IDOL hours
  const [hh, mm] = timeString.split(':').map(Number);
  const currentTimeMinutes = hh * 60 + mm;
  
  // IDOL Hours: 01:00 (60) to 23:00 (1380)
  const isIdolOpen = currentTimeMinutes >= 60 && currentTimeMinutes < 1380;
  
  const isTrial = marketStatus === 'Trial';

  // --- Factor 2: Random Events (News) ---
  const eventChance = Math.random();
  let activeEvent: MarketEvent | null = null;
  let activeIdolEvent: any | null = null;
  
  // Main Market Event
  if (!isTrial && marketStatus === 'Open' && eventChance < 0.05) { 
    const eventIdx = randomInt(0, RAW_EVENTS.length - 1);
    activeEvent = RAW_EVENTS[eventIdx];
  }

  // IDOL Market Event (Separate chance)
  if (isIdolOpen && Math.random() < 0.05) {
      const eventIdx = randomInt(0, RAW_IDOL_EVENTS.length - 1);
      activeIdolEvent = RAW_IDOL_EVENTS[eventIdx];
  }

  // Event Application Logic
  let logMessage: SimulationLog | null = null;
  let eventImpactMap: Record<string, number> = {};
  let idolEventImpactMap: Record<string, number> = {};

  if (activeEvent) {
    const isPositive = activeEvent.nature === EventNature.Positive;
    const magnitude = isPositive ? randomFloat(0.01, 0.03) : randomFloat(-0.03, -0.01);
    
    logMessage = {
      day,
      time: timeString,
      type: 'event',
      message: `[${activeEvent.nature}] ${activeEvent.content} (${activeEvent.scope})`
    };

    if (activeEvent.scope === EventScope.All) {
      currentStocks.filter(s => s.marketType === 'Main').forEach(s => eventImpactMap[s.id] = magnitude);
    } else if (activeEvent.scope === EventScope.Individual) {
      const mainStocks = currentStocks.filter(s => s.marketType === 'Main');
      if (mainStocks.length > 0) {
        const randomStock = mainStocks[randomInt(0, mainStocks.length - 1)];
        eventImpactMap[randomStock.id] = magnitude * 1.5; 
        logMessage.message += ` - 影響: ${randomStock.name}`;
      }
    } else if (activeEvent.scope === EventScope.Category) {
      const mainStocks = currentStocks.filter(s => s.marketType === 'Main');
      const categories = Array.from(new Set(mainStocks.map(s => s.category)));
      const targetCategory = categories[randomInt(0, categories.length - 1)];
      mainStocks.filter(s => s.category === targetCategory).forEach(s => {
        eventImpactMap[s.id] = magnitude;
      });
      logMessage.message += ` - 影響類股: ${targetCategory}`;
    }
  }

  // IDOL Event Logic
  if (activeIdolEvent) {
      const magnitude = activeIdolEvent.impact;
      
      // If no main log, create one, else append
      if (!logMessage) {
          logMessage = {
              day,
              time: timeString,
              type: 'idol',
              message: `[IDOL] ${activeIdolEvent.content} (${activeIdolEvent.nature === 'Positive' ? '利多' : '利空'})`
          };
      } else {
          // Main news takes precedence in UI log object return, but effects apply.
      }

      const idolStocks = currentStocks.filter(s => s.marketType === 'Idol');
      
      if (activeIdolEvent.scope === 'Personal') {
          // Find matching type/agency
          const candidates = idolStocks.filter(s => s.idolType?.includes(activeIdolEvent.targetType) && s.agency === activeIdolEvent.targetAgency);
          if (candidates.length > 0) {
              const target = candidates[randomInt(0, candidates.length - 1)];
              idolEventImpactMap[target.id] = magnitude;
              if (logMessage && logMessage.type === 'idol') logMessage.message += ` - 影響: ${target.name}`;
          }
      } else if (activeIdolEvent.scope === 'Agency') {
          idolStocks.filter(s => s.agency === activeIdolEvent.targetAgency).forEach(s => {
              idolEventImpactMap[s.id] = magnitude;
          });
           if (logMessage && logMessage.type === 'idol') logMessage.message += ` - 影響公司: ${activeIdolEvent.targetAgency}`;
      } else if (activeIdolEvent.scope === 'Market') {
          idolStocks.forEach(s => idolEventImpactMap[s.id] = magnitude);
      }
  }

  let greedVolMultiplier = 1.0;
  if (greedIndex > 75) greedVolMultiplier = 1.3;
  if (greedIndex < 25) greedVolMultiplier = 1.5; 
  if (greedIndex > 55 && greedIndex <= 75) greedVolMultiplier = 1.1;

  // 2. Process each stock with Multi-Factor Simulation
  const finalStocks = currentStocks.map(stock => {
    let newStock = { ...stock };
    
    // Check if stock market is open
    const isMainOpen = !isTrial && marketStatus === 'Open';
    const isStockIdol = stock.marketType === 'Idol';
    
    // If market closed for this stock type, skip update
    if (isStockIdol && !isIdolOpen) return stock;
    if (!isStockIdol && !isMainOpen && !isTrial) return stock; // Main stock closed

    // IDOL: Check Cooling Off Status
    if (isStockIdol && stock.circuitBreakerEndTime && currentTimeMinutes < stock.circuitBreakerEndTime) {
         // Trading Suspended: No volume, price frozen
         return stock;
    }

    let referencePrice = resetVolume ? stock.price : stock.lastPrice;
    
    // Limits (Main Market Only)
    const limitUp = referencePrice * 1.10;
    const limitDown = referencePrice * 0.90;

    let tickChangePercent = 0;
    let tickVolume = 0;
    let tickBuy = 0;
    let tickSell = 0;

    let newStochasticState = { ...stock.stochasticState };
    const dt_sim = 1 / 252 / 27; // Roughly 27 ticks per day

    const applyStochasticModel = (S: number, state: any) => {
      let nextS = S;
      let nextState = { ...state };
      if (!state || !state.model) return { S: S * (1 + randomFloat(-0.01, 0.01)), state };

      switch (state.model) {
        case 'GBM':
          nextS = simulateGBM(S, state.mu, state.sigma, dt_sim);
          break;
        case 'OU':
          nextS = simulateOU(S, state.theta, state.mu, state.sigma, dt_sim);
          break;
        case 'Merton':
          nextS = simulateMerton(S, state.mu, state.sigma, state.lambda, state.muJ, state.sigmaJ, dt_sim);
          break;
        case 'Heston':
          const heston = simulateHeston(S, state.v, state.mu, state.kappa, state.theta, state.xi, state.rho, dt_sim);
          nextS = heston.S;
          nextState.v = heston.v;
          break;
        case 'GARCH':
          const garch = simulateGARCH(S, state.sigma2, state.mu, state.omega, state.alpha, state.beta, dt_sim);
          nextS = garch.S;
          nextState.sigma2 = garch.sigma2;
          break;
        case 'RegimeSwitching':
          const rs = simulateRegimeSwitching(S, state.state, state.P, state.mus, state.sigmas, dt_sim);
          nextS = rs.S;
          nextState.state = rs.state;
          break;
        case 'Bates':
          const bates = simulateBates(S, state.v, state.mu, state.kappa, state.theta, state.xi, state.rho, state.lambda, state.muJ, state.sigmaJ, dt_sim);
          nextS = bates.S;
          nextState.v = bates.v;
          break;
        case 'Kou':
          nextS = simulateKou(S, state.mu, state.sigma, state.lambda, state.p_up, state.eta1, state.eta2, dt_sim);
          break;
        case 'Hawkes':
          const hawkes = simulateHawkes(S, state.mu, state.sigma, state.lambda, state.alpha, state.beta, state.jumpSize, dt_sim);
          nextS = hawkes.S;
          nextState.lambda = hawkes.lambda;
          break;
        case 'Hurst':
          const hurst = simulateHurst(S, state.mu, state.sigma, dt_sim, state.prevZ, state.H);
          nextS = hurst.S;
          nextState.prevZ = hurst.z;
          break;
        default:
          nextS = simulateGBM(S, 0, 0.02, dt_sim);
      }
      return { S: nextS, state: nextState };
    };

    const stochResult = applyStochasticModel(stock.price, newStochasticState);
    let stochChangePercent = (stochResult.S - stock.price) / stock.price;
    newStochasticState = stochResult.state;

    if (isStockIdol) {
        // --- IDOL Market Rules ---
        // Formula: Popularity (1%) + Simulation (Stochastic) + Event (2%)
        
        // 1. Popularity (1% max influence)
        const pop = stock.popularity || 80;
        const popularityBias = ((pop - 80) / 20) * 0.01; 

        // 2. Event (2% typical influence)
        const eventImpact = idolEventImpactMap[stock.id] || 0;

        // Combine
        tickChangePercent = popularityBias + stochChangePercent + eventImpact;

        // Apply "Slow Movement" Damping (Volatility reduced by 50%)
        if ((stock.slowMovementDaysLeft || 0) > 0) {
            tickChangePercent *= 0.5;
        }

        // Volume: Secondary Market (Low but volatile)
        const baseVolume = randomInt(50, 500); 
        const volatilityFactor = Math.abs(tickChangePercent) * 50000;
        tickVolume = Math.floor(baseVolume + volatilityFactor);

        // Apply "Slow Movement" Volume penalty (Volume -60%)
        if ((stock.slowMovementDaysLeft || 0) > 0) {
            tickVolume = Math.floor(tickVolume * 0.4);
        }
        
        const buyRatio = 0.5 + (tickChangePercent * 5); 
        tickBuy = Math.floor(tickVolume * Math.max(0.1, Math.min(0.9, buyRatio)));
        tickSell = tickVolume - tickBuy;

    } else {
        // --- Main Market Rules ---
        const randomEventsFactor = eventImpactMap[stock.id] || 0;
        const internationalFactor = globalTrend * 0.4;
        const greedBias = 0; 

        let finalStochChange = stochChangePercent;
        if (isTrial) {
            finalStochChange *= 1.5; // Increase volatility for trial
        }

        tickChangePercent = finalStochChange + randomEventsFactor + internationalFactor + greedBias;
        
        // Main Volume
        if (!isTrial) {
            const baseVolume = randomInt(20, 2000); 
            const volatilityFactor = Math.abs(tickChangePercent) * 500000; 
            const priceFactorVolume = (1000 / stock.price) * 50; 
            tickVolume = Math.floor((baseVolume + volatilityFactor + priceFactorVolume) * greedVolMultiplier);

            if (stock.dispositionDaysLeft > 0) {
                tickVolume = Math.floor(tickVolume * 0.65);
            }

            const strength = tickChangePercent * 100; 
            let buyRatio = 0.5 + (strength * 2); 
            if (greedIndex > 60) buyRatio += 0.03;
            if (greedIndex < 40) buyRatio -= 0.03;
            if (buyRatio > 0.95) buyRatio = 0.95;
            if (buyRatio < 0.05) buyRatio = 0.05;

            tickBuy = Math.floor(tickVolume * buyRatio);
            tickSell = tickVolume - tickBuy;
        }
    }

    let newPrice = stock.price * (1 + tickChangePercent);
    
    // Main Market Limits
    if (!isStockIdol) {
        if (newPrice > limitUp) newPrice = limitUp;
        if (newPrice < limitDown) newPrice = limitDown;
    }
    
    if (newPrice < 0.01) newPrice = 0.01;

    // IDOL Circuit Breaker Check (> 10%)
    if (isStockIdol && !stock.circuitBreakerTriggered) {
        const totalChangePercent = (newPrice - stock.lastPrice) / stock.lastPrice;
        if (Math.abs(totalChangePercent) > 0.10) {
            newStock.circuitBreakerTriggered = true;
            newStock.circuitBreakerEndTime = currentTimeMinutes + 120; // 2 hours pause
            
            // Clamp price to exactly 10% limit for this tick
            const clampDir = totalChangePercent > 0 ? 1 : -1;
            newPrice = stock.lastPrice * (1 + (0.10 * clampDir));

            logMessage = {
                day,
                time: timeString,
                type: 'idol',
                message: `[${stock.name}] 漲跌幅達 10%，觸發熔斷機制 (Circuit Breaker)，暫停交易 2 小時。`
            };
        }
    }

    const currentDayVolume = resetVolume ? 0 : stock.dayVolume;
    const currentBuy = resetVolume ? 0 : (stock.buyVolume || 0);
    const currentSell = resetVolume ? 0 : (stock.sellVolume || 0);

    return {
      ...newStock,
      price: newPrice,
      lastPrice: referencePrice, 
      change: newPrice - referencePrice,
      changePercent: (newPrice - referencePrice) / referencePrice,
      dayVolume: currentDayVolume + tickVolume,
      buyVolume: currentBuy + tickBuy,
      sellVolume: currentSell + tickSell,
      accumulatedVolume: stock.accumulatedVolume + tickVolume,
      stochasticState: newStochasticState,
    };
  });

  return { stocks: finalStocks, event: activeEvent || (logMessage?.type === 'idol' ? {id:'IDOL', scope:'Idol', nature:'Neutral', type:'Idol', content:''} : null), log: logMessage };
};

export const performDayCloseSplits = (
    stocks: Stock[], 
    indices: InternationalIndex[], 
    day: number, 
    time: string
): { updatedStocks: Stock[], updatedIndices: InternationalIndex[], logs: SimulationLog[] } => {
    
    // Check Daily - No Modulo Logic
    // if (day % SPLIT_PERIOD !== 0) { ... } // Removed

    const logs: SimulationLog[] = [];

    const updatedStocks = stocks.map(stock => {
        // Determine split eligibility
        let isEligible = false;
        
        if (stock.marketType === 'Idol') {
            // Idol: Split if price doubled from base (No minimum price threshold)
            if (stock.price / stock.lastSplitBasePrice >= 2) {
                isEligible = true;
            }
        } else {
            // Main: Split if price > 300 AND doubled
            if (stock.price >= 300 && (stock.price / stock.lastSplitBasePrice >= 2)) {
                isEligible = true;
            }
        }

        if (!isEligible) return stock;

        const multiple = stock.price / stock.lastSplitBasePrice;
        let ratio = Math.floor(multiple);
        if (ratio > 3) ratio = 3; 
        
        // Safety check for Main stocks
        if (stock.marketType !== 'Idol') {
             const predictedNewPrice = stock.price / ratio;
             if (predictedNewPrice < stock.initialPrice) return stock;
        }

        const oldPrice = stock.price;
        const newPrice = oldPrice / ratio;
        
        logs.push({
            day,
            time,
            type: 'split',
            message: `[${stock.name}] 觸發拆分規則 (Day ${day}, 倍數 ${multiple.toFixed(1)}x)。執行 1:${ratio} 拆分。前值: ${oldPrice.toFixed(2)} -> 後值: ${newPrice.toFixed(2)}`
        });

        return {
            ...stock,
            price: newPrice,
            issuedShares: stock.issuedShares * ratio,
            lastSplitBasePrice: newPrice, 
            lastPrice: stock.lastPrice / ratio, 
            splitHistory: [...stock.splitHistory, {
                date: `Day ${day} ${time}`,
                beforePrice: oldPrice,
                afterPrice: newPrice,
                ratio: `1:${ratio}`,
                type: 'Stock Split' as const
            }]
        };
    });

    const updatedIndices = indices.map(idx => {
        if (idx.price < 300) return idx;
        const multiple = idx.price / idx.lastSplitBasePrice;
        if (multiple < 2) return idx;

        let ratio = Math.floor(multiple);
        if (ratio > 3) ratio = 3;

        const oldPrice = idx.price;
        const newPrice = oldPrice / ratio;

        logs.push({
            day,
            time,
            type: 'split',
            message: `[${idx.name}] 指數觸發調整規則 (Day ${day}, 倍數 ${multiple.toFixed(1)}x)。執行 1:${ratio} 拆分。`
        });

        return {
            ...idx,
            price: newPrice,
            prevClose: idx.prevClose / ratio,
            startPrice: idx.startPrice / ratio, 
            issuedShares: idx.issuedShares * ratio,
            lastSplitBasePrice: newPrice,
            splitHistory: [...idx.splitHistory, {
                date: `Day ${day} ${time}`,
                beforePrice: oldPrice,
                afterPrice: newPrice,
                ratio: `1:${ratio}`,
                type: 'Index Adjustment' as const
            }]
        };
    });

    return { updatedStocks, updatedIndices, logs };
};
