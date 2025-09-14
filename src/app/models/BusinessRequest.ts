import { AddressInfo } from "./AddressInfo";
import { AmenityWithId } from "./AmenityRequest";
import { BusinessHours } from "./BusinessHours";


export interface BusinessRequest {
    name: string;
    description: string;
    email: string;
    phoneNumber: string;
    addressInfo: AddressInfo;
    businessHours: BusinessHours[];
    ownerName: string;
    ownerEmail: string;
    ownerPhoneNumber: string;
    cinNumber: string;
    taxId: string;
    registrationDate: string; // Use string format like "YYYY-MM-DD"
    categoryId: string;
    subCategoryId: string;
    mediaFilePaths: string[];
    amenities: AmenityWithId[]; // Array of amenity IDs
    tags: string[]; // Array of tags
    logoUrl?: string; // Optional logo URL
    logoPath?: string; // Optional logo file path
    coverImageUrl?: string; // Optional cover image URL
    coverPath?: string; // Optional cover image file path
    brandName?: string; // Brand name of the business
    websiteUrl?: string; // Optional website URL
    externalLink?: string; // Optional array of external links
    platformRatings?: PlatformRating[];
    newFiles?: MediaObject[]; // Optional new files to be uploaded
    legalBusinessName: string;
    aadhaarCard: string;
    panCard: string;

  }

  export interface PlatformRating {
    platformName: string;
    platformRating: number;
  }

  export interface MediaObject{
    url: string;
    path: string;
  }