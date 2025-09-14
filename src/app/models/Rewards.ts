export interface CouponListingDto{
    id: number;
    title: string;
    description: string;
    discount: string;
    couponCode: string;
    merchantName: string;
    affiliateLink: string;
    createdAt: string;
}

export class CouponListingAndCountDto{
    couponListingDtoList: CouponListingDto[]=[];
    totalCoupons: number=0;
    assignedCoupons: number=0;
    nonAssignedCoupons: number=0;
    totalItems: number=0;
}

export interface UserCouponResponseDto{
    userName: string;
    userPhone: string;
    totalCoupons: number;
    couponCodes: string[];
    lastAssignedDate: Date;
    lastAssignedCouponCode: string;
}