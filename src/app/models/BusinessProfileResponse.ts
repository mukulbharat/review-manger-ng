import { AddressInfo } from "./AddressInfo";
import { AmenityNameWithUrl } from "./AmenityRequest";
import { BusinessHours } from "./BusinessHours";
import { MediaObject } from "./BusinessRequest";

export interface BusienessProfile {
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
    registrationDate: string; 
    category: string;
    subCategory: string;
    mediaFilePaths: string[];
    amenities: AmenityNameWithUrl[]; 
    tags: string[]; // Array of tags
    logoUrl?: string; // Optional logo URL
    coverImageUrl?: string; // Optional cover image URL
    websiteUrl?: string;
    externalLink?: string;
  }