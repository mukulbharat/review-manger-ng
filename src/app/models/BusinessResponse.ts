export interface BusinessResponse {
  name: string;
  address: string;
  category: string;
  owner: string;
  creationDate: string;
  updateDate: string;
  status: string;
  uuid: string;
  logoUrl: string;
  businessCode: string;
  avgRating:number;
}

export interface BusinessNamesAndUuid {
  businessName: string;
  businessUuid: string;
}