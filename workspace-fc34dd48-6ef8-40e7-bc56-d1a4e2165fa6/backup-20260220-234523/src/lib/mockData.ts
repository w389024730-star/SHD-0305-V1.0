import { Campaign, DailyData, SKU, Brand, DashboardMetrics, RoasRanking } from './types';
import { format, subDays, addDays } from 'date-fns';

// 品牌和渠道数据
export const brands: Brand[] = [
  {
    id: 'mibro',
    name: 'Mibro',
    logo: '/MIBRO.jpg',
    channels: [
      { id: 'youtube-kol', name: 'Youtube kol(SHOPEE)', type: 'shopee' },
      { id: 'google-cpas', name: 'GOOGLE CPAS(SHOPEE)', type: 'shopee' },
      { id: 'fb-cpas', name: 'FB CPAS(SHOPEE)', type: 'shopee' },
    ]
  },
  {
    id: '70mai',
    name: '70mai',
    logo: '/70MAI.jpg',
    channels: [
      { id: 'youtube-kol', name: 'Youtube kol(SHOPEE)', type: 'shopee' },
      { id: 'google-cpas', name: 'GOOGLE CPAS(SHOPEE)', type: 'shopee' },
      { id: 'fb-cpas', name: 'FB CPAS(SHOPEE)', type: 'shopee' },
    ]
  },
  {
    id: 'ddpai',
    name: 'DDpai',
    logo: '/DDPAI.jpg',
    channels: [
      { id: 'youtube-kol', name: 'Youtube kol(SHOPEE)', type: 'shopee' },
      { id: 'google-cpas', name: 'GOOGLE CPAS(SHOPEE)', type: 'shopee' },
      { id: 'fb-cpas', name: 'FB CPAS(SHOPEE)', type: 'shopee' },
    ]
  },
];

// 检查渠道是否可用
export function isChannelAvailable(brandId: string, channelId: string): boolean {
  // Mibro 的 Youtube kol 可用
  if (brandId === 'mibro' && channelId === 'youtube-kol') {
    return true;
  }
  // 70mai 的所有渠道可用
  if (brandId === '70mai') {
    return true;
  }
  return false;
}

// Campaign名称模板
const campaignNames = [
  'dddream-gsexplorer-0116',
  'summer-sale-2024',
  'new-arrival-jan',
  'flash-deal-weekly',
  'brand-awareness-q1',
  'product-launch-feb',
  'retargeting-lp',
  'search-campaign-main',
  'video-ads-tiktok',
  'influencer-collab',
  'mega-sale-3.3',
  'chinese-new-year',
  'valentine-promo',
  'back-to-school',
  'ramadan-special',
];

// 生成随机日数据
function generateDailyData(startDate: Date, days: number): DailyData[] {
  const data: DailyData[] = [];
  for (let i = 0; i < days; i++) {
    const date = addDays(startDate, i);
    const visitors = Math.floor(Math.random() * 500) + 100;
    const spend = Math.floor(Math.random() * 300) + 50;
    const purchases = Math.floor(Math.random() * 30) + 5;
    const sales = Math.floor(Math.random() * 5000) + 1000;
    const roas = parseFloat((sales / spend).toFixed(2));
    
    data.push({
      date: format(date, 'yyyy-MM-dd'),
      visitors,
      spend,
      purchases,
      sales,
      roas,
    });
  }
  return data;
}

// 生成模拟Campaign数据
export function generateCampaigns(_brandId: string, _channel: string): Campaign[] {
  const endDate = new Date();
  const startDate = subDays(endDate, 40);
  const campaigns: Campaign[] = [];
  
  campaignNames.forEach((name, index) => {
    const dailyData = generateDailyData(startDate, 40);
    const totalVisitors = dailyData.reduce((sum, d) => sum + d.visitors, 0);
    const totalSpend = dailyData.reduce((sum, d) => sum + d.spend, 0);
    const totalPurchases = dailyData.reduce((sum, d) => sum + d.purchases, 0);
    const totalSales = dailyData.reduce((sum, d) => sum + d.sales, 0);
    
    campaigns.push({
      id: `campaign-${index}`,
      name,
      brand: _brandId,
      channel: _channel,
      visitors: totalVisitors,
      spend: totalSpend,
      purchases: totalPurchases,
      sales: totalSales,
      roas: parseFloat((totalSales / totalSpend).toFixed(2)),
      status: Math.random() > 0.3 ? 'active' : Math.random() > 0.5 ? 'paused' : 'ended',
      dateRange: {
        start: format(startDate, 'yyyy-MM-dd'),
        end: format(endDate, 'yyyy-MM-dd'),
      },
      dailyData,
    });
  });
  
  return campaigns;
}

// 生成Dashboard指标
export function generateDashboardMetrics(campaigns: Campaign[]): DashboardMetrics {
  const totalSales = campaigns.reduce((sum, c) => sum + c.sales, 0);
  const totalSpend = campaigns.reduce((sum, c) => sum + c.spend, 0);
  const totalOrders = campaigns.reduce((sum, c) => sum + c.purchases, 0);
  const totalVisitors = campaigns.reduce((sum, c) => sum + c.visitors, 0);
  
  const dates = campaigns.flatMap(c => c.dailyData.map(d => d.date)).sort();
  
  return {
    totalSales,
    totalSpend,
    overallRoas: parseFloat((totalSales / totalSpend).toFixed(2)),
    totalOrders,
    totalVisitors,
    avgCpa: parseFloat((totalSpend / totalOrders).toFixed(2)),
    dateRange: {
      start: dates[0] || format(subDays(new Date(), 40), 'yyyy-MM-dd'),
      end: dates[dates.length - 1] || format(new Date(), 'yyyy-MM-dd'),
    },
  };
}

// 生成ROAS排行
export function generateRoasRanking(campaigns: Campaign[]): RoasRanking[] {
  return campaigns.map(campaign => {
    const dailyData = campaign.dailyData || [];
    
    if (dailyData.length === 0) {
      return {
        campaignId: campaign.id,
        campaignName: campaign.name,
        currentRoas: campaign.roas || 0,
        previousRoas: 0,
        change: 0,
        trend: 'stable' as const,
        recommendation: 'maintain' as const,
      };
    }
    
    const lastDay = dailyData[dailyData.length - 1];
    if (lastDay.spend === 0) {
      return null;
    }
    
    const recentData = dailyData.slice(-7);
    const previousData = dailyData.slice(-14, -7);
    
    const recentTotalSpend = recentData.reduce((sum, d) => sum + d.spend, 0);
    const recentTotalSales = recentData.reduce((sum, d) => sum + d.sales, 0);
    const recentRoas = recentTotalSpend > 0 ? recentTotalSales / recentTotalSpend : 0;
    
    const previousTotalSpend = previousData.reduce((sum, d) => sum + d.spend, 0);
    const previousTotalSales = previousData.reduce((sum, d) => sum + d.sales, 0);
    const previousRoas = previousTotalSpend > 0 ? previousTotalSales / previousTotalSpend : recentRoas;
    
    const change = previousRoas > 0 
      ? ((recentRoas - previousRoas) / previousRoas) * 100 
      : 0;
    
    let recommendation: 'increase' | 'decrease' | 'maintain' = 'maintain';
    if (recentRoas > 10 && change > 0) {
      recommendation = 'increase';
    } else if (recentRoas < 3 || change < -20) {
      recommendation = 'decrease';
    }
    
    return {
      campaignId: campaign.id,
      campaignName: campaign.name,
      currentRoas: parseFloat(recentRoas.toFixed(2)),
      previousRoas: parseFloat(previousRoas.toFixed(2)),
      change: parseFloat(change.toFixed(1)),
      trend: (change > 5 ? 'up' : change < -5 ? 'down' : 'stable') as 'up' | 'down' | 'stable',
      recommendation,
    };
  }).filter((item): item is RoasRanking => item !== null).sort((a, b) => b.currentRoas - a.currentRoas);
}

// 生成SKU数据
export function generateSKUData(campaigns: Campaign[]): SKU[] {
  const skuNames = [
    'Vitamin C Serum 30ml',
    'Hyaluronic Acid Moisturizer',
    'Retinol Night Cream',
    'Niacinamide 10% Serum',
    'SPF 50 Sunscreen',
    'Eye Cream with Peptides',
    'AHA/BHA Exfoliant',
    'Clay Face Mask',
    'Lip Sleeping Mask',
    'Hair Growth Serum',
  ];
  
  const skus: SKU[] = [];
  
  campaigns.forEach(campaign => {
    const numSKUs = Math.floor(Math.random() * 3) + 1;
    const selectedSKUs = skuNames.sort(() => Math.random() - 0.5).slice(0, numSKUs);
    
    selectedSKUs.forEach((name, index) => {
      const sales = Math.floor(Math.random() * 10000) + 1000;
      const orders = Math.floor(Math.random() * 100) + 10;
      const avgPrice = parseFloat((sales / orders).toFixed(2));
      const conversion = parseFloat((Math.random() * 5 + 1).toFixed(2));
      
      skus.push({
        id: `sku-${campaign.id}-${index}`,
        name,
        campaignId: campaign.id,
        campaignName: campaign.name,
        sales,
        orders,
        avgPrice,
        conversion,
      });
    });
  });
  
  return skus.sort((a, b) => b.sales - a.sales);
}

// 格式化数字
export function formatNumber(num: number): string {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(2) + 'M';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K';
  }
  return num.toLocaleString();
}

// 格式化货币（泰铢）
export function formatCurrency(num: number): string {
  return '฿' + num.toLocaleString();
}
