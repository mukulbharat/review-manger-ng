export interface CreateCouponRequest {
    name: string;
    couponType: 'PERCENTAGE' | 'FIXED';
    discountValue: number;
    isLimited: boolean;
    usageLimit?: number;
    expiryDate: string; // (yyyy-MM-dd) to map to LocalDate
    
  }



  export interface CouponResponse {
    id: number;
    name: string;
    couponType: 'PERCENTAGE' | 'FIXED';
    amount: number;
    expiryDate: string; 
    statusId: number;
    usageLimit: number;
    creationDate: string; 
  }


  
  