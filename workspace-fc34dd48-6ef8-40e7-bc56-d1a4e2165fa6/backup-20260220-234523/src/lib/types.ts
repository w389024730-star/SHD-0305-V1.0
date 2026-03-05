// 广告数据类型定义

export interface Campaign {
  id: string;
  name: string;
  brand?: string;
  channel?: string;
  visitors: number;
  spend: number;
  purchases: number;
  sales: number;
  roas: number;
  status?: 'active' | 'paused' | 'ended';
  dateRange: {
    start: string;
    end: string;
  };
  dailyData: DailyData[];
}

export interface DailyData {
  date: string;
  visitors: number;
  spend: number;
  purchases: number;
  sales: number;
  roas: number;
}

export interface SKU {
  id: string;
  name: string;
  campaignId: string;
  campaignName: string;
  sales: number;
  orders: number;
  avgPrice: number;
  conversion: number;
  visitors?: number;
  spend?: number;
  campaigns?: Set<string>;
}

export interface Brand {
  id: string;
  name: string;
  logo?: string;
  channels: Channel[];
}

export interface Channel {
  id: string;
  name: string;
  type: 'shopee' | 'lazada' | 'tiktok' | 'facebook' | 'google';
}

export interface DateRange {
  start: Date;
  end: Date;
}

export interface DashboardMetrics {
  totalSales: number;
  totalSpend: number;
  overallRoas: number;
  totalOrders: number;
  totalVisitors: number;
  avgCpa: number;
  dateRange: {
    start: string;
    end: string;
  };
}

export interface RoasRanking {
  campaignId: string;
  campaignName: string;
  currentRoas: number;
  previousRoas: number;
  change: number;
  trend: 'up' | 'down' | 'stable';
  recommendation: 'increase' | 'decrease' | 'maintain';
}

export interface UserPermission {
  email: string;
  password?: string;
  accessibleBrands: {
    [brandId: string]: {
      allChannels?: boolean;
      channels?: string[];
    };
  };
  status: 'active' | 'disabled';
  createdAt: string;
}

export interface AccountApplication {
  id: string;
  email: string;
  password: string;
  applicant: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  comment?: string;
  approvedBrands?: {
    [brandId: string]: {
      allChannels?: boolean;
      channels?: string[];
    };
  };
}

export interface AdminUser {
  email: string;
  role: 'admin';
  createdAt: string;
}
