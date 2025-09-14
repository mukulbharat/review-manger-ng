export class ReviewTypeRatingView{

    name!: string;
    rating!: number;
}

export class ReviewDisplayObject {
    userName!: string;
    rating!: number;
    description!: string;
    createdAt!: Date;
    reviewTypeRatings!: ReviewTypeRatingView[];
    isRecommended!: boolean;
  }

  export class ReviewTypeAvgRatingDto {
    reviewTypeId!: number;
    name!: string;
    rating!: number;
  }
  
  export class PlatformWiseBusinessRatingDto {
    platformName!: string;
    platformRating!: number;
  }
  
  export class BusinessReviewSummaryDto {
    totalReviews: number=0;
    averageRating: number=0;
    platformRatings: PlatformWiseBusinessRatingDto[]=[];
    reviewTypeAvgRatingDtos: ReviewTypeAvgRatingDto[]=[];
    starRatingCounts: number[]=[]; // (index+1) stores the count of reviews of that rating(0 index stores no of reviews with rating 1) 
  }
  

  