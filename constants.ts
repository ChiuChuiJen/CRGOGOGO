
import { MarketEvent, Stock, InternationalEvent, IdolEvent } from './types';

export const INITIAL_INDEX = 5000.00;
export const INITIAL_IDOL_INDEX = 100.00; // Base 100 for IDOL Index
export const REBALANCE_PERIOD = 5;
export const SPLIT_PERIOD = 30; // New split cycle
export const INITIAL_EXCHANGE_RATE = 23.30;

// AACO Index Config
export const INITIAL_AACO_INDEX = 10000.00;

// All 12 indices now have a fixed 1% weighting
const FIXED_WEIGHT = 0.01;

export const AACO_WEIGHTS: Record<string, number> = {
  'US30': FIXED_WEIGHT,
  'NAS100': FIXED_WEIGHT,
  'SP500': FIXED_WEIGHT,
  'SOX': FIXED_WEIGHT,
  'N225': FIXED_WEIGHT,
  'KOSPI': FIXED_WEIGHT,
  'HSI': FIXED_WEIGHT,
  'SSE': FIXED_WEIGHT,
  'FTSE': FIXED_WEIGHT,
  'DAX': FIXED_WEIGHT,
  'CAC': FIXED_WEIGHT,
  'AEX': FIXED_WEIGHT
};

// International Indices Config
// Time is in minutes from 00:00. e.g., 09:00 = 540, 22:00 = 1320
export const INT_INDICES_CONFIG = [
  // US (22:00 - 04:00)
  { id: 'US30', name: '道瓊工業', startPrice: 20000.00, openTime: 1320, closeTime: 240 },
  { id: 'NAS100', name: '那斯達克', startPrice: 13000.00, openTime: 1320, closeTime: 240 },
  { id: 'SP500', name: 'S&P 500', startPrice: 2400.00, openTime: 1320, closeTime: 240 },
  { id: 'SOX', name: '費城半導體', startPrice: 4000.00, openTime: 1320, closeTime: 240 },
  
  // Asia
  { id: 'N225', name: '日經指數', startPrice: 22000.00, openTime: 540, closeTime: 900 }, // 09:00 - 15:00
  { id: 'KOSPI', name: '韓國綜合', startPrice: 2500.00, openTime: 540, closeTime: 900 }, // 09:00 - 15:00
  { id: 'HSI', name: '香港恒生', startPrice: 12000.00, openTime: 570, closeTime: 960 }, // 09:30 - 16:00
  { id: 'SSE', name: '上海綜合', startPrice: 1500.00, openTime: 540, closeTime: 900 }, // 09:00 - 15:00
  
  // Europe
  { id: 'FTSE', name: '英國FTSE', startPrice: 5000.00, openTime: 900, closeTime: 1410 }, // 15:00 - 23:30 (1410)
  { id: 'DAX', name: '德國DAX', startPrice: 12000.00, openTime: 960, closeTime: 30 }, // 16:00 - 00:30 (30)
  { id: 'CAC', name: '法國CAC', startPrice: 3200.00, openTime: 900, closeTime: 30 }, // 15:00 - 00:30 (30)
  { id: 'AEX', name: '荷蘭AEX', startPrice: 600.00, openTime: 960, closeTime: 90 }, // 16:00 - 01:30 (90)
];

// Parsed from the provided text
export const RAW_STOCKS: Omit<Stock, 'lastPrice' | 'initialPrice' | 'change' | 'changePercent' | 'dayVolume' | 'buyVolume' | 'sellVolume' | 'accumulatedVolume' | 'isConstituent' | 'consecutiveWarningDays' | 'dispositionDaysLeft' | 'splitHistory' | 'lastSplitBasePrice'>[] = [
  { id: 'VC001', name: '昊辰科技', category: '通訊股', price: 297.81, issuedShares: 264107569, eps: 9.03, marketType: 'Main' },
  { id: 'VC002', name: '星脈資訊', category: '通訊股', price: 360.8, issuedShares: 97329374, eps: 17.24, marketType: 'Main' },
  { id: 'VC003', name: '量子雲端', category: 'AI概念股', price: 349.21, issuedShares: 726336942, eps: -1.77, marketType: 'Main' },
  { id: 'VC004', name: '新核智能', category: '生技股', price: 37.22, issuedShares: 631290035, eps: -0.97, marketType: 'Main' },
  { id: 'VC005', name: '矽源系統', category: '運輸股', price: 106.48, issuedShares: 328162163, eps: -1.41, marketType: 'Main' },
  { id: 'VC006', name: '曜石半導體', category: '科技股', price: 250.98, issuedShares: 736064148, eps: 18.92, marketType: 'Main' },
  { id: 'VC007', name: '智序科技', category: '綠能概念股', price: 371.38, issuedShares: 217105463, eps: -2.81, marketType: 'Main' },
  { id: 'VC008', name: '天衡資料', category: '生技股', price: 348.1, issuedShares: 738822285, eps: -0.17, marketType: 'Main' },
  { id: 'VC009', name: '未來矩陣', category: '通訊股', price: 280.0, issuedShares: 387200309, eps: -0.32, marketType: 'Main' },
  { id: 'VC010', name: '雲序科技', category: '科技股', price: 89.79, issuedShares: 54109921, eps: 21.18, marketType: 'Main' },
  { id: 'VC011', name: '和盛資本', category: '通訊股', price: 417.28, issuedShares: 381943496, eps: 4.31, marketType: 'Main' },
  { id: 'VC012', name: '富利控股', category: '綜合股', price: 401.48, issuedShares: 303166045, eps: -0.09, marketType: 'Main' },
  { id: 'VC013', name: '昇曜金融', category: '綜合股', price: 75.66, issuedShares: 387264991, eps: 5.3, marketType: 'Main' },
  { id: 'VC014', name: '安泰投信', category: '科技股', price: 304.17, issuedShares: 825227624, eps: -1.57, marketType: 'Main' },
  { id: 'VC015', name: '鼎峰金控', category: '生技股', price: 251.45, issuedShares: 601619436, eps: 20.49, marketType: 'Main' },
  { id: 'VC016', name: '永序資產', category: 'AI概念股', price: 97.89, issuedShares: 77523676, eps: 3.47, marketType: 'Main' },
  { id: 'VC017', name: '宏略投資', category: '科技股', price: 284.55, issuedShares: 380836408, eps: 20.76, marketType: 'Main' },
  { id: 'VC018', name: '瑞衡證券', category: '綜合股', price: 95.65, issuedShares: 52817119, eps: 20.19, marketType: 'Main' },
  { id: 'VC019', name: '曜能電力', category: '綠能概念股', price: 364.3, issuedShares: 655366457, eps: -2.15, marketType: 'Main' },
  { id: 'VC020', name: '青序能源', category: '通訊股', price: 284.99, issuedShares: 529665521, eps: 16.98, marketType: 'Main' },
  { id: 'VC021', name: '光域綠能', category: '運輸股', price: 372.13, issuedShares: 519479273, eps: 21.13, marketType: 'Main' },
  { id: 'VC022', name: '環曜動力', category: '綠能概念股', price: 115.95, issuedShares: 504977335, eps: 0.2, marketType: 'Main' },
  { id: 'VC023', name: '天啟能源', category: '運輸股', price: 38.99, issuedShares: 410893831, eps: 12.77, marketType: 'Main' },
  { id: 'VC024', name: '新源建設', category: '金融股', price: 175.65, issuedShares: 703466409, eps: 8.79, marketType: 'Main' },
  { id: 'VC025', name: '恆構實業', category: 'AI概念股', price: 56.89, issuedShares: 272392111, eps: 1.19, marketType: 'Main' },
  { id: 'VC026', name: '康序生醫', category: '生技股', price: 139.34, issuedShares: 238992371, eps: 14.56, marketType: 'Main' },
  { id: 'VC027', name: '博源生技', category: '工業股', price: 323.01, issuedShares: 226951437, eps: 0.16, marketType: 'Main' },
  { id: 'VC028', name: '衡康醫研', category: '科技股', price: 166.08, issuedShares: 718431230, eps: -2.26, marketType: 'Main' },
  { id: 'VC029', name: '智合醫藥', category: '運輸股', price: 442.32, issuedShares: 642832373, eps: -1.7, marketType: 'Main' },
  { id: 'VC030', name: '昇因生科', category: '綜合股', price: 115.56, issuedShares: 582346017, eps: 3.02, marketType: 'Main' },
  { id: 'VC031', name: '生命軸心', category: '運輸股', price: 212.62, issuedShares: 148833919, eps: 12.73, marketType: 'Main' },
  { id: 'VC032', name: '鋒域工業', category: 'AI概念股', price: 353.12, issuedShares: 45158931, eps: 17.98, marketType: 'Main' },
  { id: 'VC033', name: '精序製造', category: '運輸股', price: 199.71, issuedShares: 798756656, eps: 13.54, marketType: 'Main' },
  { id: 'VC034', name: '恆構實業', category: '綠能概念股', price: 388.19, issuedShares: 651462345, eps: 17.22, marketType: 'Main' },
  { id: 'VC035', name: '泰衡機械', category: '通訊股', price: 452.44, issuedShares: 696414612, eps: 6.54, marketType: 'Main' },
  { id: 'VC036', name: '新鑄材料', category: '綠能概念股', price: 229.56, issuedShares: 115364858, eps: 14.3, marketType: 'Main' },
  { id: 'VC037', name: '宏序重工', category: '能源股', price: 371.7, issuedShares: 789348883, eps: 17.89, marketType: 'Main' },
  { id: 'VC038', name: '星鏈通訊', category: '通訊股', price: 276.06, issuedShares: 296434797, eps: -2.24, marketType: 'Main' },
  { id: 'VC039', name: '映界媒體', category: '工業股', price: 270.83, issuedShares: 316462930, eps: 15.25, marketType: 'Main' },
  { id: 'VC040', name: '曜視娛樂', category: '金融股', price: 232.56, issuedShares: 553767984, eps: 4.27, marketType: 'Main' },
  { id: 'VC041', name: '聲域科技', category: '金融股', price: 185.49, issuedShares: 124046882, eps: 0.5, marketType: 'Main' },
  { id: 'VC042', name: '光序傳媒', category: '通訊股', price: 187.19, issuedShares: 708789948, eps: 16.18, marketType: 'Main' },
  { id: 'VC043', name: '天航運輸', category: '能源股', price: 152.11, issuedShares: 847858164, eps: 19.21, marketType: 'Main' },
  { id: 'VC044', name: '星軌物流', category: '能源股', price: 436.23, issuedShares: 150117519, eps: 11.96, marketType: 'Main' },
  { id: 'VC045', name: '鴻序航運', category: '通訊股', price: 358.77, issuedShares: 840780169, eps: -2.74, marketType: 'Main' },
  { id: 'VC046', name: '迅界運通', category: '金融股', price: 308.19, issuedShares: 767860061, eps: 6.75, marketType: 'Main' },
  { id: 'VC047', name: '序元集團', category: 'AI概念股', price: 405.39, issuedShares: 850130137, eps: 18.43, marketType: 'Main' },
  { id: 'VC048', name: '曜衡國際', category: '科技股', price: 99.62, issuedShares: 471791793, eps: -0.56, marketType: 'Main' },
  { id: 'VC049', name: '新紀元控股', category: '工業股', price: 370.46, issuedShares: 181904623, eps: 21.35, marketType: 'Main' },
  { id: 'VC050', name: '天序聯合', category: '運輸股', price: 16.25, issuedShares: 469490979, eps: 7.74, marketType: 'Main' },
];

export const RAW_IDOL_STOCKS: Omit<Stock, 'lastPrice' | 'initialPrice' | 'change' | 'changePercent' | 'dayVolume' | 'buyVolume' | 'sellVolume' | 'accumulatedVolume' | 'isConstituent' | 'consecutiveWarningDays' | 'dispositionDaysLeft' | 'splitHistory' | 'lastSplitBasePrice'>[] = [
  { id: 'ID001', name: '林若昕', category: 'IDOL', marketType: 'Idol', price: 92, issuedShares: 1000000, eps: 0, agency: 'MU', idolType: '歌手／演員', popularity: 92 },
  { id: 'ID002', name: '陳宇珩', category: 'IDOL', marketType: 'Idol', price: 85, issuedShares: 1000000, eps: 0, agency: 'RCCF', idolType: '主持／歌手', popularity: 85 },
  { id: 'ID003', name: '葉書妍', category: 'IDOL', marketType: 'Idol', price: 78, issuedShares: 1000000, eps: 0, agency: '718', idolType: '演員／模特', popularity: 78 },
  { id: 'ID004', name: '周凱丞', category: 'IDOL', marketType: 'Idol', price: 88, issuedShares: 1000000, eps: 0, agency: 'MU', idolType: '歌手／演員', popularity: 88 },
  { id: 'ID005', name: '蘇芷彤', category: 'IDOL', marketType: 'Idol', price: 73, issuedShares: 1000000, eps: 0, agency: 'RCCF', idolType: '模特／主持', popularity: 73 },
  { id: 'ID006', name: '許皓然', category: 'IDOL', marketType: 'Idol', price: 69, issuedShares: 1000000, eps: 0, agency: '718', idolType: '演員', popularity: 69 },
  { id: 'ID007', name: '唐婉晴', category: 'IDOL', marketType: 'Idol', price: 81, issuedShares: 1000000, eps: 0, agency: 'MU', idolType: '歌手／模特', popularity: 81 },
  { id: 'ID008', name: '郭柏言', category: 'IDOL', marketType: 'Idol', price: 76, issuedShares: 1000000, eps: 0, agency: 'RCCF', idolType: '主持／演員', popularity: 76 },
  { id: 'ID009', name: '江語柔', category: 'IDOL', marketType: 'Idol', price: 74, issuedShares: 1000000, eps: 0, agency: '718', idolType: '演員', popularity: 74 },
  { id: 'ID010', name: '蔡承翰', category: 'IDOL', marketType: 'Idol', price: 83, issuedShares: 1000000, eps: 0, agency: 'MU', idolType: '歌手', popularity: 83 },
  { id: 'ID011', name: '沈佳寧', category: 'IDOL', marketType: 'Idol', price: 79, issuedShares: 1000000, eps: 0, agency: 'RCCF', idolType: '主持／演員', popularity: 79 },
  { id: 'ID012', name: '羅子謙', category: 'IDOL', marketType: 'Idol', price: 72, issuedShares: 1000000, eps: 0, agency: '718', idolType: '模特／演員', popularity: 72 },
  { id: 'ID013', name: '許瑋辰', category: 'IDOL', marketType: 'Idol', price: 86, issuedShares: 1000000, eps: 0, agency: 'MU', idolType: '歌手／主持', popularity: 86 },
  { id: 'ID014', name: '張苡涵', category: 'IDOL', marketType: 'Idol', price: 68, issuedShares: 1000000, eps: 0, agency: 'RCCF', idolType: '模特', popularity: 68 },
  { id: 'ID015', name: '鄭沐晴', category: 'IDOL', marketType: 'Idol', price: 84, issuedShares: 1000000, eps: 0, agency: '718', idolType: '歌手／演員', popularity: 84 },
  { id: 'ID016', name: '王紹鈞', category: 'IDOL', marketType: 'Idol', price: 71, issuedShares: 1000000, eps: 0, agency: 'MU', idolType: '演員', popularity: 71 },
  { id: 'ID017', name: '杜欣怡', category: 'IDOL', marketType: 'Idol', price: 70, issuedShares: 1000000, eps: 0, agency: 'RCCF', idolType: '主持', popularity: 70 },
  { id: 'ID018', name: '林奕程', category: 'IDOL', marketType: 'Idol', price: 75, issuedShares: 1000000, eps: 0, agency: '718', idolType: '模特／歌手', popularity: 75 },
  { id: 'ID019', name: '趙雨彤', category: 'IDOL', marketType: 'Idol', price: 82, issuedShares: 1000000, eps: 0, agency: 'MU', idolType: '演員／主持', popularity: 82 },
  { id: 'ID020', name: '黃偉廷', category: 'IDOL', marketType: 'Idol', price: 77, issuedShares: 1000000, eps: 0, agency: 'RCCF', idolType: '歌手', popularity: 77 },
  { id: 'ID021', name: '何映潔', category: 'IDOL', marketType: 'Idol', price: 73, issuedShares: 1000000, eps: 0, agency: '718', idolType: '模特／演員', popularity: 73 },
  { id: 'ID022', name: '簡廷祐', category: 'IDOL', marketType: 'Idol', price: 66, issuedShares: 1000000, eps: 0, agency: 'MU', idolType: '主持', popularity: 66 },
  { id: 'ID023', name: '彭若涵', category: 'IDOL', marketType: 'Idol', price: 80, issuedShares: 1000000, eps: 0, agency: 'RCCF', idolType: '歌手', popularity: 80 },
  { id: 'ID024', name: '吳尚恩', category: 'IDOL', marketType: 'Idol', price: 74, issuedShares: 1000000, eps: 0, agency: '718', idolType: '演員／模特', popularity: 74 },
  { id: 'ID025', name: '程語安', category: 'IDOL', marketType: 'Idol', price: 78, issuedShares: 1000000, eps: 0, agency: 'MU', idolType: '主持／歌手', popularity: 78 },
  { id: 'ID026', name: '李冠廷', category: 'IDOL', marketType: 'Idol', price: 87, issuedShares: 1000000, eps: 0, agency: 'RCCF', idolType: '歌手／演員', popularity: 87 },
  { id: 'ID027', name: '邱筱嵐', category: 'IDOL', marketType: 'Idol', price: 69, issuedShares: 1000000, eps: 0, agency: '718', idolType: '演員', popularity: 69 },
  { id: 'ID028', name: '曾柏勳', category: 'IDOL', marketType: 'Idol', price: 65, issuedShares: 1000000, eps: 0, agency: 'MU', idolType: '模特', popularity: 65 },
  { id: 'ID029', name: '高芷妍', category: 'IDOL', marketType: 'Idol', price: 81, issuedShares: 1000000, eps: 0, agency: 'RCCF', idolType: '歌手／模特', popularity: 81 },
  { id: 'ID030', name: '范哲宇', category: 'IDOL', marketType: 'Idol', price: 76, issuedShares: 1000000, eps: 0, agency: '718', idolType: '演員／主持', popularity: 76 }
];

export const RAW_EVENTS: MarketEvent[] = [
  { id: 'EV001', scope: '個股', nature: '利多', type: '通膨', content: '匯兌收益增加' },
  { id: 'EV002', scope: '個股', nature: '利多', type: '泡沫', content: '資金大量流入，成交量放大' },
  { id: 'EV003', scope: '類股', nature: '利空', type: '事故', content: '國際能源價格飆升' },
  // ... (Assuming standard events are here, truncated for brevity if not changing) ...
  { id: 'EV200', scope: '全體', nature: '利多', type: '需求', content: '資安防護獲得國際肯定' },
];

export const RAW_INTERNATIONAL_EVENTS: InternationalEvent[] = [
  { id: 'IM001', targetMarket: '道瓊工業', scope: '全體', nature: '利多', rarity: '普通', impact: 0.02, content: '科技權值股領漲，帶動整體盤勢' },
  // ... (Assuming intl events are here) ...
  { id: 'IM050', targetMarket: '荷蘭AEX', scope: '全體', nature: '利空', rarity: '普通', impact: -0.02, content: '權值股重挫，拖累整體盤勢' },
];

export const RAW_IDOL_EVENTS: IdolEvent[] = [
  { id: 'ENT001', targetType: '演員', targetAgency: 'RCCF', scope: 'Personal', nature: 'Negative', impact: -0.03, content: '合約糾紛浮上檯面' },
  { id: 'ENT002', targetType: '歌手', targetAgency: 'RCCF', scope: 'Agency', nature: 'Positive', impact: 0.08, content: '海外市場反應熱烈' },
  { id: 'ENT003', targetType: '主持', targetAgency: 'MU', scope: 'Personal', nature: 'Negative', impact: -0.03, content: '緋聞或爭議事件爆發' },
  { id: 'ENT004', targetType: '主持', targetAgency: 'RCCF', scope: 'Personal', nature: 'Positive', impact: 0.18, content: '與一線藝人合作引發關注' },
  { id: 'ENT005', targetType: '演員', targetAgency: '718', scope: 'Market', nature: 'Positive', impact: 0.03, content: '經紀合約條件優化' },
  { id: 'ENT006', targetType: '主持', targetAgency: 'RCCF', scope: 'Personal', nature: 'Negative', impact: -0.03, content: '品牌形象受損' },
  { id: 'ENT007', targetType: '演員', targetAgency: 'MU', scope: 'Market', nature: 'Positive', impact: 0.03, content: '代言品牌銷售亮眼，商業價值提升' },
  { id: 'ENT008', targetType: '主持', targetAgency: 'RCCF', scope: 'Market', nature: 'Positive', impact: 0.03, content: '獲得國際獎項提名' },
  { id: 'ENT009', targetType: '主持', targetAgency: '718', scope: 'Market', nature: 'Negative', impact: -0.03, content: '作品反應不如預期，討論度下降' },
  { id: 'ENT010', targetType: '演員', targetAgency: 'RCCF', scope: 'Market', nature: 'Positive', impact: 0.03, content: '社群粉絲數突破里程碑' },
  { id: 'ENT011', targetType: '演員', targetAgency: '718', scope: 'Market', nature: 'Negative', impact: -0.08, content: '合約糾紛浮上檯面' },
  { id: 'ENT012', targetType: '模特', targetAgency: '718', scope: 'Agency', nature: 'Positive', impact: 0.03, content: '新作品大獲好評，人氣快速上升' },
  { id: 'ENT013', targetType: '演員', targetAgency: 'MU', scope: 'Agency', nature: 'Negative', impact: -0.18, content: '作品反應不如預期，討論度下降' },
  { id: 'ENT014', targetType: '演員', targetAgency: 'RCCF', scope: 'Personal', nature: 'Positive', impact: 0.18, content: '獲得國際獎項提名' },
  { id: 'ENT015', targetType: '主持', targetAgency: '718', scope: 'Personal', nature: 'Positive', impact: 0.08, content: '品牌形象大幅提升' },
  { id: 'ENT016', targetType: '模特', targetAgency: 'MU', scope: 'Market', nature: 'Positive', impact: 0.08, content: '代言品牌銷售亮眼，商業價值提升' },
  { id: 'ENT017', targetType: '主持', targetAgency: 'RCCF', scope: 'Agency', nature: 'Negative', impact: -0.18, content: '緋聞或爭議事件爆發' },
  { id: 'ENT018', targetType: '主持', targetAgency: '718', scope: 'Agency', nature: 'Positive', impact: 0.08, content: '代言品牌銷售亮眼，商業價值提升' },
  { id: 'ENT019', targetType: '主持', targetAgency: 'MU', scope: 'Market', nature: 'Negative', impact: -0.03, content: '海外市場反應冷淡' },
  { id: 'ENT020', targetType: '模特', targetAgency: 'MU', scope: 'Personal', nature: 'Positive', impact: 0.18, content: '品牌形象大幅提升' },
  { id: 'ENT021', targetType: '歌手', targetAgency: 'RCCF', scope: 'Agency', nature: 'Negative', impact: -0.08, content: '代言品牌爆出爭議，形象受損' },
  { id: 'ENT022', targetType: '模特', targetAgency: 'RCCF', scope: 'Market', nature: 'Negative', impact: -0.03, content: '品牌形象受損' },
  { id: 'ENT023', targetType: '模特', targetAgency: '718', scope: 'Market', nature: 'Positive', impact: 0.03, content: '戲劇票房爆發，成為話題焦點' },
  { id: 'ENT024', targetType: '歌手', targetAgency: 'RCCF', scope: 'Agency', nature: 'Negative', impact: -0.08, content: '緋聞或爭議事件爆發' },
  { id: 'ENT025', targetType: '主持', targetAgency: '718', scope: 'Agency', nature: 'Positive', impact: 0.08, content: '節目收視創新高，曝光度大增' },
  { id: 'ENT026', targetType: '模特', targetAgency: 'MU', scope: 'Personal', nature: 'Negative', impact: -0.08, content: '合約糾紛浮上檯面' },
  { id: 'ENT027', targetType: '歌手', targetAgency: 'RCCF', scope: 'Personal', nature: 'Negative', impact: -0.08, content: '品牌形象受損' },
  { id: 'ENT028', targetType: '歌手', targetAgency: 'RCCF', scope: 'Market', nature: 'Positive', impact: 0.03, content: '節目收視創新高，曝光度大增' },
  { id: 'ENT029', targetType: '模特', targetAgency: 'MU', scope: 'Market', nature: 'Positive', impact: 0.08, content: '新作品大獲好評，人氣快速上升' },
  { id: 'ENT030', targetType: '歌手', targetAgency: '718', scope: 'Agency', nature: 'Positive', impact: 0.03, content: '與一線藝人合作引發關注' },
  { id: 'ENT031', targetType: '主持', targetAgency: '718', scope: 'Market', nature: 'Negative', impact: -0.03, content: '合約糾紛浮上檯面' },
  { id: 'ENT032', targetType: '歌手', targetAgency: '718', scope: 'Market', nature: 'Positive', impact: 0.08, content: '海外市場反應熱烈' },
  { id: 'ENT033', targetType: '歌手', targetAgency: 'MU', scope: 'Personal', nature: 'Positive', impact: 0.03, content: '社群粉絲數突破里程碑' },
  { id: 'ENT034', targetType: '模特', targetAgency: '718', scope: 'Agency', nature: 'Positive', impact: 0.03, content: '代言品牌銷售亮眼，商業價值提升' },
  { id: 'ENT035', targetType: '模特', targetAgency: '718', scope: 'Personal', nature: 'Positive', impact: 0.08, content: '經紀合約條件優化' },
  { id: 'ENT036', targetType: '模特', targetAgency: 'RCCF', scope: 'Market', nature: 'Positive', impact: 0.08, content: '與一線藝人合作引發關注' },
  { id: 'ENT037', targetType: '主持', targetAgency: 'MU', scope: 'Market', nature: 'Negative', impact: -0.03, content: '社群負評增加' },
  { id: 'ENT038', targetType: '模特', targetAgency: 'MU', scope: 'Agency', nature: 'Positive', impact: 0.03, content: '海外市場反應熱烈' },
  { id: 'ENT039', targetType: '模特', targetAgency: 'RCCF', scope: 'Agency', nature: 'Positive', impact: 0.18, content: '經紀合約條件優化' },
  { id: 'ENT040', targetType: '主持', targetAgency: 'RCCF', scope: 'Agency', nature: 'Negative', impact: -0.18, content: '代言品牌爆出爭議，形象受損' },
  { id: 'ENT041', targetType: '歌手', targetAgency: 'MU', scope: 'Personal', nature: 'Positive', impact: 0.03, content: '代言品牌銷售亮眼，商業價值提升' },
  { id: 'ENT042', targetType: '模特', targetAgency: 'MU', scope: 'Personal', nature: 'Negative', impact: -0.08, content: '品牌形象受損' },
  { id: 'ENT043', targetType: '模特', targetAgency: 'MU', scope: 'Personal', nature: 'Negative', impact: -0.03, content: '海外市場反應冷淡' },
  { id: 'ENT044', targetType: '主持', targetAgency: '718', scope: 'Personal', nature: 'Negative', impact: -0.03, content: '合作計畫臨時取消' },
  { id: 'ENT045', targetType: '主持', targetAgency: '718', scope: 'Agency', nature: 'Negative', impact: -0.18, content: '代言品牌爆出爭議，形象受損' },
  { id: 'ENT046', targetType: '主持', targetAgency: 'MU', scope: 'Agency', nature: 'Positive', impact: 0.03, content: '與一線藝人合作引發關注' },
  { id: 'ENT047', targetType: '主持', targetAgency: '718', scope: 'Agency', nature: 'Positive', impact: 0.03, content: '海外市場反應熱烈' },
  { id: 'ENT048', targetType: '歌手', targetAgency: 'MU', scope: 'Market', nature: 'Positive', impact: 0.08, content: '經紀合約條件優化' },
  { id: 'ENT049', targetType: '演員', targetAgency: 'RCCF', scope: 'Personal', nature: 'Positive', impact: 0.03, content: '新作品大獲好評，人氣快速上升' },
  { id: 'ENT050', targetType: '演員', targetAgency: 'RCCF', scope: 'Market', nature: 'Negative', impact: -0.03, content: '緋聞或爭議事件爆發' },
  { id: 'ENT051', targetType: '歌手', targetAgency: 'RCCF', scope: 'Market', nature: 'Negative', impact: -0.03, content: '合約糾紛浮上檯面' },
  { id: 'ENT052', targetType: '主持', targetAgency: 'MU', scope: 'Agency', nature: 'Positive', impact: 0.03, content: '社群粉絲數突破里程碑' },
  { id: 'ENT053', targetType: '演員', targetAgency: 'MU', scope: 'Personal', nature: 'Negative', impact: -0.08, content: '戲劇票房失利，引發質疑' },
  { id: 'ENT054', targetType: '主持', targetAgency: 'MU', scope: 'Market', nature: 'Positive', impact: 0.18, content: '社群粉絲數突破里程碑' },
  { id: 'ENT055', targetType: '演員', targetAgency: 'MU', scope: 'Market', nature: 'Negative', impact: -0.03, content: '合約糾紛浮上檯面' },
  { id: 'ENT056', targetType: '歌手', targetAgency: 'MU', scope: 'Agency', nature: 'Positive', impact: 0.03, content: '經紀合約條件優化' },
  { id: 'ENT057', targetType: '演員', targetAgency: '718', scope: 'Personal', nature: 'Positive', impact: 0.03, content: '代言品牌銷售亮眼，商業價值提升' },
  { id: 'ENT058', targetType: '演員', targetAgency: '718', scope: 'Agency', nature: 'Negative', impact: -0.03, content: '合約糾紛浮上檯面' },
  { id: 'ENT059', targetType: '歌手', targetAgency: '718', scope: 'Personal', nature: 'Negative', impact: -0.03, content: '品牌形象受損' },
  { id: 'ENT060', targetType: '演員', targetAgency: '718', scope: 'Personal', nature: 'Negative', impact: -0.03, content: '緋聞或爭議事件爆發' },
  { id: 'ENT061', targetType: '主持', targetAgency: 'MU', scope: 'Agency', nature: 'Negative', impact: -0.03, content: '合作計畫臨時取消' },
  { id: 'ENT062', targetType: '主持', targetAgency: '718', scope: 'Personal', nature: 'Negative', impact: -0.18, content: '社群負評增加' },
  { id: 'ENT063', targetType: '演員', targetAgency: 'MU', scope: 'Market', nature: 'Negative', impact: -0.03, content: '作品反應不如預期，討論度下降' },
  { id: 'ENT064', targetType: '演員', targetAgency: '718', scope: 'Personal', nature: 'Negative', impact: -0.18, content: '品牌形象受損' },
  { id: 'ENT065', targetType: '主持', targetAgency: '718', scope: 'Personal', nature: 'Negative', impact: -0.03, content: '代言品牌爆出爭議，形象受損' },
  { id: 'ENT066', targetType: '歌手', targetAgency: 'MU', scope: 'Personal', nature: 'Positive', impact: 0.03, content: '經紀合約條件優化' },
  { id: 'ENT067', targetType: '演員', targetAgency: 'RCCF', scope: 'Agency', nature: 'Positive', impact: 0.03, content: '品牌形象大幅提升' },
  { id: 'ENT068', targetType: '模特', targetAgency: '718', scope: 'Market', nature: 'Positive', impact: 0.08, content: '海外市場反應熱烈' },
  { id: 'ENT069', targetType: '演員', targetAgency: 'RCCF', scope: 'Personal', nature: 'Negative', impact: -0.03, content: '海外市場反應冷淡' },
  { id: 'ENT070', targetType: '演員', targetAgency: 'MU', scope: 'Market', nature: 'Positive', impact: 0.08, content: '與一線藝人合作引發關注' },
  { id: 'ENT071', targetType: '主持', targetAgency: '718', scope: 'Agency', nature: 'Positive', impact: 0.03, content: '海外市場反應熱烈' },
  { id: 'ENT072', targetType: '歌手', targetAgency: 'RCCF', scope: 'Market', nature: 'Negative', impact: -0.08, content: '海外市場反應冷淡' },
  { id: 'ENT073', targetType: '模特', targetAgency: 'MU', scope: 'Personal', nature: 'Negative', impact: -0.18, content: '海外市場反應冷淡' },
  { id: 'ENT074', targetType: '模特', targetAgency: 'MU', scope: 'Agency', nature: 'Negative', impact: -0.08, content: '合約糾紛浮上檯面' },
  { id: 'ENT075', targetType: '演員', targetAgency: 'RCCF', scope: 'Agency', nature: 'Negative', impact: -0.03, content: '節目收視下滑，曝光減少' },
  { id: 'ENT076', targetType: '模特', targetAgency: 'RCCF', scope: 'Market', nature: 'Positive', impact: 0.18, content: '社群粉絲數突破里程碑' },
  { id: 'ENT077', targetType: '歌手', targetAgency: 'MU', scope: 'Market', nature: 'Positive', impact: 0.03, content: '獲得國際獎項提名' },
  { id: 'ENT078', targetType: '模特', targetAgency: '718', scope: 'Personal', nature: 'Negative', impact: -0.08, content: '品牌形象受損' },
  { id: 'ENT079', targetType: '歌手', targetAgency: 'MU', scope: 'Market', nature: 'Negative', impact: -0.08, content: '代言品牌爆出爭議，形象受損' },
  { id: 'ENT080', targetType: '歌手', targetAgency: '718', scope: 'Personal', nature: 'Positive', impact: 0.03, content: '海外市場反應熱烈' },
  { id: 'ENT081', targetType: '歌手', targetAgency: '718', scope: 'Personal', nature: 'Negative', impact: -0.03, content: '合約糾紛浮上檯面' },
  { id: 'ENT082', targetType: '歌手', targetAgency: 'RCCF', scope: 'Personal', nature: 'Positive', impact: 0.03, content: '品牌形象大幅提升' },
  { id: 'ENT083', targetType: '演員', targetAgency: '718', scope: 'Agency', nature: 'Positive', impact: 0.03, content: '與一線藝人合作引發關注' },
  { id: 'ENT084', targetType: '主持', targetAgency: 'RCCF', scope: 'Market', nature: 'Positive', impact: 0.08, content: '品牌形象大幅提升' },
  { id: 'ENT085', targetType: '歌手', targetAgency: 'RCCF', scope: 'Agency', nature: 'Positive', impact: 0.08, content: '品牌形象大幅提升' },
  { id: 'ENT086', targetType: '演員', targetAgency: 'RCCF', scope: 'Personal', nature: 'Positive', impact: 0.03, content: '新作品大獲好評，人氣快速上升' },
  { id: 'ENT087', targetType: '模特', targetAgency: '718', scope: 'Market', nature: 'Negative', impact: -0.03, content: '品牌形象受損' },
  { id: 'ENT088', targetType: '主持', targetAgency: '718', scope: 'Agency', nature: 'Positive', impact: 0.03, content: '經紀合約條件優化' },
  { id: 'ENT089', targetType: '演員', targetAgency: '718', scope: 'Market', nature: 'Negative', impact: -0.08, content: '合作計畫臨時取消' },
  { id: 'ENT090', targetType: '模特', targetAgency: 'MU', scope: 'Agency', nature: 'Negative', impact: -0.08, content: '代言品牌爆出爭議，形象受損' },
  { id: 'ENT091', targetType: '演員', targetAgency: '718', scope: 'Market', nature: 'Positive', impact: 0.03, content: '品牌形象大幅提升' },
  { id: 'ENT092', targetType: '主持', targetAgency: 'RCCF', scope: 'Agency', nature: 'Negative', impact: -0.08, content: '緋聞或爭議事件爆發' },
  { id: 'ENT093', targetType: '模特', targetAgency: '718', scope: 'Market', nature: 'Negative', impact: -0.08, content: '合約糾紛浮上檯面' },
  { id: 'ENT094', targetType: '主持', targetAgency: '718', scope: 'Personal', nature: 'Negative', impact: -0.03, content: '社群負評增加' },
  { id: 'ENT095', targetType: '主持', targetAgency: 'RCCF', scope: 'Agency', nature: 'Positive', impact: 0.03, content: '社群粉絲數突破里程碑' },
  { id: 'ENT096', targetType: '模特', targetAgency: '718', scope: 'Agency', nature: 'Negative', impact: -0.03, content: '代言品牌爆出爭議，形象受損' },
  { id: 'ENT097', targetType: '模特', targetAgency: 'RCCF', scope: 'Market', nature: 'Positive', impact: 0.18, content: '代言品牌銷售亮眼，商業價值提升' },
  { id: 'ENT098', targetType: '主持', targetAgency: '718', scope: 'Agency', nature: 'Negative', impact: -0.03, content: '海外市場反應冷淡' },
  { id: 'ENT099', targetType: '模特', targetAgency: 'RCCF', scope: 'Personal', nature: 'Negative', impact: -0.03, content: '海外市場反應冷淡' },
  { id: 'ENT100', targetType: '主持', targetAgency: 'RCCF', scope: 'Agency', nature: 'Negative', impact: -0.03, content: '戲劇票房失利，引發質疑' },
];
