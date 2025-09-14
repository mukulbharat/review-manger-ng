export interface ActivePlan {
    startDate: string;
    endDate: string;
    showFreePlan: boolean;
    planDetails: {
      planName: string;
      planDescription: string;
      planPrice: number;
      planDurationInDays: number;
      isPurchased: boolean;
    };
  }

  export interface SubscriptionInvoice {
    planName?: string;
  
    taxableAmount?: number;
    taxAmount?: number;
    discountAmount?: number;
    discountCode?: string;
    payableAmount?: number;
  
    transactionId?: string;   // <-- razorpay transaction id
    paymentMode?: string;     // <-- e.g., "UPI", "Card", etc.
  }
  
  export const PLAN_TYPES = {
    QUARTERLY: 'qp',
    YEARLY: 'yp',
    FREE: 'fp'
  };
  