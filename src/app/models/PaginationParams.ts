export interface PaginationParams {
    sortType: any;
    pageNumber: number;
    pageSize: number;
    searchText?: string;
    category?: string;
    subCategory?: string;

  }

  export interface PaginationParamsForFilter {
    pageNumber: number;
    pageSize: number;
    searchText?: string;
    category?: string[];
    subCategory?: string[];
    status?: string[];
    state?: number[];
    city?: number[];
    sortType: any;
  }