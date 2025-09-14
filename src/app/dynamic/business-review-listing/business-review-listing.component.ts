import { Component, OnInit } from '@angular/core';
import { BusinessProfileReviews, ReviewObject } from 'src/app/models/ReviewObject';
import { AlertService } from 'src/app/services/alert.service';
import { ReviewService } from 'src/app/services/review.service';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { AuthService } from 'src/app/services/auth.service';
import { DataService } from 'src/app/services/data.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-business-review-listing',
  templateUrl: './business-review-listing.component.html',
  styleUrls: ['./business-review-listing.component.css']
})
export class BusinessReviewListingComponent implements OnInit {

  pageNumber:number=1;
  pageSize:number=5;
  businessUuid!:string;
  reviews!: ReviewObject[];
  ratings:number[]=[];
  searchText:string='';
  totalItems:number=0;
  searchTextChange= new Subject<string>();
  filterFlag:boolean=false;
  selectedSortOption = 'updated_desc';
  dummySelectedSortOption:string='updated_desc';
  ratingOptions: number[] = [1.0, 2.0, 3.0, 4.0, 5.0];
  dummyRatings: number[]=[];
  loading=false;
  selectedReview!: ReviewObject;
  reportReason!: string;
  wordCountExceeded: boolean = false;
  selectedReview1!: BusinessProfileReviews;
  replyPageSize:number=2;
  allRepliesLoadedMap: { [reviewUuid: string]: boolean } = {};
  replyPageTrackers: { [reviewUuid: string]: number } = {};

  selectedDateRange: Date[] = [];
  startDate: Date | null = null;
  endDate: Date | null = null;

  constructor(private reviewsService:ReviewService,
              private alertService:AlertService,
              private authService:AuthService,
              private dataService:DataService,
              private modalService: NgbModal
  ) { }

  ngOnInit(): void {
    this.businessUuid=this.dataService.getCurrentBusinessUuid();
    this.loadBusinessReviews();
    this.searchTextChange //applying debounceTime to reduce api hits when searching
    .pipe(
      debounceTime(300),
      distinctUntilChanged()
    )
    .subscribe((keyword:string)=>{
      this.searchBarOnKeyword(keyword);
    });
  }

  loadBusinessReviews(){
    this.loading=true;
    const pageIndex=this.pageNumber-1;
    this.reviewsService.searchByBusiness(pageIndex,this.pageSize,this.businessUuid,this.ratings,this.searchText,this.startDate,this.endDate)
    .subscribe(
      (res)=>{
        if(res.status){
          this.loading=false;
          this.reviews=res.data;
          this.totalItems=res.totalItems;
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

  searchBar(event:any){
    const keyword=event.target.value;
    this.searchTextChange.next(keyword); 
  }

  searchBarOnKeyword(event:any){
    // this.searchText=event.trim();
      if(this.searchText.trim().length==0){
        this.loadBusinessReviews();
      }else{
        this.loading=true;
      const pageIndex=this.pageNumber-1;
      this.reviewsService.searchByBusiness(pageIndex,
                                       this.pageSize,
                                       this.businessUuid,
                                       this.ratings,
                                       this.searchText.trim(),
                                       this.startDate,
                                       this.endDate)
      .subscribe(
        (res)=>{
          if(res.status){
            this.loading=false;
            this.reviews=res.data;
          }
          else{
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
  }

  closeSearch(): void{
    this.searchText='';
    this.loadBusinessReviews();   
   }

  filterOpen(){
    this.filterFlag=!this.filterFlag;
   }
  filterClose(){
    // this.loadReviews();
    this.ratings=this.dummyRatings;
    // this.statusIds=this.dummyStatusIds;
    this.filterFlag=false;
    this.selectedSortOption=this.dummySelectedSortOption;
   }
   applyFilters(): void{
    this.loading=true;
    this.filterFlag=false;
    this.dummyRatings=this.ratings;
    const pageIndex=this.pageNumber-1;
    this.reviewsService.searchByBusiness(pageIndex,this.pageSize,this.businessUuid,this.ratings,this.searchText,this.startDate,this.endDate)
    .subscribe(
      (res)=>{
        if(res.status){
          this.loading=false;
          this.reviews=res.data;
          this.totalItems=res.totalItems;
        }else{
          this.reviews=[];
        }
      },error=>{
        this.alertService.showAlert('error', 'Filter failed');
        this.reviews=[];
      }
    )
   }

   clearMultiFilters(){
    this.ratings=[];
    this.dummyRatings=[];
    this.selectedSortOption='updated_desc';
    this.loadBusinessReviews();
   }

   clearRatings(){
    this.ratings=[];
    this.dummyRatings=[];
    this.applyFilters();
  }

  onPageChange(page: number){      
    this.pageNumber = page;
    this.loadBusinessReviews();
  }

  openReportModal(content: any, review: ReviewObject) {
    this.selectedReview = review;
    this.modalService.open(content, { centered: true });
  }

  clearReportReason(modal: any): void {
    this.reportReason = '';
    this.wordCountExceeded = false; // reset validation if needed
    modal.dismiss();
  }

  report(): void{

    const reportStatusId=3;
    if(this.reportReason.length == 0){
      this.alertService.showAlert('error','Enter Reason');
      return;
    }

    this.validateWordCount(this.reportReason);
  if (this.wordCountExceeded) {
    return; // Stop form submission
  }
    this.selectedReview.reportMessage = this.reportReason;
    this.reviewsService.changeReviewStatus(this.selectedReview, reportStatusId)
    .subscribe({
      next: (res)=>{
        this.modalService.dismissAll();
        this.reportReason='';
        this.alertService.showAlert('success', 'Review Reported');
      },
      error: (err)=>{
        this.modalService.dismissAll();
        console.error("Failed to report", err);
      }
    });
  }

  validateWordCount(value: string): void {
    const wordCount = value ? value.trim().split(/\s+/).length : 0;
    this.wordCountExceeded = wordCount > 1000;
  }

  // openReviewModal(modal: any, review: any): void {
  //   this.selectedReview1 = review;
  //   this.modalService.open(modal, { size: 'lg', centered: true });
  // }

  openReviewModal(modal: any, review: any): void {
    const reviewUuid = review.uuid; // or review.uuid based on your variable
    // const userUuid = this.getLoggedInUserUuid(); // optional: depends on your auth context
  
    this.replyPageTrackers[reviewUuid] = 2;
    this.allRepliesLoadedMap[reviewUuid] = false;
    this.reviewsService.getReviewDetails(reviewUuid).subscribe({
      next: (res) => {
        if (res.status) {
          this.selectedReview1 = res.data; // Bind full review details from backend
          this.modalService.open(modal, { size: 'lg', centered: true });
        } else {
          this.alertService.showAlert('error', res.message); // Optional alert on failure
        }
      },
      error: () => {
        this.alertService.showAlert('error', 'Failed to load review details');
      }
    });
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

  getReplies(review: BusinessProfileReviews) {
    const currentPage = this.replyPageTrackers[review.reviewUuid] || 2;
  
    this.reviewsService.reviewAllReply(currentPage, this.replyPageSize, review.reviewUuid, '')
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

  onDateRangeChange(): void {
    if (this.selectedDateRange.length === 2) {
      this.startDate = this.selectedDateRange[0];
      this.endDate = this.selectedDateRange[1];
  
      // this.filterData.startDate = this.startDate;
      // this.filterData.endDate = this.endDate;
  
      this.applyFilters(); 
    }
    else {
      this.startDate=null;
      this.endDate=null;
      
      // this.filterData.startDate = null;
      // this.filterData.endDate = null;
      this.applyFilters(); 
    }
  
  }

  clearDateRange(): void {
    this.selectedDateRange = [];
    this.startDate = null;
    this.endDate = null;
    this.loadBusinessReviews();
  }

}
