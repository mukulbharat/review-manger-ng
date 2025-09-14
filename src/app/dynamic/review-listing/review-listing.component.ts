import { Component, OnInit } from '@angular/core';
import { BusinessProfileReviews, ReviewObject } from 'src/app/models/ReviewObject';
import { ReviewService } from 'src/app/services/review.service';
import { StatusCode } from 'src/app/constants/StatusCode';
import { AlertService } from 'src/app/services/alert.service';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { LoaderService } from 'src/app/services/loader.service';
import { ActivatedRoute, Params } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CategoryService } from 'src/app/services/category.service';
import { CategoryObject } from 'src/app/models/CategoryObject';
import { SubCategoryObject } from 'src/app/models/SubCategoryObject';
import { AccessModule } from 'src/app/models/AccessModel';
import { AuthService } from 'src/app/services/auth.service';

@Component({
  selector: 'app-review-listing',
  templateUrl: './review-listing.component.html',
  styleUrls: ['./review-listing.component.css']
})
export class ReviewListingComponent implements OnInit {

  pageNumber:number =1;
  pageSize:number =10;
  reviews!: ReviewObject[]; 
  totalItems:number =0;
  review!: ReviewObject;
  searchText: string='';
  searchTextChange= new Subject<string>();
  ratings:number[]=[];
  statusIds:number[]=[];
  ratingOptions: number[] = [1.0, 2.0, 3.0, 4.0, 5.0];
  statusOptions = [
    // { label: 'Pending', value: 3 },
    { label: 'Blocked', value: 6 },
    { label: 'Approved', value: 5 }
  ];
  loading=false;
  dummyRatings: number[]=[];
  dummyStatusIds: number[]=[];
  sortingOptions =[
    { label: 'Highest Rating', value: 'rating_desc' },
    { label: 'Lowest Rating', value: 'rating_asc' },
    { label: 'Newest', value: 'updated_desc' },
    { label: 'Oldest', value: 'updated_asc' }
  ];
  selectedSortOption = 'updated_desc';
  dummySelectedSortOption:string='updated_desc';
  showSelectedSort=false;
  filterFlag:boolean=false;
  currentItems!:number;
  isPendingActive: boolean=false;
  isBlocked: boolean=false;
  isApproved: boolean=true;

  totalReviews: number=0;
  approvedReviews: number=0;
  blockedReviews: number=0;
  pendingReviews: number=0;

  selectedReview1!: BusinessProfileReviews;
  replyPageSize:number=2;
  allRepliesLoadedMap: { [reviewUuid: string]: boolean } = {};
  replyPageTrackers: { [reviewUuid: string]: number } = {};

  approvedPageNumber: number = 1;
  pendingPageNumber: number = 1;
  blockedPageNumber: number = 1;

  listOfCategoryNames: string[] = [];
  listOfSelectedCategoryNames: string[] = [];
  dummyListOfSelcetedCategoryNames: string[] = [];
  listOfSubCategoryNames: string[] = [];
  listOfSelectedSubCategoryNames: string[] = [];
  dummyListOfSelcetedSubCategoryNames: string[] = [];
  categories!: CategoryObject[];
  subCategories!: SubCategoryObject[];

  selectedDateRange: Date[] = [];
  startDate: Date | null = null;
  endDate: Date | null = null;

  access: AccessModule | null = null; //for access control
  canRead(): boolean {
    return !!this.access?.rx;
  }
  canWrite(): boolean {
    return !!this.access?.wx;
  }
  constructor(private reviewService:ReviewService,
              private alertService:AlertService,
              private loaderService:LoaderService,
              private route: ActivatedRoute,
              private modalService: NgbModal,
              private categoryService: CategoryService, private auth: AuthService) {}

  readonly StatusCode=StatusCode;

  ngOnInit(): void {
    const currentPath: string = this.route.snapshot.routeConfig?.path || '';
    this.auth.getAccessModuleForCurrentRoute(currentPath).subscribe(module => {
    this.access = module;
    });
    this.route.queryParams.subscribe(params => {
      const status = params['status'];
      if (status === 'PENDING') {
        this.pending();
      } else {
        this.loadReviews(); // default
      }
    });
    // this.loadReviews();
    this.searchTextChange //applying debounceTime to reduce api hits when searching
    .pipe(
      debounceTime(300),
      distinctUntilChanged()
    )
    .subscribe((keyword:string)=>{
      this.searchBarOnKeyword(keyword);
    });
  this.loadReviewsCount(); 
  this.categoryService.getAllCategoriesWithSubCategories().subscribe({
    next: (response) => {
      this.categories = response;
      this.listOfCategoryNames = this.categories.map(category => category.name);
      this.listOfSubCategoryNames = this.categories.flatMap(category =>
        category.subCategories.map(subCategory => subCategory.name)
      );  
      
    }, error: (err) => {
      console.error('Error fetching categories:', err);
    }
  });
  }
  loadReviewsCount(){
    this.reviewService.loadReviewsCount().subscribe(
      (res)=>{
        if(res.status){
          this.totalReviews=res.data.totalReviews;
          this.approvedReviews=res.data.approvedReviews;
          this.blockedReviews=res.data.blockedReviews;
          this.pendingReviews=res.data.pendingReviews;
        }else{
          this.approvedReviews=0;
          this.blockedReviews=0;
          this.pendingReviews=0;
        }
      },
      (error)=>{
        console.error("Error fetching reviews count", error);
      }
    );
  }
  loadReviews(){
    // this.loaderService.show();
    this.pendingPageNumber=1;
    this.blockedPageNumber=1;
    this.isApproved=true;
    this.isBlocked=false;
    this.isPendingActive=false;
    this.loading=true;
    // const pageIndex=this.pageNumber-1;
    const pageIndex = this.approvedPageNumber - 1;
    // const statusCodeId=[5];
    this.statusIds=[5]
    this.reviewService.getAllReviews(pageIndex,this.pageSize,this.ratings,this.statusIds,this.searchText,this.selectedSortOption,this.listOfSelectedCategoryNames,this.listOfSelectedSubCategoryNames, this.startDate, this.endDate).subscribe(
      (res)=>{
        if(res.status){
          // this.loaderService.hide();
          this.loading=false;
          this.reviews=res.data;
          this.totalItems=res.totalItems;
          this.currentItems=this.reviews.length;
          // this.approvedReviews=res.approvedReviews;
          // this.blockedReviews=res.blockedReviews;
          // this.pendingReviews=res.pendingReviews;
        }else{
          // this.loaderService.hide();
          this.loading=false;
          this.reviews=[];
        }
      }
    )
  }

  // changing Status to APPROVED or REJECTED

  changeStatus(review:ReviewObject,id:number){
    this.reviewService.changeReviewStatus(review,id)
    .subscribe(
      (res)=>{
        this.review=res.data;
        this.loadReviews();
        this.loadReviewsCount();
        if(this.isPendingActive){
          this.isPendingActive=false;
        }
      },
      (error)=>{
        this.alertService.showAlert('error', 'Status could not be changed');
      }
    )
  }
  /*
  Used to point to debounceTime
  */
  searchBar(event:any){
    const keyword=event.target.value;
    this.searchTextChange.next(keyword); 
  }

  searchBarOnKeyword(event:any){
    this.searchText=event.trim();
      if(this.searchText.length==0){
        this.loadReviews();
      }else{
        this.loading=true;
      // const pageIndex=this.pageNumber-1;
      const pageIndex = this.getCurrentPageNumber() - 1;
      this.reviewService.getAllReviews(pageIndex,
                                       this.pageSize,
                                       this.ratings,
                                       this.statusIds,
                                       this.searchText,
                                       this.selectedSortOption,
                                       this.listOfSelectedCategoryNames,
                                       this.listOfSelectedSubCategoryNames,
                                       this.startDate,
                                       this.endDate)
      .subscribe(
        (res)=>{
          if(res.status){
            this.loading=false;
            this.reviews=res.data;
            this.currentItems=this.reviews.length;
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
    this.loadReviews();   
   }


   filterOpen(){
    this.filterFlag=!this.filterFlag;
   }
   filterClose(){
    // this.loadReviews();
    this.ratings=this.dummyRatings;
    this.statusIds=this.dummyStatusIds;
    this.filterFlag=false;
    this.selectedSortOption=this.dummySelectedSortOption;
    this.listOfSelectedCategoryNames = this.dummyListOfSelcetedCategoryNames;
    this.listOfSelectedSubCategoryNames = this.dummyListOfSelcetedSubCategoryNames;
   }

   clearMultiFilters(){
    this.ratings=[];
    this.statusIds=[];
    this.dummyRatings=[];
    this.statusIds=[];
    this.dummyStatusIds=[];
    this.selectedSortOption='updated_desc';
    this.showSelectedSort=false;
    this.listOfSelectedCategoryNames=[]
    this.listOfSelectedSubCategoryNames=[];
    this.dummyListOfSelcetedCategoryNames=[];
    this.dummyListOfSelcetedSubCategoryNames=[];
    this.startDate=null;
    this.endDate=null;
    this.loadReviews();
   }

   applyFilters():void{
    this.loading=true;
    this.filterFlag=false;
    this.dummyRatings=this.ratings;
    this.dummyStatusIds=this.statusIds;
    // const pageIndex=this.pageNumber-1;
    const pageIndex = this.getCurrentPageNumber() - 1;
    this.dummySelectedSortOption=this.selectedSortOption;
    this.showSelectedSort=true;
    this.dummyListOfSelcetedCategoryNames=this.listOfSelectedCategoryNames;
    this.dummyListOfSelcetedSubCategoryNames=this.listOfSelectedSubCategoryNames;
    this.reviewService.getAllReviews(pageIndex,this.pageSize,this.ratings,this.statusIds,this.searchText,this.selectedSortOption, this.listOfSelectedCategoryNames, this.listOfSelectedSubCategoryNames, this.startDate, this.endDate)
    .subscribe({
    next: (response)=>{
      this.loading=false;
      this.reviews=response.data || [];
      this.totalItems=response.totalItems || 0;
      this.currentItems=this.reviews.length;
    },
    error: (err)=>{
      this.alertService.showAlert('error','Error occured while fetching filtered reviews');
      // this.selectedSortOption='updated_desc';
    }
    })
   }

  //  onPageChange(page: number){      
  //   this.pageNumber = page;
  //   this.loadReviews();
  // }
  onPageChange(page: number) {
    if (this.isApproved) {
      this.approvedPageNumber = page;
      this.loadReviews();
    } else if (this.isPendingActive) {
      this.pendingPageNumber = page;
      this.pending();
    } else if (this.isBlocked) {
      this.blockedPageNumber = page;
      this.blocked();
    }
  }
  

  clearRatings(){
    this.ratings=[];
    this.dummyRatings=[];
    this.applyFilters();
  }

  clearStatus(){
    this.statusIds=[];
    this.dummyStatusIds=[];
    this.applyFilters();
  }

  clearSort(){
    this.selectedSortOption='updated_desc';
    this.applyFilters();
    this.showSelectedSort=false;
  }

  clearCategory(){
    this.listOfSelectedCategoryNames=[];
    this.dummyListOfSelcetedCategoryNames=[];
    this.applyFilters();
  }

  clearSubCategory(){
    this.listOfSelectedSubCategoryNames=[];
    this.dummyListOfSelcetedSubCategoryNames=[];
    this.applyFilters();
  }

  get displaySortLabel(): string{
      const selectedSort=this.sortingOptions.find(option=>option.value == this.selectedSortOption);
      return selectedSort? selectedSort.label: 'Newest';
  }

  get displayStatusLabels(): string[] {
    return this.statusIds.map(id => {
      const selectedStatus = this.statusOptions.find(option => option.value === id);
      return selectedStatus ? selectedStatus.label : '';
    });
  }

  shouldShowPagination(): boolean {
    const hasSearch = this.searchText && this.searchText.trim().length > 0;
  
    // Do not show pagination if no users are currently displayed
    if (this.reviews.length === 0) {
      return false;
    }
  
    // Show pagination only if current page has fewer users than total available
    // return this.currentItems >= this.pageSize;
    // if(this.currentItems<this.pageSize && this.pageNumber==1){
    //   return false;
    // }
    const currentPage = this.getCurrentPageNumber();
    if (this.currentItems < this.pageSize && currentPage === 1) {
    return false;
}
    return this.currentItems<this.totalItems;
  }

  pending(){
    // this.isPendingActive=!this.isPendingActive;
    this.approvedPageNumber=1;
    this.blockedPageNumber=1;
    this.isPendingActive=true;
    this.isBlocked=false;
    this.isApproved=false;
    if(this.isPendingActive){
    this.loading=true;
    // const pageIndex=this.pageNumber-1;
    const pageIndex = this.pendingPageNumber - 1;
    // const statusCodeId=[3];
    this.statusIds=[3];
    this.reviewService.getAllReviews(pageIndex,this.pageSize,this.ratings,this.statusIds,this.searchText,this.selectedSortOption,this.listOfSelectedCategoryNames,this.listOfSelectedSubCategoryNames,this.startDate, this.endDate)
    .subscribe(
      (res)=>{
        if(res.status){
          this.loading=false;
          this.reviews=res.data;
          this.currentItems=this.reviews.length;
        }else{
          this.loading=false;
          this.reviews=[];
        }
      }
    )
   }else{
    this.loadReviews();
   }
  }

  blocked(){
    this.pendingPageNumber=1;
    this.approvedPageNumber=1;
    this.isBlocked=true;
    this.isPendingActive=false;
    this.isApproved=false;
    if(this.isBlocked){
    this.loading=true;
    // const pageIndex=this.pageNumber-1;
    const pageIndex = this.blockedPageNumber - 1;
    // const statusCodeId=[6];
    this.statusIds=[6];
    this.reviewService.getAllReviews(pageIndex,this.pageSize,this.ratings,this.statusIds,this.searchText,this.selectedSortOption,this.listOfSelectedCategoryNames,this.listOfSelectedSubCategoryNames,this.startDate, this.endDate)
    .subscribe(
      (res)=>{
        if(res.status){
          this.loading=false;
          this.reviews=res.data;
          this.currentItems=this.reviews.length;
        }else{
          this.loading=false;
          this.reviews=[];
        }
      }
    )
   }else{
    this.loadReviews();
  }
  }

  getShowingRange(): string {
    // const start = (this.pageNumber - 1) * this.pageSize + 1;
    const currentPage = this.getCurrentPageNumber();
    const start = (currentPage - 1) * this.pageSize + 1;
    const end = Math.min(start + this.pageSize - 1, this.totalItems);
    return `Showing ${start}-${end} of ${this.totalItems}`;
  }
  
  openReviewModal(modal: any, review: any): void {
    const reviewUuid = review.uuid; // or review.uuid based on your variable
    // const userUuid = this.getLoggedInUserUuid(); // optional: depends on your auth context
  
    this.replyPageTrackers[reviewUuid] = 2;
    this.allRepliesLoadedMap[reviewUuid] = false;
    this.reviewService.getReviewDetails(reviewUuid).subscribe({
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
  
    this.reviewService.reviewAllReply(currentPage, this.replyPageSize, review.reviewUuid, '')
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

  getCurrentPageNumber(): number {
    if (this.isApproved) return this.approvedPageNumber;
    if (this.isPendingActive) return this.pendingPageNumber;
    if (this.isBlocked) return this.blockedPageNumber;
    return 1;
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
    this.loadReviews();
  }

}
