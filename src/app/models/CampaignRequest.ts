export class CampaignRequest{

  id:number=0;
  name: string ='';
  startDate!: string;
  endDate!: string;
  businessId!: number;
  categoryId: number=0;
  subCategoryIds: number[]=[];
  gender: string='';
  ageLimit: string='';
  stateIds: number[]=[];
  cityIds: number[]=[];
  radius: number = 5000;
  isFeatured:number=0;
  mediaUrl:string='';
  mediaTitle:string='';
  campaignName:string='';
  categoryName:string='';
  views:number=0;
  clicks:number=0;
  isActive:boolean=false;
  isExpired?: boolean;
  status :string='';
 // Location fields 
 address: string = '';
 latitude: number | null = null;
 longitude: number | null = null;
 campaignType: string='';
 businessName:string='';
 businessCategory:string='';
 businessAddress:string='';
 brandName:string='';
 campaignCode:string='';
 businessCode:string='';
 businessEmail:string='';
 businessPhone:string='';
 paidAmount: number=0;
 
}