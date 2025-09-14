export interface SuggestedBusinessResponse {
    name: string;
    address: string;
    categoryName: string;
    subCategoryName: string;
    suggestionCount: number;
    categoryId: string;
    subcategoryId: string;
  }

  export interface SuggestedBusinessListingResponse {
    totalBusiness: string;
    activeBusiness: string;
    inactiveBusiness: string;
    suggestedBusiness: string;
    suggestedBusinesses: SuggestedBusinessResponse[];
    total: number;
    pageNumber: number;
    pageSize: number;
  }