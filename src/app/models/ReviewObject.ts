import { ReviewTypeRatingView } from "./ReviewType";

export class ReviewObject{
    rating!:number;
    uuid!:string;
    description!:string;
    userName!: string;
    businessName!: string;
    userEmail!: string;
    userUuid!: string;
    businessUuid!: string;
    statusId!: number;
    createdAt!: Date;
    reportMessage!: string;
}

export class Replies{
    replyId!: number;
    userName!: string;
    text!: string;
    createdAt!: Date;
    likeCount!: number;
    isLiked!: boolean;
    postedByBusiness!: boolean;
}

export class BusinessProfileReviews{
    reviewUuid!: string;
    userName!: string;
    rating!: number;
    description!: string;
    createdAt!: Date;
    reviewTypeRatings!: ReviewTypeRating[]
    likeCount!: number;
    isLiked!: boolean;
    replyCount!: number;
    isRecommended!: boolean;
    replies!: Replies[];
    mediaUrls!: MediaUrl[];
    businessName!: string;
    businessLogoUrl!: string;
}

export class ReviewTypeRating{
    
    reviewTypeName!: string;
    rating!: number;
}

export class UserProfileReviews{
    businessUuid!: string;
    businessName!: string;
    reviewUuid!: string;
    userName!: string;
    rating!: number;
    description!: string;
    createdAt!: Date;
    reviewTypeRatings!: ReviewTypeRating[];
    likeCount!: number;
    isLiked!: boolean;
    replyCount!: number;
    isRecommended!: boolean;
    replies!: Replies[];
    mediaUrls!: MediaUrl[];
    businessLogoUrl!: string;
}

export class MediaUrl{
    mediaUrl!: string;
}

export class PostReplies{
    text!: string;
    userUuid!: string;
    reviewUuid!: string;
}