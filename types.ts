
export interface SplitRecord {
  date: string; // Day X HH:MM
  beforePrice: number;
  afterPrice: number;
  ratio: string; // e.g., "1:2"
  type: 'Stock Split' | 'Index Adjustment';
}

export interface Stock {
  id: string;
  name: string;
  category: string;
  price: number;
  issuedShares: number;
  eps: number;
  // Simulation specific fields
  lastPrice: number; // Reference price (Yesterday Close)
  initialPrice: number; // New: Original Price at Simulation Start (Floor for Splits)
  change: number;
  changePercent: number;
  dayVolume: number;
  buyVolume: number; // New: Aggregated Buy Volume
  sellVolume: number; // New: Aggregated Sell Volume
  accumulatedVolume: number; // For 5-day rebalancing logic
  isConstituent: boolean;
  consecutiveWarningDays: number; // For tracking 3-day warning (>7%)
  dispositionDaysLeft: number; // Days remaining in disposition (Volume reduction)
  
  // Split Mechanism
  splitHistory: SplitRecord[];
  lastSplitBasePrice: number; // Reference to trigger next split (usually initialized to start price or post-split price)

  // IDOL Specific Fields
  marketType?: 'Main' | 'Idol';
  agency?: string;
  idolType?: string;
  popularity?: number; // Base stat for price movement
  
  // IDOL Mechanisms
  consecutiveHighVolatilityDays?: number; // Track days with > 6% change
  slowMovementDaysLeft?: number; // Slow movement mechanism (Volume -60%)
  circuitBreakerTriggered?: boolean; // If triggered today
  circuitBreakerEndTime?: number; // Minute of day when trading resumes
  consecutiveCircuitBreakerDays?: number; // Track consecutive days of circuit breaker
  stochasticState?: any; // State for advanced stochastic models
}

export enum EventScope {
  All = '全體',
  Individual = '個股',
  Category = '類股',
}

export enum EventNature {
  Positive = '利多',
  Negative = '利空',
}

export interface MarketEvent {
  id: string;
  scope: string; // EventScope string from raw data
  nature: string; // EventNature string from raw data
  type: string;
  content: string;
}

export interface IdolEvent {
  id: string;
  targetType: string; // e.g. 演員, 歌手
  targetAgency: string; // e.g. MU, RCCF, 718
  scope: 'Personal' | 'Agency' | 'Market';
  nature: 'Positive' | 'Negative';
  impact: number; // Percentage impact (e.g. 0.03 for 3%)
  content: string;
}

export interface InternationalEvent {
  id: string;
  targetMarket: string;
  scope: string;
  nature: string;
  rarity: string;
  impact: number;
  content: string;
}

export interface IndexPoint {
  day: number;
  time: string;
  value: number;
}

export interface PricePoint {
  label: string; // Time (HH:MM) or Day (D1, D2...)
  value: number;
}

export interface StockHistory {
  intraday: PricePoint[]; // Current day minute data
  daily: PricePoint[];    // Daily closing data
}

export interface SimulationLog {
  day: number;
  time: string;
  message: string;
  type: 'event' | 'system' | 'rebalance' | 'split' | 'idol';
}

export interface MarketState {
  day: number;
  index: number;
  baseDivisor: number; // The magic number to keep index continuous
  isPlaying: boolean;
  speed: number;
}

export interface InternationalIndex {
  id: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  isOpen: boolean;
  
  // Daily reset reference
  prevClose: number; 

  // Config fields
  startPrice: number; // Original simulation start price (for AACO continuous calc)
  openTime: number; // minutes from 00:00
  closeTime: number; // minutes from 00:00

  // New Mechanism Fields
  volume: number; // Simulated daily volume
  status: 'Normal' | 'Fuwei' | 'Yahu'; // Normal, 弗偉 (Slow), 牙壺 (Disposition)
  statusDaysLeft: number; // Countdown for Yahu mechanism
  isStabilizing: boolean; // New: National Stabilization Fund active
  
  // Tracking for triggers
  consecutiveHighChangeDays: number; // Track > 7% closes
  historyPrices: number[]; // Last 5 days closing prices for 30% check
  
  // Split Mechanism
  issuedShares: number; // Virtual shares for Index to simulate holdings
  splitHistory: SplitRecord[];
  lastSplitBasePrice: number;
}

export interface SectorIndex {
  id: string; // Category Name (e.g., '電子股')
  name: string;
  price: number; // Base 1000
  prevClose: number;
  change: number;
  changePercent: number;
  volume: number; // Aggregated volume
  buyVolume: number; // New
  sellVolume: number; // New
}

export type SessionType = 'Day' | 'Night';

export type MarketStatus = 'Trial' | 'Open' | 'Closed';
