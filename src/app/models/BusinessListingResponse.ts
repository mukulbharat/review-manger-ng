import { BusinessResponse } from "./BusinessResponse";

export interface BusinessListingResponse {
  totalBusiness: string;
  activeBusiness: string;
  inactiveBusiness: string;
  suggestedBusiness: string;
  businessList: BusinessResponse[];
  total : number;
  pageNumber: number;
  pageSize: number;
  // avgRating:number;
}