//used for creating amenity request
export interface AmenityRequest {
    name: string;
    description: string;
    url?: string;
    path?: string;
}

//ussed for fetcching amenity lists for add-business component. 
export interface AmenityWithId {
    id: string;
    name: string;
    selected: boolean;
}
export interface AmenityList{
    name: string;
    description: string;
    count: string;
    logoUrl: string;
}
export interface AmenityListWithPagination{
    amenityList: AmenityList[];
    total: number;
    pageNumber: number;
    pageSize: number;
}

// for business profile view page.
export interface AmenityNameWithUrl{
    name: string;
    url?: string;
}
