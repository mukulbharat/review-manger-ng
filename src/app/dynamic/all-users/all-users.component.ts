import { Component, OnInit } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { BusinessProfileReviews, ReviewObject, UserProfileReviews } from 'src/app/models/ReviewObject';
import { UserListingObject } from 'src/app/models/UserListingObject';
import { UserObject } from 'src/app/models/UserObject';
import { AlertService } from 'src/app/services/alert.service';
import { ReviewService } from 'src/app/services/review.service';
import { UserService } from 'src/app/services/user.service';
import { CityList, StateList } from 'src/app/models/AddressInfo';
import { HttpClient } from '@angular/common/http';
import { ResponseObject } from 'src/app/constants/ResponseObject';
import { BASE_URL, Routes } from 'src/app/constants/Routes';
import { BusinessService } from 'src/app/services/business.service';
import { AddressService } from 'src/app/services/address.service';
import { endOfMonth, format, subDays } from 'date-fns';
import { AuthService } from 'src/app/services/auth.service';
import { ActivatedRoute } from '@angular/router';
import { AccessModule } from 'src/app/models/AccessModel';


@Component({
  selector: 'app-all-users',
  templateUrl: './all-users.component.html',
  styleUrls: ['./all-users.component.css']
})
export class AllUsersComponent implements OnInit {

  users:UserObject[]=[];
  pageNumber:number=1;
  pageSize:number=10;
  totalItems!:number;
  statusIds:number[]=[];
  searchText:string='';
  userListing!: UserListingObject;
  activeUsers!:number;
  inactiveUsers!:number;
  searchTextChange= new Subject<string>();
  // onSearchUserListing
  filterFlag:boolean=false;
  statusOptions = [
    { label: 'Active', value: 1 },
    { label: 'In-Active', value: 2 }
  ];
  selectedStatusId:number[]=[];
  loading=false;
  dummySelectedStatusId:number[]=[];
  selectedUser!: UserObject;
  ratings:number[]=[];
  userReviews:ReviewObject[]=[];
  showBusiness=false;
  userUuid:string='';
  genderOptions = [
    { label: 'Male', value: 'Male' },
    { label: 'Female', value: 'Female' },
    { label: 'Others', value: 'Others' }
  ];
  selectedGenders:string[]=[];
  dummySelectedGenders:string[]=[];
  rangeValue = [25,35];
  minAge!: number | null;
  maxAge!: number | null;
  ageFilter=false;
  dummyMinAge!:number| null;
  dummyMaxAge!:number | null;
  stateList!: StateList[];
  selectedStates:string[]=[];
  dummySelectedStates:string[]=[];
  cityList!: CityList[];
  selectedCities: string[]=[];
  dummySelectedCities: string[]=[];
  currentItems!:number;
  reviews: UserProfileReviews[]=[];
  userModalPageNumber: number=1;
  userModalPageSize: number=5;
  totalReviews!: number;
  replyPageTrackers: { [reviewUuid: string]: number } = {};
  allRepliesLoadedMap: { [reviewUuid: string]: boolean } = {};

  selectedDateRange: Date[] = [];
  startDate: Date | null = null;
  endDate: Date | null = null;

  webCount!:number;
  appCount!:number;
  iosCount!:number;
  refCodeCount!:number;
  sourceOptions = [
    {label: 'Web',value: 'web'},
    {label: 'Android',value: 'android'},
    {label: 'iOS',value: 'ios'}
  ];
  selectedSource: string[]=[];
  dummySelectedSource: string[]=[];

  refCodeOptions = [
    {label: 'CLUB1000', value: 'CLUB1000'}
  ]
  selectedRefCode:string[]=[];
  dummySelectedRefCode: string[]=[];

  selectedSources: string[] = [];
  selectedRefCodes: string[] = [];
  isExporting = false;
  // listOfState: any[] = [];
  listOfCity: any[] = [];
  listOfSelectedCity: any[] = [];

  access: AccessModule | null = null; //for access control

  constructor(
    private userService : UserService,
    private alertService : AlertService,
    private reviewsService: ReviewService,
    private http: HttpClient,
    private businessService:BusinessService,
    private addressService:AddressService,
    private route: ActivatedRoute , private auth: AuthService
  ) { }

 canWrite:boolean = false;
 canRead:boolean = true; // Default to true, can be set based on access
  ngOnInit(): void {
    const currentPath: string = this.route.snapshot.routeConfig?.path || '';
    this.auth.getAccessModuleForCurrentRoute(currentPath).subscribe(module => {
      this.access = module;
      this.canWrite = this.access?.wx || false; // Set canWrite as a boolean based on access
      this.canRead = this.access?.rx || true; // Default to true if rx is not defined
      // console.log('Access for current route:', currentPath, this.access);
    });
    this.loadUsers();
    this.searchTextChange
    .pipe(
      debounceTime(300),
      distinctUntilChanged()
    )
    .subscribe((keyword:string)=>{
      this.searchBarOnKeyword(keyword);
    });
    this.loadStates();
    this.loadCities();
  }

  loadUsers(){
    this.loading=true;
    const pageIndex=this.pageNumber-1;
    this.userService.getAllUsers(pageIndex,this.pageSize,this.statusIds,this.searchText,this.selectedGenders,this.minAge,this.maxAge,this.selectedStates,this.selectedCities, this.startDate, this.endDate, this.selectedSource,this.selectedRefCode).subscribe(
      (res)=>{
        if(res.status){
          this.loading=false;
          this.userListing=res.data;
          this.users=this.userListing.usersList;
          this.totalItems=this.userListing.totalItem;
          this.activeUsers=this.userListing.activeUsers;
          this.inactiveUsers=this.userListing.inactiveUsers;
          this.currentItems=res.totalItems;
          this.webCount=this.userListing.webCount;
          this.appCount=this.userListing.androidCount;
          this.iosCount=this.userListing.iosCount;
          this.refCodeCount=this.userListing.refCodeCount;
        }else{
          this.loading=false;
          this.users=[];
          this.totalItems=0;
          this.activeUsers=0;
          this.inactiveUsers=0;
          this.webCount=0;
          this.appCount=0;
          this.iosCount=0;
        }
      }
    )
  }

  searchBar(event:any, showBusiness:boolean){
    const keyword=event.target.value;
    this.showBusiness=showBusiness;
    this.searchTextChange.next(keyword);
  }

  searchBarOnKeyword(event:any){
    this.searchText=event.trim();
    if(!this.showBusiness){
    if(this.searchText.length===0){
      this.loadUsers();
    }else{
      const pageIndex=this.pageNumber-1;
      this.userService.getAllUsers(pageIndex,this.pageSize,this.statusIds,this.searchText,this.selectedGenders,this.minAge,this.maxAge,this.selectedStates,this.selectedCities,this.startDate,this.endDate,this.selectedSource,this.selectedRefCode)
      .subscribe(
        (res)=>{
          if(res.status){
            this.userListing=res.data;
            this.users=this.userListing.usersList;
            this.currentItems=res.totalItems;
          }else{
            this.users=[];
            this.currentItems=0;
          }
        },
        (err)=>{
          this.alertService.showAlert('error','User search failed!')
          this.users=[]
          this.currentItems=0;
        }
      )
    }
   }else{
    if(this.searchText.length===0){
      // this.getReviews(this.userUuid);
      this.getReviewsForUserProfile(this.userUuid);
    }else{
      const pageIndex=this.pageNumber-1;
      // this.reviewsService.searchByUser(pageIndex,this.pageSize,this.userUuid,this.ratings,this.searchText)
      this.reviewsService.searchByUser(this.userUuid,this.ratings,this.searchText)
      .subscribe(
        (res)=>{
          if(res.status){
            this.userReviews=res.data;
          }
        }
      )
    }
   }
  }

  closeSearch(): void{
    this.searchText='';
    this.loadUsers();
    if(this.showBusiness){
      // this.getReviews(this.userUuid);
      this.getReviewsForUserProfile(this.userUuid);
    }
  }

  filterOpen(){
    this.filterFlag=!this.filterFlag;
   }

  filterClose(){
    this.selectedStatusId=this.dummySelectedStatusId;
    this.selectedGenders=this.dummySelectedGenders;
    this.filterFlag=false;
    this.selectedStates=this.dummySelectedStates;
    this.selectedCities=this.dummySelectedCities;
    this.ageFilter=false;
    this.minAge=this.dummyMinAge;
    this.maxAge=this.dummyMaxAge;
    this.selectedSource=this.dummySelectedSource;
    this.selectedRefCode=this.dummySelectedRefCode;
    if(this.selectedCities.length==0)
    {
      this.loadCities();
    }
  }

  clearMultiFilters(){
    this.selectedStatusId=[];
    this.dummySelectedStatusId=[];
    this.selectedGenders=[];
    this.dummySelectedGenders=[];
    this.dummyMinAge=null;
    this.minAge=null;
    this.dummyMaxAge=null;
    this.maxAge=null;
    this.ageFilter=false;
    this.selectedStates=[];
    this.dummySelectedStates=[];
    // this.cityList=[];
    this.selectedCities=[];
    this.dummySelectedCities=[];
    this.startDate=null;
    this.endDate=null;
    this.selectedSource=[];
    this.dummySelectedSource=[];
    this.selectedRefCode=[];
    this.dummySelectedRefCode=[];
    this.loadUsers();
  }

  applyFilters(){
    this.filterFlag=false;
    const pageIndex=this.pageNumber-1;
    this.userService.getAllUsers(pageIndex,this.pageSize,this.selectedStatusId,this.searchText,this.selectedGenders,this.minAge,this.maxAge,this.selectedStates,this.selectedCities,this.startDate,this.endDate, this.selectedSource, this.selectedRefCode).subscribe(
      (res)=>{
        if(res.status){
          this.userListing=res.data;
          this.users=this.userListing.usersList;
          this.dummySelectedStatusId=this.selectedStatusId;
          this.dummySelectedGenders=this.selectedGenders;
          this.dummyMinAge=this.minAge;
          this.dummyMaxAge=this.maxAge;
          this.dummySelectedStates=this.selectedStates;
          this.dummySelectedCities=this.selectedCities;
          this.currentItems=res.totalItems;
          this.dummySelectedSource=this.selectedSource;
          this.dummySelectedRefCode=this.selectedRefCode
        }else{
          this.users=[];
        }
      }
    )
  }

  get displayStatusLabels(): string[] {
    return this.selectedStatusId.map(id => {
      const selectedStatus = this.statusOptions.find(option => option.value === id);
      return selectedStatus ? selectedStatus.label : '';
    });
  }

  clearStatus(){
    this.selectedStatusId=[];
    this.dummySelectedStatusId=[];
    this.applyFilters();
  }

  onPageChange(page: number){      
    this.pageNumber = page;
    this.loadUsers();
  }

  openUserModal(user:UserObject){
    this.selectedUser=user;
    // this.userModalPageNumber=1;
    // this.getReviewsForUserProfile(user.uuid);
  }

  // getReviews(userUuid:string){
  //   this.userUuid=userUuid;
  //   console.log('USer UUID', userUuid);
  //   const pageIndex=this.pageNumber-1;
  //   // this.reviewsService.searchByUser(pageIndex,this.pageSize,userUuid,this.ratings,this.searchText).subscribe(
  //     this.reviewsService.searchByUser(userUuid,this.ratings,this.searchText).subscribe(
  //     (res)=>{
  //       if(res.status){
  //         this.userReviews=res.data;
  //         console.log("🚀 ~ AllUsersComponent ~ getReviews ~ this.userReviews:", this.userReviews)
  //       }else{
  //         this.alertService.showAlert('error', 'Failed to fetch reviews');
  //       }
  //     },
  //     (error)=>{
  //       this.alertService.showAlert('error', 'Something went wrong');
  //     }
  //   )
  // }

  showUserProfile(){
    this.showBusiness=false;
  }

  get displayGenderLabels(): string[] {
    return this.selectedGenders.map(val => {
      const option = this.genderOptions.find(g => g.value === val);
      return option ? option.label : '';
    });
  }

  clearGender(){
    this.selectedGenders=[];
    this.dummySelectedGenders=[];
    this.applyFilters();
  }

  onChange(value: number): void {
  }

  onAfterChange(value: number[] | number): void {
    if (Array.isArray(value)) {
      const [firstValue, secondValue] = value;
      // Store in variables or component properties
      this.minAge = firstValue;
      this.maxAge = secondValue;
      this.ageFilter=true;
    }
  }

  get displayAge(): string {
    if(this.ageFilter){
    if (this.minAge != null && this.maxAge != null) {
      return `${this.minAge} - ${this.maxAge}`;
    } else if (this.minAge != null) {
      return `Min ${this.minAge}`;
    } else if (this.maxAge != null) {
      return `Max ${this.maxAge}`;
    } else {
      return '';
    }
  }else{
    return '';
  }
  }

  clearAge(): void {
    this.minAge = null;
    this.dummyMinAge=null;
    this.maxAge = null;
    this.dummyMaxAge=null;
    this.ageFilter=false;
    this.applyFilters();
    // Trigger your filter logic here if needed
  }

  loadStates(): void {
    this.http.get<ResponseObject>(`${BASE_URL}/address/state`)
      .subscribe({
        next: (response) => {
          if (response.status) {
            this.stateList = response.data;
          }
          else {
          }
        },
        error: (err) => console.error('Error loading states:', err)
      });
  }
  get displayStateLabels(): string[] {
    return this.selectedStates;
  }
  
  clearStates(): void {
    this.selectedStates = [];
    this.dummySelectedStates=[];
    this.applyFilters();
  }

  loadCities(): void{
    this.http.get<ResponseObject>(`${BASE_URL}/address/cities`)
    .subscribe({
      next: (response) => {
        if (response.status) {
          this.cityList = response.data;
        }
        else {
        }
      },
      error: (err) => console.error('Error loading cities:', err)
    });
  }
  get displayCityLabels(): string {
    return this.selectedCities.join(', ');
  }
  clearCities(): void {
    this.selectedCities = [];
    this.dummySelectedCities=[];
    this.applyFilters(); // Optional: trigger filter refresh
  } 
  
  shouldShowPagination(): boolean {
    const hasSearch = this.searchText && this.searchText.trim().length > 0;
  
    // Do not show pagination if no users are currently displayed
    if (this.users.length === 0) {
      return false;
    }
  
    // Show pagination only if current page has fewer users than total available
    // return this.currentItems >= this.pageSize;
    if(this.currentItems<this.pageSize && this.pageNumber==1){
      return false;
    }
    // return this.currentItems<this.totalItems;
    return true;
  }
  getShowingRange(): string {
    const start = (this.pageNumber - 1) * this.pageSize + 1;
    const end = Math.min(start + this.pageSize - 1, this.totalItems);
    // return `Showing ${start}-${end} of ${this.totalItems}`;
    return `Showing ${start}-${end} of ${this.currentItems}`;
  }
  
  // shouldShowPagination(): boolean {
  //   const hasSearch = this.searchText && this.searchText.trim().length > 0;
  
  //   // If search is applied and totalItems is greater than pageSize, show pagination
  //   if (hasSearch && this.totalItems > this.pageSize) {
  //     return true;
  //   }
  
  //   // Show pagination in normal (non-search) mode if totalItems > pageSize
  //   return !hasSearch && this.totalItems > this.pageSize;
  // }
  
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
  
  getReviewsForUserProfile(
    userUuid: string
    ){
      this.loading = true;

      this.reviewsService.reviewsForUserProfile(userUuid, this.userModalPageNumber, this.userModalPageSize)
        .subscribe(
          (res) => {
            this.loading = false;
    
            if (res.status) {
              this.reviews = res.data.replies;
              this.totalReviews = res.data.totalReplies;
            } else {
              this.reviews = [];
            }
          },
          (error) => {
            this.loading = false;
            this.alertService.showAlert('error', 'Failed to fetch user reviews');
            this.reviews = [];
          }
        );
    }

    onUserModalPageChange(page: number): void {
      this.userModalPageNumber = page;
      this.getReviewsForUserProfile(this.selectedUser.uuid);
    }
    
    getReplies(review: UserProfileReviews) {
      const currentPage = this.replyPageTrackers[review.reviewUuid] || 2;
    
      this.reviewsService.reviewAllReply(currentPage, 2, review.reviewUuid, '')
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

    shouldShowModalPagination(): boolean {
      // const hasSearch = this.searchText && this.searchText.trim().length > 0;
    
      // Do not show pagination if no users are currently displayed
      if (this.reviews.length === 0) {
        return false;
      }
    
      // Show pagination only if current page has fewer users than total available
      // return this.currentItems >= this.pageSize;
      // if(this.reviews.length<this.pageSize && this.pageNumber==1){
      if(this.reviews.length<this.userModalPageSize && this.pageNumber==1){
        return false;
      }
      return this.reviews.length<=this.totalReviews;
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
      this.loadUsers();
    }

    get displaySource(): string[] {
  const values = Array.isArray(this.selectedSource) ? this.selectedSource : [this.selectedSource];
  return values
    .map(val => {
      const option = this.sourceOptions.find(o => o.value === val);
      return option ? option.label : '';
    })
    .filter(label => label !== '');
  // return this.selectedSource.map(val => {
  //     const option = this.sourceOptions.find(g => g.value === val);
  //     return option ? option.label : '';
  //   });
}

    clearSource(): void {
      this.selectedSource=[];
      this.dummySelectedSource=[];
      this.loadUsers();
    }

    clearRefCode(): void {
      this.selectedRefCode=[];
      this.dummySelectedRefCode=[];
      this.loadUsers();
    }

  userExportData(){
    this.userService.downloadUserData();
  }

  isVerifying = false;
  sendingOtp = false;
  isModalVisible = false;
  modalStep = 1;
  otp :string= '';
  otpError = '';
  otpArray: string[] = ['', '', '', '', '', ''];
  loadingCategories: boolean = false;
  newPincode: string = '';
  filters: {
    dateRange: any[]; 
    source: string[];
    refCode: string[];
    stateList: string[];
    cityList: string[];
    pincodeList: string[];
  } = {
    dateRange: [],
    source: [],
    refCode: [],
    stateList: [],
    cityList: [],
    pincodeList: []
  };
  ranges = {
    'Last 7 Days': [subDays(new Date(), 6), new Date()],
    'Last 30 Days': [subDays(new Date(), 29), new Date()],
    'Last 60 Days': [subDays(new Date(), 59), new Date()],
    'Last 90 Days': [subDays(new Date(), 89), new Date()]
  };

  timer: number = 60;
  interval: any;
  loginEnabled = false;
  showResend = false;
  exportErrorMessage: string | null = null;

intervalRef: any = null;

startTimer(): void {
  this.timer = 60;
  this.showResend = false;

  if (this.intervalRef) clearInterval(this.intervalRef);

  this.intervalRef = setInterval(() => {
    this.timer--;
    if (this.timer <= 0) {
      clearInterval(this.intervalRef);
      this.showResend = true;
    }
  }, 1000);
}

onExportClick(): void {
  this.sendingOtp = true;
  this.modalStep = 1;
  this.businessService.sendOtpToAdmin().subscribe({
    next: (res) => {
      this.sendingOtp = false;
      if (res?.status) {
        this.startTimer();
      } else {
        this.otpError = res?.message || 'Failed to send OTP. Please try again.';
      }
    },
    error: (err) => {
      this.sendingOtp = false;
      this.otpError = err?.error?.message || 'Error sending OTP. Please try again.';
    }
  });
}

verifyOtp(): void {
  const fullOtp = this.otpArray.join('');
  if (fullOtp.length !== 6) {
    this.otpError = 'Please enter all 6 digits.';
    return;
  }

  this.isVerifying = true;
  this.otpError = '';

  this.businessService.verifyOtpFromAdmin(fullOtp).subscribe({
    next: (res) => {
      this.isVerifying = false;
      if (res?.status) {
        // OTP ok — move to modal step 2 (filters)
        this.modalStep = 2;

        // optionally load states on entering modal step 2
        this.loadStates();
      } else {
        this.otpError = res?.message || 'Invalid OTP';
      }
    },
    error: () => {
      this.isVerifying = false;
      this.otpError = 'Failed to verify OTP.';
    }
  });
}

// load states (if you don't already)
// loadStates(): void {
//   this.addressService.getStates().subscribe({
//     next: (res) => {
//       if (res?.status) {
//         this.listOfState = res.data;
//       } else {
//         this.alertService?.showAlert('Error loading states', 'error');
//       }
//     },
//     error: (err) => {
//       console.error(err);
//       this.alertService?.showAlert('Network error loading states', 'error');
//     }
//   });
// }

// ensure fetchCitiesByStateIds exists (you already had it)
fetchCitiesByStateIds(stateIds: number[]) {
  this.addressService.getCitiesByStateIds(stateIds).subscribe({
    next: (response) => {
      if (response.status) {
        this.cityList = response.data;
      } else {
        this.alertService?.showAlert('error','Backend Error: ');
      }
    },
    error: (err) => {
      console.error(err);
      this.alertService?.showAlert('error', 'Network Error: Could not fetch cities');
    }
  });
}

// submit export filters - uses exportService.exportUsers
submitExportFilters(): void {
  // const [start, end] = this.filters.dateRange || [];
  this.startDate=this.selectedDateRange[0] || null;
  this.endDate=this.selectedDateRange[1] || null;
  const payload = {
    // backend expects date objects or strings; here we send ISO date strings (yyyy-MM-dd)
    // startDate: start ? format(new Date(start), 'yyyy-MM-dd') : null,
    // endDate: end ? format(new Date(end), 'yyyy-MM-dd') : null,
    startDate: this.startDate ? format(new Date(this.startDate), 'yyyy-MM-dd') : null,
    endDate: this.endDate ? format(new Date(this.endDate), 'yyyy-MM-dd') : null,
    source: this.selectedSource && this.selectedSource.length ? this.selectedSource : null,
    refCode: this.selectedRefCode && this.selectedRefCode.length ? this.selectedRefCode : null,
    // stateList: this.filters.stateList && this.filters.stateList.length ? this.filters.stateList : null,
    stateList: this.selectedStates && this.selectedStates ? this.selectedStates : null,
    cityList: this.listOfSelectedCity && this.listOfSelectedCity.length ? this.listOfSelectedCity.map(c => c.name) : null,
    // cityList: this.selectedCities && this.selectedCities.length ? this.selectedCities.map(c=>c.name) : null,
    pincodeList: this.filters.pincodeList && this.filters.pincodeList.length ? this.filters.pincodeList : null
  };
  console.log("Start adn End Dates", payload.startDate, payload.endDate);

  this.isExporting = true;
  this.exportErrorMessage = null;

  this.userService.exportUsers(payload).subscribe({
    next: (blob: Blob) => {
      const file = new Blob([blob], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(file);
      link.download = 'user_data.xlsx';
      link.click();
      window.URL.revokeObjectURL(link.href);

      this.resetModalFilters();
      // hide modal using bootstrap (if using data-bs-dismiss or programmatic close)
      this.isModalVisible = false; // (if you track open state)
    },
    error: (err) => {
      console.error('Export failed:', err);
      this.exportErrorMessage = 'Failed to export data. Please try again.';
      this.alertService?.showAlert('error',this.exportErrorMessage);
      this.isExporting = false;
    },
    complete: () => {
      this.isExporting = false;
    }
  });
}

resetModalFilters(): void {
  this.otp = '';
  this.otpArray= ['', '', '', '', '', ''];
  this.otpError = '';
  this.filters = {
    dateRange: [],
    source: [],
    refCode: [],
    stateList: [],
    cityList: [],
    pincodeList: []
  };
  this.listOfSelectedCity = [];
  this.selectedRefCode=[]
  this.selectedSource=[]
  this.startDate=null;
  this.endDate=null;
  this.selectedStates=[];
  clearInterval(this.intervalRef);
  this.exportErrorMessage = null;
}
closeModal(): void {
  this.otp = '';
  this.otpArray= ['', '', '', '', '', ''];
  this.otpError = '';
  this.modalStep = 1;
  this.filters = {
    dateRange: [],
    source: [],
    refCode: [],
    stateList: [],
    cityList: [],
    pincodeList: []
  };
  this.listOfSelectedCity = [];
  this.selectedRefCode=[]
  this.selectedSource=[]
  this.startDate=null;
  this.endDate=null;
  this.selectedStates=[];
  clearInterval(this.intervalRef);
}

removePincode(index: number): void {
  this.filters.pincodeList.splice(index, 1);
}

pincodeInput: string = '';

validatePincode(): void {
  this.pincodeInput = this.pincodeInput.replace(/[^0-9]/g, '');

  if (this.pincodeInput.length > 6) {
    this.pincodeInput = this.pincodeInput.substring(0, 6);
  }
  if (this.pincodeInput.length === 0) {
    this.exportErrorMessage = '';
  }
}

addPincode(): void {
  if (/^\d{6}$/.test(this.pincodeInput)) {
    if (!this.filters.pincodeList.includes(this.pincodeInput)) {
      this.filters.pincodeList.push(this.pincodeInput);
      this.pincodeInput = '';
      this.exportErrorMessage = '';
    } else {
      this.exportErrorMessage = 'Enter valid pincode';
    }
  } else {
    this.exportErrorMessage = 'Please enter a valid 6-digit pincode.';
  }
}

onChangingState(selectedStateNames: string[]): void {
  this.filters.stateList = selectedStateNames;

  // Convert selected names to their corresponding IDs
  const stateIds = this.stateList
    .filter(state => selectedStateNames.includes(state.name))
    .map(state => state.id);

  console.log('Selected State Names:', selectedStateNames);
  console.log('Resolved State IDs:', stateIds);

  this.fetchCitiesByStateIds(stateIds);
}

onOtpChange(value: string, index: number): void {
  if (!/^\d*$/.test(value)) return; 
  this.otpArray[index] = value;
  const next = document.querySelector<HTMLInputElement>(`input[data-idx="${index + 1}"]`);
  if (value && next) {
    next.focus();
  }
}

onOtpKeydown(event: KeyboardEvent, index: number): void {
  const currentInput = event.target as HTMLInputElement;

  // Handle backspace on empty input
  if (event.key === 'Backspace' && !currentInput.value && index > 0) {
    const prevInput = document.querySelector<HTMLInputElement>(`input[data-idx="${index - 1}"]`);
    if (prevInput) {
      prevInput.focus();
    }
  }
}

onOtpPaste(event: ClipboardEvent): void {
  event.preventDefault();
  const pastedData = event.clipboardData?.getData('text') ?? '';
  console.log('PASTE EVENT', event.clipboardData?.getData('text'))
  const digits = pastedData.replace(/\D/g, '').slice(0, this.otpArray.length);

  for (let i = 0; i < digits.length; i++) {
    this.otpArray[i] = digits[i];
    const input = document.querySelector<HTMLInputElement>(`input[data-idx="${i}"]`);
    if (input) input.value = digits[i];
  }

  // Focus the last filled box
  const next = document.querySelector<HTMLInputElement>(`input[data-idx="${digits.length}"]`);
  if (next) next.focus();
}

resendOtp(): void {
  this.sendingOtp = true;
  this.businessService.sendOtpToAdmin().subscribe({
    next: (res) => {
      this.sendingOtp = false;
      if (res.status) {
        this.sendingOtp = false;
        this.otpArray = ['', '', '', '', '', ''];
        this.otpError = '';
        this.startTimer(); 
        this.showResend = false; 
      } else {
        console.log('Failed to resend OTP');
      }
    },
    error: () => {
      this.sendingOtp = false;
      console.log('Network error while resending OTP');
    }
  });
}

onExportDateRangeChange(): void {
      if (this.selectedDateRange.length === 2) {
        this.startDate = this.selectedDateRange[0];
        this.endDate = this.selectedDateRange[1];
    
        // this.filterData.startDate = this.startDate;
        // this.filterData.endDate = this.endDate;
    
        // this.applyFilters(); 
      }
      else {
        this.startDate=null;
        this.endDate=null;
        
        // this.filterData.startDate = null;
        // this.filterData.endDate = null;
        this.applyFilters(); 
      }
    
    }

}
