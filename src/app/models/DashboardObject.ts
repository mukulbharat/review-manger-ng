export class DashboardObject{
    businessCount:number=0;
    totalRevenueAmount:number=0;
    totalReviewCount:number=0;
    totalUserCount:number=0;
}

export interface MonthlyDauCounts{
    month: number;
    webCount: number;
    androidCount: number;
    iosCount:number;
}

export class UserDashboardCount{
    totalUsers:number=0;
    webUsers:number=0;
    iosUsers:number=0;
    androidUsers:number=0;
}