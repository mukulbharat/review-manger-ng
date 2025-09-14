export interface MonthlyRevenue {
    month: string; 
    /**
     * For future when subscription revenue becomes working
     */
    //  campaignAmount: number;
    // subscriptionAmount: number;  
    totalAmount: number;
  }
  
  export interface CategoryRevenue {
    categoryName: string;
    totalAmount: number;
  }
  