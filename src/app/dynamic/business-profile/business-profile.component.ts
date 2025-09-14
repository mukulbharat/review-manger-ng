import { Component, OnInit } from '@angular/core';
import { DomSanitizer, SafeHtml, SafeResourceUrl } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { Routes } from 'src/app/constants/Routes';
import { AccessModule } from 'src/app/models/AccessModel';
import { AmenityNameWithUrl, AmenityWithId } from 'src/app/models/AmenityRequest';
import { BusinessHours } from 'src/app/models/BusinessHours';
import { BusienessProfile } from 'src/app/models/BusinessProfileResponse';
import { BusinessRequest } from 'src/app/models/BusinessRequest';
import { BusinessProfileReviews, PostReplies, Replies, ReviewObject } from 'src/app/models/ReviewObject';
import { BusinessReviewSummaryDto } from 'src/app/models/ReviewType';
import { AlertService } from 'src/app/services/alert.service';
import { AuthService } from 'src/app/services/auth.service';
import { BusinessService } from 'src/app/services/business.service';
import { DataService } from 'src/app/services/data.service';
import { ReplyService } from 'src/app/services/reply.service';
import { ReviewService } from 'src/app/services/review.service';

@Component({
  selector: 'app-business-profile',
  templateUrl: './business-profile.component.html',
  styleUrls: ['./business-profile.component.css']
})
export class BusinessProfileComponent implements OnInit {

  safeDescription!: SafeHtml;
changePage() {
  if(this.authService.isAdmin()){
this.router.navigate([Routes.BUSINESS_LISTING]);
}
if(this.authService.isBusiness())
{
  this.router.navigate([Routes.BUSINESS_DASHBOARD]);
}
  // this.router.navigate([Routes.BUSINESS_LISTING]);
  }

  // uuid: string | null = null;
  loading = false;
  uuid!: string;
  ratings:number[]=[];
  searchText:string='';
  totalItems:number=0;
  // reviews!: ReviewObject[];
  reviewSummary!:BusinessReviewSummaryDto;
  reviews: BusinessProfileReviews[]=[];
  pageNumber: number=1;
  reviewPageSize: number=2;
  pageSize: number=2;
  reviewUuid: string='';
  reviewReplies: Replies[]=[];
  currentItems!: number;
  postReply: PostReplies=new PostReplies();
  isBusinessOwner: boolean=false;
  wordCountExceeded: boolean = false;
  replyTextMap: { [reviewUuid: string]: string } = {};
  replyingReviewId: string | null = null;
  replyText: string = '';


  businessHours: BusinessHours[] = Array.from({ length: 7 }, (_, index) => ({
    day: index,
    dayName: this.getDayName(index),
    openAt: '',
    closeAt: '',
    isClosed: false
  }));

   // this is the object that will be used to display business details.
   business: BusienessProfile = {
    name: '',
    description: '',
    email: '',
    phoneNumber: '',
    addressInfo: {
      address: '',
      city: '',
      state: '',
      country: '',
      pincode: '',
      latitude: 0,
      longitude: 0,
    },
    businessHours: this.businessHours,
    ownerName: '',
    ownerEmail: '',
    ownerPhoneNumber: '',
    cinNumber: '',
    taxId: '',
    registrationDate: '',
    category: '',
    subCategory: '',
    mediaFilePaths: [] as string[],
    amenities: [] as AmenityNameWithUrl[],
    tags: [] as string[],
    logoUrl: '' ,
    coverImageUrl: '',
    websiteUrl: '',
    externalLink:'',
  };

  getDayName(day: number): string {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[day];
  }

  replyPageTrackers: { [reviewUuid: string]: number } = {};
  allRepliesLoadedMap: { [reviewUuid: string]: boolean } = {};


  constructor(private route : ActivatedRoute , 
              private businessService : BusinessService , 
              private router : Router , 
              private sanitizer: DomSanitizer,
              private dataService: DataService,
              private authService: AuthService,
              private alertService: AlertService,
              private reviewsService: ReviewService,
              private replyService: ReplyService) { }
 access: AccessModule | null = null; //for access control
 canWrite:boolean = false;
 canRead:boolean = true;
  ngOnInit(): void {
    const currentPath: string = this.route.snapshot.routeConfig?.path || '';
    this.authService.getAccessModuleForCurrentRoute(currentPath).subscribe(module => {
      this.access = module;
      this.canWrite = this.access?.wx || false; // Set canWrite as a boolean based on access
      this.canRead = this.access?.rx || true; // Default to true if rx is not defined
      // console.log('Access for current route:', currentPath, this.access);
    });
    this.loading = true;
    if (this.authService.isBusiness()) {
      const selectedUuid = this.dataService.getCurrentBusinessUuid();
      this.isBusinessOwner=true;
      if (selectedUuid) {
        this.uuid = selectedUuid;
        this.fetchBusinessDetails();
        // this.fetchBusinessReviews();
        // this.getReviewSummary();
      } else {
        this.alertService.showAlert('warning', 'No business selected.');
      }

    }else{
    const uuid = this.route.snapshot.paramMap.get('uuid');
    if(uuid){
      this.uuid = uuid;
      // this.uuid=this.dataService.getCurrentBusinessUuid();
      this.fetchBusinessDetails();
    }
  }
        this.fetchBusinessReviews();
        this.getReviewSummary();
    this.loading = false;
  }

  onEditButtonClick() {
    if(this.uuid){
      this.router.navigate(['/add-business', this.uuid]);
    }
   }

   fetchBusinessDetails(){
    this.businessService.loadBusinessProfile(String(this.uuid)).subscribe({
      next: (response) => {
        if(response.status) {
          this.loading = false;
          this.business = response.data;
          this.safeDescription = this.sanitizer.bypassSecurityTrustHtml(this.business.description);
          if(this.business.registrationDate !== 'Not Available'){
            this.business.registrationDate = this.business.registrationDate?.substring(0, 10);
          }
        }
        else{
          this.loading = false;
        }
      },
      error: (err) => {
        this.loading = false;
        console.error('Error fetching business:', err);
      }
    });
   }

   fetchBusinessReviews(){
    this.loading=true;
    const pageIndex=0
    // this.reviewsService.searchByBusiness(pageIndex,4,this.uuid,this.ratings,this.searchText)
    this.reviewsService.getReviewsForBusiness(this.pageNumber,this.reviewPageSize,this.uuid,'')
    .subscribe(
      (res)=>{
        if(res.status){
          this.loading=false;
          this.reviews=res.data;
          this.totalItems=res.totalItems;
          this.currentItems=this.reviews.length;
        }else{
          this.loading=false;
          this.reviews=[];
        }
      },error=>{
        this.loading=false;
        this.alertService.showAlert('error', 'Search failed');
        this.reviews=[];
      }
    )
  }

  getReviewSummary() {
    this.reviewsService.getBusinessReviewSummary(this.uuid).subscribe(res => {
      if (res.status) {
        this.reviewSummary = res.data;
      } else {
        console.error('Failed to fetch review summary:', res.message);
      }
    });
  }

  get starRatingStats(): { star: number, count: number, percentage: number }[] {
    const counts = this.reviewSummary?.starRatingCounts ?? [];
    const total = this.reviewSummary?.totalReviews ?? 0;
  
    return [...counts]
      .map((count, i) => ({
        star: i + 1,
        count,
        percentage: total > 0 ? Math.round((count / total) * 100) : 0
      }))
      .reverse(); // To make it from 5 → 1
  }
  
  roundDown(rating: number): number {
    return Math.floor(rating);
  }
  
  hasHalfStar(rating: number): boolean {
    const fraction = rating % 1;
    return fraction >= 0.25 && fraction < 0.75;
  }
  
  roundUp(rating: number): number {
    return Math.ceil(rating);
  }
  
  // getReplies(review:BusinessProfileReviews){
  //   const pageIndex=this.pageNumber+1;
  //   this.reviewsService.reviewAllReply(pageIndex,this.pageSize,review.reviewUuid,'')
  //   .subscribe(
  //   (res)=>{
  //     if(res.status){
  //       this.reviewReplies=res.data;
  //     }else{
  //       console.log('Replies not fetched');
  //     }
  //   }
  //   )
  // }

  getReplies(review: BusinessProfileReviews) {
    const currentPage = this.replyPageTrackers[review.reviewUuid] || 2;
  
    this.reviewsService.reviewAllReply(currentPage, this.pageSize, review.reviewUuid, '')
      .subscribe(
        (res) => {
          const newReplies = res.data?.listOfReplies || [];

          if (res.status && newReplies.length > 0) {
            review.replies = [...review.replies, ...newReplies];
            this.replyPageTrackers[review.reviewUuid] = currentPage + 1;
            // Optional: Mark if all replies are loaded
            if (review.replies.length >= review.replyCount) {
              this.allRepliesLoadedMap[review.reviewUuid] = true;
            }            
          } else {
          }
        }
      );
  }

  onPageChange(page: number){      
    this.pageNumber = page;
    this.fetchBusinessReviews();
  }

  // shouldShowPagination(): boolean {
  //   // const hasSearch = this.searchText && this.searchText.trim().length > 0;
  
  //   // Do not show pagination if no users are currently displayed
  //   if (this.reviews.length === 0) {
  //     return false;
  //   }

  //   // if (!this.reviews || this.reviews.length === 0) {
  //   //   return false;
  //   // }
    
  
  //   // Show pagination only if current page has fewer users than total available
  //   // return this.currentItems >= this.pageSize;
  //   if(this.currentItems<=this.reviewPageSize && this.pageNumber==1){
  //     return false;
  //   }
  //   return this.currentItems<this.totalItems;
  //   // return this.totalItems > this.reviewPageSize;
  //   // return true;
  // }

  shouldShowPagination(): boolean {
    if (!this.reviews || this.reviews.length === 0) {
      return false;
    }
  
    return this.totalItems > this.reviewPageSize;
  }
  
  
  publishReply(
    reviewUuid:string,
    ): void{
    if (this.isBusinessOwner){
      this.replyingReviewId = reviewUuid;

      if (!this.replyTextMap[reviewUuid]) {
        this.replyText = this.replyTextMap[reviewUuid] || '';
      }
    }
  }

  submitReply(reviewUuid: string): void {
    this.replyText = this.replyText.trim();
  
    if (!this.replyText || this.wordCountExceeded) {
      return;
    }
  
    const reply: PostReplies = {
      text: this.replyText,
      userUuid: this.authService.getUserUuid()!,
      reviewUuid: reviewUuid
    };
  
    this.replyService.postReply(reply).subscribe({
      next: (res) => {
        if (res.status) {
          this.alertService.showAlert('success', 'Reply posted successfully!');
          this.replyTextMap[reviewUuid] = ''; // clear the map
          this.replyText = ''; // clear current reply text
          this.replyingReviewId = null; // close box
          this.fetchBusinessReviews(); // reload reviews
        } else {
          this.alertService.showAlert('warning', res.message || 'Reply failed');
        }
      },
      error: () => {
        this.alertService.showAlert('error', 'Something went wrong while posting reply');
      }
    });
  }
  

  validateWordCount(value: string): void {
    const wordCount = value ? value.trim().split(/\s+/).length : 0;
    this.wordCountExceeded = wordCount > 1000;
  }

  transform(url: string): SafeResourceUrl {
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }


}
