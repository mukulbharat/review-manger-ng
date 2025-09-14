export interface BusinessRatings {
    [key: string]: number;
  }
  
  export interface Demographics {
    genderDistribution: { [key: string]: number };
    ageGroups: { [key: string]: number };
    topCities: { city: string; count: number; percentage: number; }[];
  }
  
  export interface ComparedBusiness {
    businessUuid: string;
    businessName: string;
    logoUrl: string;
    address: string;
    ratings: BusinessRatings;
    demographics: Demographics;
    demographicsPercent?: DemographicsPercent;
    reviewCount: number;
    overallAvgRating: number;
    platformRatings: { [key: string]: number };
  }
  
  export interface CompareResponse {
    baseBusinessUuid: string;
    baseBusinessName: string;
    logoUrl: string;
    address: string;
    baseBusinessRatings: BusinessRatings;
    demographics: Demographics;
    reviewCount: number;
    overallAvgRating: number;
    platformRatings: { [key: string]: number };
    comparedBusinesses: ComparedBusiness[];
  }

  export interface DemographicsPercent {
    genderPercentages: { [key: string]: number };
    agePercentages: { [key: string]: number };
  }
  
  