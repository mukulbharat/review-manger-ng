import { HttpClient } from '@angular/common/http';
import { Component, OnInit, ViewChild } from '@angular/core';
import { BASE_URL, Routes } from 'src/app/constants/Routes';
import { CategoryService } from 'src/app/services/category.service';
import { PaginationService } from 'src/app/services/pagination.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { BusinessListingResponse } from 'src/app/models/BusinessListingResponse';
import { PaginationParams, PaginationParamsForFilter } from 'src/app/models/PaginationParams';
import { ResponseObject } from 'src/app/constants/ResponseObject';
import { DashboardObject, MonthlyDauCounts, UserDashboardCount } from 'src/app/models/DashboardObject';
import { DashboardService } from 'src/app/services/dashboard.service';
import { AlertService } from 'src/app/services/alert.service';
import { UserService } from 'src/app/services/user.service';
import { DailyUserSourceStats, GenderCount, MonthlyUserSourceStats, UserObject, WeeklyUserSourceStats } from 'src/app/models/UserObject';
import { UserListingObject } from 'src/app/models/UserListingObject';
import { CategoryObject } from 'src/app/models/CategoryObject';
import { Router } from '@angular/router';
import { ReviewService } from 'src/app/services/review.service';
import { ReviewObject, UserProfileReviews } from 'src/app/models/ReviewObject';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { CustomChartConfig } from 'src/app/models/CustomChartConfig';
import { PaymentService } from 'src/app/services/payment.service';
import { CategoryRevenue, MonthlyRevenue } from 'src/app/models/Revenue';
import * as Highcharts from 'highcharts';
import HC_map from 'highcharts/modules/map';
// import mapDataIN from '@highcharts/map-collection/countries/in/in-all.geo.json';
import mapDataIN from '@highcharts/map-collection/countries/in/custom/in-all-disputed.geo.json';

// import HighchartsMap from 'highcharts/modules/map';
import { StatusCode } from 'src/app/constants/StatusCode';
import { ChartConfiguration, ChartData, ChartOptions, ChartType } from 'chart.js';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import { BusinessService } from 'src/app/services/business.service';
import { SubscriptionService } from 'src/app/services/subscription.service';
import { ActiveUserStats } from 'src/app/models/ActiveUserStats';


/**
 * Apex chart imports
 */
import {
  ApexAxisChartSeries,
  ApexChart,
  ChartComponent,
  ApexDataLabels,
  ApexPlotOptions,
  ApexResponsive,
  ApexXAxis,
  ApexYAxis,
  ApexGrid,
  ApexLegend,
  ApexFill,
  ApexStates,
  ApexStroke,
  ApexTooltip,
  ApexTitleSubtitle,
  ApexMarkers,
} from "ng-apexcharts";

export type chartOptionsApex = {
  series?: ApexAxisChartSeries;
  chart?: ApexChart;
  dataLabels?: ApexDataLabels;
  plotOptions?: ApexPlotOptions;
  responsive?: ApexResponsive[];
  xaxis?: ApexXAxis;
  yaxis?: ApexYAxis | ApexYAxis[];
  legend?: ApexLegend;
  fill?: ApexFill;
  states?: ApexStates;
  stroke?: ApexStroke;
  grid?: ApexGrid;
  tooltip?: ApexTooltip;
  title?: ApexTitleSubtitle;
  markers?: ApexMarkers;
  
};



HC_map(Highcharts);
// HighchartsMap(Highcharts)


@Component({
  selector: 'app-admin-dashboard-new',
  templateUrl: './admin-dashboard-new.component.html',
  styleUrls: ['./admin-dashboard-new.component.css']
})
export class AdminDashboardNewComponent implements OnInit {

  
  readonly Routes = Routes;

  loading = false;
  businessListing: BusinessListingResponse = {
    totalBusiness: '',
    activeBusiness: '',
    inactiveBusiness: '',
    suggestedBusiness: '',
    businessList: [],
    total: 0,
    pageNumber: 0,
    pageSize: 0,
  };
  error: string | null = null;
  dashboardCount!: DashboardObject;
  totalUserCounts !: UserDashboardCount
  users: UserObject[] = [];
  userListing!: UserListingObject;
  categories!: CategoryObject[];
  selectedUser!: UserObject;
  userUuid: string = '';
  userReviews: ReviewObject[] = [];
  searchText: string = '';
  searchTextChange = new Subject<string>();
  reviews: UserProfileReviews[] = [];
  userModalPageNumber: number = 1;
  pageSize: number = 6;
  totalReviews!: number;
  replyPageTrackers: { [reviewUuid: string]: number } = {};
  allRepliesLoadedMap: { [reviewUuid: string]: boolean } = {};
  // monthlyRevenueChart!: CustomChartConfig;
  categoryRevenueChart!: CustomChartConfig;
  Highcharts: typeof Highcharts = Highcharts;
  chartOptionsBusiness: any;
  chartOptionsUser: any;
  chartConstructor = "mapChart";
  // chartConstructor1= "mapChart";
  activeMap: 'business' | 'user' = 'business';

  //for reviews listing
  reviewsList: ReviewObject[] = [];
  reviewsPageNumber: number = 0;
  reviewsPageSize: number = 6;
  statusIds = [StatusCode.APPROVED];
  sortBy = 'updated_desc';
  loadingReviews = false;

  monthlyStats: MonthlyUserSourceStats[] = [];
  weeklyStats: WeeklyUserSourceStats[] = [];
  selectedYear = new Date().getFullYear();
  // selectedMonth = new Date().getMonth() + 1;
  selectedMonth = 0; // 0 for all
  showMonthlyChart: boolean = true;
  showWeeklyChart: boolean = false;
  availableYears: number[] = []; // adjust dynamically if needed
  dailyStats: DailyUserSourceStats[] = [];
  showDailyChart: boolean = false;
  currentView: 'weekly' | 'daily' = 'weekly';

  selectedDauYear = new Date().getFullYear();
  selectedDauMonth = 0; //0 for all
  showMonthlyDauChart: boolean = true;
  showDailyDauChart: boolean = false;

  months = [
    { name: 'January', value: 1 },
    { name: 'February', value: 2 },
    { name: 'March', value: 3 },
    { name: 'April', value: 4 },
    { name: 'May', value: 5 },
    { name: 'June', value: 6 },
    { name: 'July', value: 7 },
    { name: 'August', value: 8 },
    { name: 'September', value: 9 },
    { name: 'October', value: 10 },
    { name: 'November', value: 11 },
    { name: 'December', value: 12 }
  ];



  constructor(private http: HttpClient,
    private paginationService: PaginationService,
    private modalService: NgbModal,
    private categoryService: CategoryService,
    private dashboardService: DashboardService,
    private alertService: AlertService,
    private userService: UserService,
    private router: Router,
    private reviewsService: ReviewService,
    private businessService: BusinessService,
    private paymentService: PaymentService,
    private subscriptionService: SubscriptionService) {
    this.setAvailableYears();


    /**
     * APEX CHART Method
     */
    this.revenueAnalysisInit();
  }

  ngOnInit(): void {
    this.fetchBusinessList();
    this.fetchDashboardCount();
    this.loadUsers();
    this.loadCategories();
    // this.fetchMonthlyRevenue();
    this.fetchCategoryRevenue();
    this.loadReviews();
    this.setActiveTab('userGrowth');

    this.fetchRevenueCounts();
    this.loadBusinessCounts();
    this.loadBusinessStatus();
    this.loadPlanCounts();
    this.loadCategoryRevenueStats('quarterly');
    this.fetchReviewCounts();
    this.loadBusinesses();
    // this.sortBusinesses(this.selectedSort);
    this.fetchBusinessOnboardingStats();
    this.loadCategorySubsBusinessStats();
    this.loadInactiveCounts();
    this.loadConversionStats();
    this.loadRevenueSummary();
    this.loadActiveUserStats();
    // this.showBusinessMap();

    this.searchTextChange
      .pipe(
        debounceTime(300),
        distinctUntilChanged()
      )
      .subscribe((keyword: string) => {
        this.searchBarOnKeyword(keyword);
      });

    this.loadBusinessMap();
    // this.loadUserMap();
    this.loadMonthlyStats();
    this.loadGenderData();
    this.loadAgeGroupData();
    // this.loadMonthlyDau();
  }

  pagination: PaginationParams = {
    pageNumber: 0,
    pageSize: 6,
    searchText: '',
    category: '',
    subCategory: '',
    sortType: ''
  };
  fetchBusinessList(): void {
    // const pagination: PaginationParams = {
    //   pageNumber: 0, // Backend expects 0-indexed
    //   pageSize: 5,
    //   searchText: '',
    //   category: '',
    //   subCategory: '',
    //   sortType:''
    // };
    this.loading = true;
    const url = `${BASE_URL}/business`;
    console.log("pagination before Api call", this.pagination);
    this.paginationService.getPaginatedData<ResponseObject>(url, this.pagination)
      .subscribe({
        next: (response) => {
          console.log("pagination printed after api call", this.pagination);
          if (response.status) {
            this.businessListing = response.data;
            // this.totalItems = this.businessListing.total;
            // this.pageNumber = this.businessListing.pageNumber + 1; // Adjust for 1-indexed
            // this.pageSize = this.businessListing.pageSize;
            this.loading = false;
            // if (this.businessListing.total == 0 || this.totalItems <= this.pageSize) {
            //   this.showPagination = false;
            // }
            // else {
            //   this.showPagination = true;
            // }
          }
          else {
            this.loading = false;
          }
          // this.businessListing = data;

        },
        error: (err) => {
          console.error(err);
          this.error = 'Failed to load business data.';
          this.loading = false;
        }
      });
  }

  fetchDashboardCount() {
    this.dashboardService.getDashboardCounts()
      .subscribe(
        (res) => {
          if (res.status) {
            this.dashboardCount = res.data;
            // console.log("dashboard count",this.dashboardCount);
          } else {
            this.alertService.showAlert('error', 'Failed to get data')
          }
        },
        (error) => {
          // this.dashboardCount;
          this.alertService.showAlert('error', 'Something went wrong while getting data');
        }
        // )
      );
  }


  loadUsers() {
    this.loading = true;
    // const pageIndex=this.pageNumber-1;
    this.userService.getAllUsers(0, 6, [], '', [], null, null, [], [], null, null, [], []).subscribe(
      (res) => {
        if (res.status) {
          this.loading = false;
          this.userListing = res.data;
          this.users = this.userListing.usersList;
          // this.totalItems=this.userListing.totalItem;
          // this.activeUsers=this.userListing.activeUsers;
          // this.inactiveUsers=this.userListing.inactiveUsers;
          // this.currentItems=res.totalItems;
        } else {
          this.loading = false;
          this.users = [];
          // this.totalItems=0;
          // this.activeUsers=0;
          // this.inactiveUsers=0;
        }
      }
    )
  }

  // loadCategories(){
  //   this.loading=true;
  //   // const pageIndex=this.pageNumber-1;
  //   this.categoryService.getAllPaginatedCategoriesWithSubCategories(0,7).subscribe(
  //     (res)=>{
  //       if(res.status){
  //         this.loading=false;
  //         this.categories=res.data;
  //         // this.totalItems=res.totalItems;

  //       }
  //       else{
  //         this.loading=false;
  //         this.categories=[];
  //       }
  //     },
  //     (error)=>{
  //       this.loading=false;
  //     }
  //   );
  // }

  routeToBusinesses() {
    this.router.navigate([Routes.BUSINESS_LISTING]);
  }

  routeToUsers() {
    this.router.navigate([Routes.ALL_USERS_LISTING]);
  }

  routeToCategories() {
    this.router.navigate([Routes.ADD_CATEGORY]);
  }

  routeToReviews() {
    this.router.navigate([Routes.ALL_REVIEWS]);
  }
  openUserModal(user: UserObject) {
    this.selectedUser = user;
  }

  // getReviews(userUuid:string){
  //   this.userUuid=userUuid;

  //   // const pageIndex=this.pageNumber-1;
  //   // this.reviewsService.searchByUser(pageIndex,this.pageSize,userUuid,this.ratings,this.searchText).subscribe(
  //     this.reviewsService.searchByUser(userUuid,[],'').subscribe(
  //     (res)=>{
  //       if(res.status){
  //         this.userReviews=res.data;

  //       }else{
  //         this.alertService.showAlert('error', 'Failed to fetch reviews');
  //       }
  //     },
  //     (error)=>{
  //       this.alertService.showAlert('error', 'Something went wrong');
  //     }
  //   )
  // }

  showUserProfile() {
    // this.showBusiness=false;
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

  searchBar(event: any, showBusiness: boolean) {
    const keyword = event.target.value;
    // this.showBusiness=showBusiness;
    this.searchTextChange.next(keyword);
  }

  searchBarOnKeyword(event: any) {

    this.searchText = event.trim();

    //   if(!this.showBusiness){
    //   if(this.searchText.length===0){
    //     this.loadUsers();
    //   }else{
    //     const pageIndex=this.pageNumber-1;
    //     this.userService.getAllUsers(pageIndex,this.pageSize,this.statusIds,this.searchText,this.selectedGenders,this.minAge,this.maxAge,this.selectedStates,this.selectedCities)
    //     .subscribe(
    //       (res)=>{
    //         if(res.status){
    //           this.userListing=res.data;
    //           this.users=this.userListing.usersList;
    //           this.currentItems=res.totalItems;
    //         }else{
    //           this.users=[];
    //           this.currentItems=0;
    //         }
    //       },
    //       (err)=>{
    //         this.alertService.showAlert('error','User search failed!')
    //         this.users=[]
    //         this.currentItems=0;
    //       }
    //     )
    //   }
    //  }else{
    if (this.searchText.length === 0) {
      this.getReviewsForUserProfile(this.userUuid);
    } else {
      // const pageIndex=this.pageNumber-1;
      // this.reviewsService.searchByUser(pageIndex,this.pageSize,this.userUuid,this.ratings,this.searchText)
      this.reviewsService.searchByUser(this.userUuid, [], this.searchText)
        .subscribe(
          (res) => {
            if (res.status) {
              this.userReviews = res.data;
            }
          }
        )
    }
    //  }
  }

  closeSearch(): void {
    this.searchText = '';
    this.loadUsers();
    // if(this.showBusiness){
    this.getReviewsForUserProfile(this.userUuid);
    // }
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


    // Do not show pagination if no users are currently displayed
    if (this.reviews.length === 0) {
      return false;
    }

    // Show pagination only if current page has fewer users than total available
    // return this.currentItems >= this.pageSize;
    if (this.reviews.length < this.pageSize && this.userModalPageNumber == 1) {
      return false;
    }
    return this.reviews.length <= this.totalReviews;
  }

  getReviewsForUserProfile(
    userUuid: string
  ) {
    this.loading = true;

    this.reviewsService.reviewsForUserProfile(userUuid, this.userModalPageNumber, this.pageSize)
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

  //   fetchMonthlyRevenue(): void {
  //     this.paymentService.getMonthlyRevenue().subscribe((res) => {
  //       const data: MonthlyRevenue[] = res.data;
  //       const months = [
  //         "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  //         "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
  //       ];

  //   // const campaignMap = new Map<string, number>();
  //   // const subscriptionMap = new Map<string, number>();
  //   const revenueMap=new Map<string, number>();

  //   data.forEach(item => {
  //     // campaignMap.set(item.month, item.campaignAmount);
  //     // subscriptionMap.set(item.month, item.subscriptionAmount);
  //     revenueMap.set(item.month,item.totalAmount);
  //   });

  //   // Final chart data arrays with 0s for missing months
  //   // const campaignData = months.map(month => campaignMap.get(month) || 0);
  //   // const subscriptionData = months.map(month => subscriptionMap.get(month) || 0);
  //   const revenueMapData=months.map(month=>revenueMap.get(month)||0);
  //   this.monthlyRevenueChart = {
  //     data: {
  //       labels: months,
  //       datasets: [
  //         {
  //           data: revenueMapData,
  //           label: 'Campaign Revenue',
  //           borderColor: '#3e95cd',
  //           backgroundColor: 'rgba(62,149,205,0.2)',
  //           borderWidth: 1
  //         },
  //         {
  //           data: [0, 0, 0, 0, 0, 0, 60000],
  //           label: 'Subscription Revenue',
  //           backgroundColor: 'rgba(255,99,132,0.6)',
  //           borderColor: '#ff6384',
  //           borderWidth: 1
  //         }
  //       ]
  //     },
  //     type: 'bar',
  //     options: {
  //       responsive: true,
  //       plugins: {
  //         datalabels: {
  //   display: false
  // },
  //         legend: {
  //           display: true
  //         }
  //       },
  //       scales: {
  //         y: {
  //           beginAtZero: true
  //         },
  //         x: {}
  //       }
  //     },
  //     plugins: []
  //   };
  //     });
  //   }

  fetchCategoryRevenue(): void {
    this.paymentService.getCategoryRevenue().subscribe((res) => {
      const data: CategoryRevenue[] = res.data;

      // this.categoryRevenueChart = {
      //   data: [
      //     {
      //       data: data.map(item => item.totalAmount),
      //       label: 'Category Revenue'
      //     }
      //   ],
      //   labels: data.map(item => item.categoryName),
      //   options: {
      //     responsive: true,
      //     legend: { display: true },
      //     // indexAxis: 'y', // This will still throw error in v2.x — REMOVE THIS LINE
      //     scales: {
      //       xAxes: [{ ticks: { beginAtZero: true } }],
      //       yAxes: [{ 
      //         // barThickness: 20, // Optional: makes bars thinner
      //         ticks: { autoSkip: false }
      //       }]
      //     }
      //   },
      //   type: 'horizontalBar', // ← Key change: use horizontalBar type
      //   legend: true
      // };
      this.categoryRevenueChart = {
        data: {
          labels: data.map(item => item.categoryName),
          datasets: [
            {
              data: data.map(item => item.totalAmount),
              label: 'Category Revenue',
              backgroundColor: 'rgba(75, 192, 192, 0.5)',
              borderColor: 'rgba(75, 192, 192, 1)',
              borderWidth: 1
            }
          ]
        },
        type: 'bar', // use 'bar' and set indexAxis: 'y' instead of 'horizontalBar'
        options: {
          responsive: true,
          indexAxis: 'y', // for horizontal bars
          plugins: {
            datalabels: {
              display: false
            },
            legend: {
              display: true
            }
          },
          scales: {
            x: {
              beginAtZero: true
            },
            y: {
              ticks: {
                autoSkip: false
              }
            }
          }
        },
        plugins: [] // optional
      };

    });
  }

  totalAvailableBusinessCount: number = 0;
  totalActiveBusinessCount: number = 0;

  loadBusinessMap(): void {
    // this.http.get<any>('http://localhost:8080/api/v1/dashboard/state-wise-businesses').subscribe((response) => {
    this.http.get<any>(`${BASE_URL}/dashboard/state-wise-businesses`).subscribe((response) => {
      const transformedData = this.transformData(response.data, 'count');
      const totalBusinessCount = transformedData.reduce((sum: number, state: any) => sum + (state.value || 0), 0);

      this.totalAvailableBusinessCount = totalBusinessCount;
      console.log("total business count", this.totalAvailableBusinessCount);
      this.totalActiveBusinessCount = response.totalItems || 0;
      this.chartOptionsBusiness = this.createMap(transformedData, 'Business Count');
    });
  }

  totalUserCount: number = 0;
  loadUserMap(): void {
    // this.http.get<any>('http://localhost:8080/api/v1/dashboard/state-wise-users').subscribe((response) => {
    this.http.get<any>(`${BASE_URL}/dashboard/state-wise-users`).subscribe((response) => {
      const transformedData = this.transformData(response.data, 'count');
      const totalUserCount = transformedData.reduce((sum: number, state: any) => {
        return sum + (state.count || state.value || 0);
      }, 0);
      this.totalUserCount = totalUserCount;
      this.chartOptionsUser = this.createMap(transformedData, 'User Count');
    });
  }


  // transformData(data: any[], valueKey: 'count' = 'count'): { 'hc-key': string; value: number; name: string }[] {
  //   const stateMapping: { [key: string]: string } = {
  //     "Andaman and Nicobar Islands": "in-an",
  //     "Andhra Pradesh": "in-ap",
  //     "Arunachal Pradesh": "in-ar",
  //     Assam: "in-as",
  //     Bihar: "in-br",
  //     Chandigarh: "in-ch",
  //     Chhattisgarh: "in-ct",
  //     "Dadra and Nagar Haveli and Daman and Diu": "in-dn",
  //     Delhi: "in-dl",
  //     Goa: "in-ga",
  //     Gujarat: "in-2984",
  //     Haryana: "in-hr",
  //     "Himachal Pradesh": "in-hp",
  //     "Jammu and Kashmir": "in-jk",
  //     Jharkhand: "in-jh",
  //     Karnataka: "in-ka",
  //     Kerala: "in-kl",
  //     Ladakh: "in-la",
  //     Lakshadweep: "in-ld",
  //     "Madhya Pradesh": "in-mp",
  //     Maharashtra: "in-mh",
  //     Manipur: "in-mn",
  //     Meghalaya: "in-ml",
  //     Mizoram: "in-mz",
  //     Nagaland: "in-nl",
  //     Odisha: "in-or",
  //     Puducherry: "in-py",
  //     Punjab: "in-pb",
  //     Rajasthan: "in-rj",
  //     Sikkim: "in-sk",
  //     "Tamil Nadu": "in-tn",
  //     Telangana: "in-tg",
  //     Tripura: "in-tr",
  //     "Uttar Pradesh": "in-up",
  //     Uttarakhand: "in-ut",
  //     "West Bengal": "in-wb",
  //   };


  //   const result: { [key: string]: { value: number; name: string; cities?: any[] } } = {};

  //   data.forEach((item) => {
  //     const stateKey = stateMapping[item.state];
  //     if (stateKey) {
  //       result[stateKey] = {
  //         value: item[valueKey],
  //         name: item.state,
  //         cities: item.cities ?? [],
  //       };
  //     }
  //   });
  //   console.log(mapDataIN.features.map(f => f.properties['hc-key'] + " → " + f.properties.name));


  //   return Object.entries(result).map(([key, val]) => ({
  //     'hc-key': key,
  //     value: val.value,
  //     name: val.name,
  //     cities: val.cities,
  //   }));


  // }

  transformData(
    data: any[],
    valueKey: 'count' = 'count'
  ): { 'hc-key': string; value: number; name: string; cities?: any[] }[] {
    const stateMapping: { [key: string]: string } = {
      "Andaman and Nicobar Islands": "andaman and nicobar",
      "Andhra Pradesh": "andhra pradesh",
      "Arunachal Pradesh": "arunanchal pradesh",
      Assam: "assam",
      Bihar: "bihar",
      Chandigarh: "chandigarh",
      Chhattisgarh: "chhattisgarh",
      "Dadra and Nagar Haveli and Daman and Diu": "dadara and nagar havelli", // your map splits it
      Delhi: "nct of delhi",   // important: backend says "Delhi", map uses "nct of delhi"
      Goa: "goa",
      Gujarat: "gujarat",
      Haryana: "haryana",
      "Himachal Pradesh": "himachal pradesh",
      "Jammu and Kashmir": "jammu and kashmir",
      Jharkhand: "jharkhand",
      Karnataka: "karnataka",
      Kerala: "kerala",
      Lakshadweep: "lakshadweep",
      "Madhya Pradesh": "madhya pradesh",
      Maharashtra: "maharashtra",
      Manipur: "manipur",
      Meghalaya: "meghalaya",
      Mizoram: "mizoram",
      Nagaland: "nagaland",
      Odisha: "odisha",
      Puducherry: "puducherry",
      Punjab: "punjab",
      Rajasthan: "rajasthan",
      Sikkim: "sikkim",
      "Tamil Nadu": "tamil nadu",
      Telangana: "telangana",
      Tripura: "tripura",
      "Uttar Pradesh": "uttar pradesh",
      Uttarakhand: "uttarakhand",
      "West Bengal": "west bengal",
    };

    const result: {
      [key: string]: { value: number; name: string; cities?: any[] };
    } = {};

    data.forEach((item) => {
      const stateKey = stateMapping[item.state];
      if (stateKey) {
        result[stateKey] = {
          value: item[valueKey],
          name: item.state,
          cities: item.cities ?? [],
        };
      } else {
        console.warn("No mapping found for state:", item.state);
      }
    });

    return Object.entries(result).map(([key, val]) => ({
      'hc-key': key,
      value: val.value,
      name: val.name,
      cities: val.cities,
    }));
  }


  createMap(data: any[], title: string): any {
    return {
      chart: {
        map: mapDataIN,
      },
      title: {
        text: '',
      },
      mapNavigation: {
        enabled: true,
        buttonOptions: {
          verticalAlign: 'bottom',
        },
      },
      colorAxis: {
        min: 0,
        stops: [
          [0, '#3E5F44'],
          [0.5, '#93DA97'],
          [1, '#E8FFD7'],
        ],
      },
      // tooltip: {
      //   formatter: function (this: Highcharts.TooltipFormatterContextObject): string {
      //     const name = this.point.name;
      //     const value = this.point.value;
      //     return `${name}: <b>${value ?? 'N/A'}</b>`;
      //   }
      // },
      tooltip: {
        formatter: function (this: Highcharts.TooltipFormatterContextObject): string {
          const point = this.point as Highcharts.Point & {
            name: string;
            value: number;
            cities?: { city: string; count: number }[];
          };

          const stateName = point.name;
          const total = point.value;
          const cities = point.cities;

          let tooltip = `<b>${stateName}</b>: ${total}<br/>`;

          if (cities && cities.length > 0) {
            tooltip += 'Cities:<br/>';
            cities.forEach((city) => {
              tooltip += `&bull; ${city.city}: ${city.count}<br/>`;
            });
          }

          return tooltip;
        }
      },
      series: [
        {
          type: 'map',
          mapData: mapDataIN,
          joinBy: 'hc-key',
          data: data,
          name: title,
          states: {
            hover: {
              color: '#BADA55',
            },
          },
          dataLabels: {
            enabled: true,
            formatter: function (this: Highcharts.PointLabelObject): string {
              return this.point.value?.toString() || '';
            },
          },
        },
      ],
    };
  }

  showBusinessMap() {
    this.activeMap = 'business';
    if (!this.chartOptionsBusiness) {
      this.loadBusinessMap();
    }
  }

  showUserMap() {
    this.activeMap = 'user';
    if (!this.chartOptionsUser) {
      this.loadUserMap(); // Load only when user clicks
    }
  }

  //load reviews
  loadReviews() {
    this.loadingReviews = true;
    this.reviewsService.getAllReviews(this.reviewsPageNumber, this.reviewsPageSize, [], this.statusIds, "", this.sortBy, [], [], null, null)
      .subscribe(
        (res) => {
          this.loadingReviews = false;
          if (res.status) {
            this.reviewsList = res.data;
          } else {
            this.reviews = [];
          }
        },
        (error) => {
          this.loadingReviews = false;
          console.error("Failed to fetch errors: ", error);
        }
      );
  }

  monthlyChartLabels: string[] = [];
  monthlyChartData: ChartConfiguration<'bar'>['data'] = {
    labels: this.monthlyChartLabels,
    datasets: [
      { data: [], label: 'Web Users' },
      { data: [], label: 'Android Users' },
      { data: [], label: 'iOS Users' }
    ]
  };
  monthlyChartOptions: ChartConfiguration<'bar'>['options'] = {
    responsive: true,
    plugins: {
      datalabels: {
        display: false
      },
      legend: { position: 'top' },
      // title: { display: true, text: 'Monthly User Registrations by Source' }
    }
  };

  loadMonthlyStats() {
    this.userService.getMonthlyStats(this.selectedYear).subscribe((res) => {
      this.monthlyStats = res.data;

      this.monthlyChartLabels = res.data.map((d: MonthlyUserSourceStats) => {
        const [year, month] = d.monthYear.split('-');
        return new Date(+year, +month - 1).toLocaleString('default', { month: 'short' });
      });

      const webCounts = res.data.map((d: MonthlyUserSourceStats) => d.webCount);
      // const appCounts = res.data.map((d: MonthlyUserSourceStats) => d.appCount);
      const androidCounts = res.data.map((d: MonthlyUserSourceStats) => d.androidCount);
      const iosCounts = res.data.map((d: MonthlyUserSourceStats) => d.iosCount);


      this.monthlyChartData = {
        labels: this.monthlyChartLabels,
        datasets: [
          { data: webCounts, label: 'Web Users' },
          // { data: appCounts, label: 'App Users' }
          { data: androidCounts, label: 'Android Users' },
          { data: iosCounts, label: 'iOS Users' }
        ]
      };
    });
  }

  weeklyChartLabels: string[] = [];
  weeklyChartData: ChartConfiguration<'bar'>['data'] = {
    labels: this.weeklyChartLabels,
    datasets: [
      { data: [], label: 'Web Users' },
      // { data: [], label: 'App Users' }
      { data: [], label: 'Android Users' },
      { data: [], label: 'iOS Users' }
    ]
  };
  weeklyChartOptions: ChartConfiguration<'bar'>['options'] = {
    responsive: true,
    plugins: {
      datalabels: {
        display: false
      },
      legend: { position: 'top' },
      // title: { display: true, text: 'Weekly User Registrations by Source' }
    }
  };

  loadWeeklyStats() {
    console.log("selected year and month", this.selectedYear, this.selectedMonth)
    this.userService.getWeeklyStats(this.selectedYear, this.selectedMonth).subscribe((res) => {
      this.weeklyStats = res.data;
      this.weeklyChartLabels = res.data.map((_: WeeklyUserSourceStats, idx: number) => `Week ${idx + 1}`);
      const webCounts = res.data.map((d: WeeklyUserSourceStats) => d.webCount);
      // const appCounts = res.data.map((d: WeeklyUserSourceStats) => d.appCount);
      const androidCounts = res.data.map((d: WeeklyUserSourceStats) => d.androidCount);
      const iosCounts = res.data.map((d: WeeklyUserSourceStats) => d.iosCount);


      this.weeklyChartData = {
        labels: this.weeklyChartLabels,
        datasets: [
          { data: webCounts, label: 'Web Users' },
          // { data: appCounts, label: 'App Users' }
          { data: androidCounts, label: 'Android Users' },
          { data: iosCounts, label: 'iOS Users' }
        ]
      };
    });
  }

  onYearChange(year: number) {
    this.selectedYear = +year;
    this.handleChartDisplay();
  }

  onMonthChange(month: number) {
    this.selectedMonth = +month;
    this.handleChartDisplay();
  }

  dailyChartLabels: string[] = [];
  dailyChartData: ChartConfiguration<'bar'>['data'] = {
    labels: this.dailyChartLabels,
    datasets: [
      { data: [], label: 'Web Users' },
      // { data: [], label: 'App Users' }
      { data: [], label: 'Android Users' },
      { data: [], label: 'iOS Users' }
    ]
  };
  dailyChartOptions: ChartConfiguration<'bar'>['options'] = {
    responsive: true,
    plugins: {
      datalabels: {
        display: false
      },
      legend: { position: 'top' },
      // title: { display: true, text: 'Daily User Registrations by Source' }
    }
  };

  loadDailyStats() {
    this.userService.getDailyStats(this.selectedYear, this.selectedMonth).subscribe((res) => {
      this.dailyStats = res.data;

      this.dailyChartLabels = res.data.map((d: DailyUserSourceStats) => d.day.toString()); // days as string like "1", "2", ...
      const webCounts = res.data.map((d: DailyUserSourceStats) => d.webCount);
      // const appCounts = res.data.map((d: DailyUserSourceStats) => d.appCount);
      const androidCounts = res.data.map((d: DailyUserSourceStats) => d.androidCount);
      const iosCounts = res.data.map((d: DailyUserSourceStats) => d.iosCount);


      this.dailyChartData = {
        labels: this.dailyChartLabels,
        datasets: [
          { data: webCounts, label: 'Web Users' },
          // { data: appCounts, label: 'App Users' }
          { data: androidCounts, label: 'Android Users' },
          { data: iosCounts, label: 'iOS Users' }
        ]
      };
    });
  }

  handleChartDisplay() {
    if (this.selectedMonth === 0) {
      this.showMonthlyChart = true;
      this.showWeeklyChart = false;
      this.showDailyChart = false;
      this.loadMonthlyStats();
    } else {
      this.showMonthlyChart = false;

      if (this.currentView === 'weekly') {
        this.showWeeklyChart = true;
        this.showDailyChart = false;
        this.loadWeeklyStats();
      } else {
        this.showWeeklyChart = false;
        this.showDailyChart = true;
        this.loadDailyStats();
      }
    }
  }

  switchView(view: 'weekly' | 'daily') {
    this.currentView = view;
    this.handleChartDisplay();
  }

  setAvailableYears(): void {
    const startYear = 2025;
    const currentYear = new Date().getFullYear();

    // Only add years if currentYear is greater than or equal to startYear
    for (let year = startYear; year <= currentYear; year++) {
      this.availableYears.push(year);
    }
    this.availableYears.reverse();
  }

  pieChartData: ChartData<'doughnut', number[], string | string[]> = {
    labels: [],
    datasets: [
      {
        data: [],
        backgroundColor: ['#36A2EB', '#FF6384', '#FFCE56', '#8BC34A'] // Optional: customize colors
      }
    ]
  };

  pieChartOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    plugins: {
      datalabels: {
        formatter: (value: number, context: any) => {
          const total = context.chart.data.datasets[0].data.reduce((a: number, b: number) => a + b, 0);
          const percentage = ((value / total) * 100).toFixed(1);
          return percentage + '%';
        },
        color: '#fff',
        font: {
          weight: 'bold'
        }
      },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            const label = context.label || '';
            const value = context.parsed;
            const total = context.chart.data.datasets[0].data.reduce((a: number, b: number) => a + b, 0);
            const percentage = ((value / total) * 100).toFixed(1);
            return `${label}: ${value} (${percentage}%)`;
          }
        }
      }
    }
  };

  pieChartPlugins = [ChartDataLabels];

  totalGenderCount!: number;
  loadGenderData() {
    this.userService.getGenderWiseCounts().subscribe((res) => {
      if (res.status) {
        const data = res.data;
        this.totalGenderCount = res.totalItems;
        this.pieChartData = {
          labels: data.map((item: any) => item.gender),
          datasets: [
            {
              data: data.map((item: any) => item.count)
            }
          ]
        };
      } else {
        this.alertService.showAlert('error', 'Failed to get the gender count');
      }
    })
  }

  ageGroupLabels: string[] = [];
  ageGroupData: number[] = [];


  pieChartType: ChartType = 'doughnut';
  // pieChartPlugins = [DataLabelsPlugin];

  pieChartOption: ChartOptions = {
    responsive: true,
    plugins: {
      datalabels: {
        formatter: (value: number, ctx: any) => {
          const total = ctx.chart.data.datasets[0].data.reduce((a: number, b: number) => a + b, 0);
          const percentage = ((value / total) * 100).toFixed(1);
          return percentage + '%';
        },
        color: '#fff',
      },
      legend: {
        position: 'top',
      },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            const label = context.label || '';
            const value = context.raw;
            const total = context.chart.data.datasets[0].data.reduce((a: number, b: number) => a + b, 0);
            const percentage = ((value / total) * 100).toFixed(1);
            return `${label}: ${value} (${percentage}%)`;
          },
        },
      },
    },
  };

  pieChartDataset = [{
    data: [] as number[],
    // backgroundColor: [], // Optional: define colors here
  }];

  totalAgeGroupCount!: number;

  loadAgeGroupData() {
    this.userService.getAgeWiseCounts().subscribe((res: any) => {
      const responseData = res.data;
      this.totalAgeGroupCount = res.totalItems;

      // Define desired age group order
      const ageOrder = ["18-30", "31-40", "41-50", "51+", "Not Specified"];

      // Map null -> "Not Specified" first
      const mappedData = responseData.map((item: any) => ({
        ageGroup: item.ageGroup ?? "Not Specified",
        count: item.count,
      }));

      // Sort according to the desired order
      mappedData.sort((a: any, b: any) => {
        const indexA = ageOrder.indexOf(a.ageGroup);
        const indexB = ageOrder.indexOf(b.ageGroup);
        return indexA - indexB;
      });

      // Assign sorted values
      this.ageGroupLabels = mappedData.map((item: any) => item.ageGroup);
      this.ageGroupData = mappedData.map((item: any) => item.count);

      this.pieChartDataset[0].data = this.ageGroupData;
    });
  }



  // monthlyDauChartData: ChartData<'line'> = {
  //   labels: [], // will hold month names (e.g. ['Jan', 'Feb', ...])
  //   datasets: [
  //     {
  //       label: 'Web Users',
  //       data: [], // web counts per month
  //       borderColor: 'blue',
  //       fill: false,
  //       tension: 0.3
  //     },
  //     {
  //       label: 'App Users',
  //       data: [], // app counts per month
  //       borderColor: 'green',
  //       fill: false,
  //       tension: 0.3
  //     }
  //   ]
  // };

  // monthlyDauChartOptions: ChartOptions<'line'> = {
  //   responsive: true,
  //   plugins: {
  //     datalabels:{
  //       display: false
  //     },
  //     legend: {
  //       display: true,
  //       position: 'top',
  //     },
  //     tooltip: {
  //       enabled: true
  //     }
  //   },
  //   scales: {
  //     x: {
  //       title: {
  //         display: true,
  //         text: 'Month'
  //       }
  //     },
  //     y: {
  //       beginAtZero: true,
  //       title: {
  //         display: true,
  //         text: 'User Count'
  //       }
  //     }
  //   }
  // };

  // loadMonthlyDau(): void {
  //   this.dashboardService.getMonthlyDau(this.selectedDauYear).subscribe((res) => {
  //     const rawData: MonthlyDauCounts[] = res.data;
  // const webData: number[] = new Array(12).fill(0);
  // const appData: number[] = new Array(12).fill(0);

  // rawData.forEach(item => {
  //   const index = item.month - 1; // month 1 => index 0
  //   webData[index] = item.webCount;
  //   appData[index] = item.appCount;
  // });

  // // this.monthlyDauChartData.datasets[0].data = webData;
  // // this.monthlyDauChartData.datasets[1].data = appData;
  // this.monthlyDauChartData = {
  //   labels: this.months.map(m => m.name),
  //   datasets: [
  //     {
  //       data: webData,
  //       label: 'Web Users',
  //       fill: false,
  //       tension: 0.3
  //     },
  //     {
  //       data: appData,
  //       label: 'App Users',
  //       fill: false,
  //       tension: 0.3
  //     }
  //   ]
  // };
  //     const webData: number[] = new Array(12).fill(0);
  //     const androidData: number[] = new Array(12).fill(0);
  //     const iosData: number[] = new Array(12).fill(0);

  //     rawData.forEach(item => {
  //     const index = item.month - 1;
  //     webData[index] = item.webCount;
  //     androidData[index] = item.androidCount;
  //     iosData[index] = item.iosCount;
  //     });

  //     this.monthlyDauChartData = {
  //       labels: this.months.map(m => m.name),
  //       datasets: [
  //       {
  //         data: webData,
  //         label: 'Web Users',
  //         // borderColor: 'blue',
  //         fill: false,
  //         tension: 0.3
  //       },
  //       {
  //         data: androidData,
  //         label: 'Android Users',
  //         // borderColor: 'green',
  //         fill: false,
  //         tension: 0.3
  //       },
  //       {
  //         data: iosData,
  //         label: 'iOS Users',
  //         // borderColor: 'red',
  //         fill: false,
  //         tension: 0.3
  //       }
  //      ]
  //     };
  //   });
  // }

  // onDauYearChange(year: number) {
  //   this.selectedDauYear = +year;
  //   this.handleDauChartDisplay();
  // }

  // onDauMonthChange(month: number) {
  //   this.selectedDauMonth = +month;
  //   this.handleDauChartDisplay();
  // }

  // handleDauChartDisplay(){
  //   if(this.selectedDauMonth==0){
  //     this.showMonthlyDauChart=true;
  //     this.showDailyDauChart=false;
  //     this.loadMonthlyDau();
  //   }else{
  //     this.showMonthlyDauChart=false;
  //     this.showDailyDauChart=true;
  //     this.fetchDailyDau();
  //   }
  // }

  // dailyDauChartData: ChartConfiguration<'line'>['data'] = {
  //   labels: [],
  //   datasets: []
  // };

  //   dailyDauChartLabels: string[] = [];

  //   dailyDauChartOptions: ChartConfiguration<'line'>['options'] = {
  //   responsive: true,
  //   plugins: {
  //     datalabels: {
  //       display: false
  //     },
  //     legend: {
  //       display: true,
  //       position: 'top'
  //     }
  //   },
  //   scales: {
  //     x: {
  //       title: {
  //         display: true,
  //         text: 'Day of Month'
  //       }
  //     },
  //     y: {
  //       beginAtZero: true,
  //       title: {
  //         display: true,
  //         text: 'User Count'
  //       }
  //     }
  //   }
  // };

  // //   fetchDailyDau(): void {
  // //   this.dashboardService.getDailyDauCounts(this.selectedDauYear, this.selectedDauMonth)
  // //     .subscribe(res => {
  // //       const data = res.data;

  // //       const daysInMonth = new Date(this.selectedDauYear, this.selectedDauMonth, 0).getDate();
  // //       // const webCounts = new Array(daysInMonth).fill(0);
  // //       // const appCounts = new Array(daysInMonth).fill(0);
  // //       // const labels = Array.from({ length: daysInMonth }, (_, i) => (i + 1).toString());

  // //       // for (const item of data) {
  // //       //   const dayIndex = item.day - 1;
  // //       //   webCounts[dayIndex] = item.webCount || 0;
  // //       //   appCounts[dayIndex] = item.appCount || 0;
  // //       // }

  // //       // this.dailyDauChartData = {
  // //       //   labels: labels,
  // //       //   datasets: [
  // //       //     {
  // //       //       data: webCounts,
  // //       //       label: 'Web Users',
  // //       //       fill: false,
  // //       //       tension: 0.3
  // //       //     },
  // //       //     {
  // //       //       data: appCounts,
  // //       //       label: 'App Users',
  // //       //       fill: false,
  // //       //       tension: 0.3
  // //       //     }
  // //       //   ]
  // //       // };
  // //       const webCounts = new Array(daysInMonth).fill(0);
  // //       const androidCounts = new Array(daysInMonth).fill(0);
  // //       const iosCounts = new Array(daysInMonth).fill(0);
  // //       const labels = Array.from({ length: daysInMonth }, (_, i) => (i + 1).toString());

  // //       for (const item of data) {
  // //         const dayIndex = item.day - 1;
  // //         webCounts[dayIndex] = item.webCount || 0;
  // //         androidCounts[dayIndex] = item.androidCount || 0;
  // //         iosCounts[dayIndex] = item.iosCount || 0;
  // //       }

  // //       this.dailyDauChartData = {
  // //         labels: labels,
  // //         datasets: [
  // //           {
  // //             data: webCounts,
  // //             label: 'Web Users',
  // //             // borderColor: 'blue',
  // //             fill: false,
  // //             tension: 0.3
  // //           },
  // //           {
  // //             data: androidCounts,
  // //             label: 'Android Users',
  // //             // borderColor: 'green',
  // //             fill: false,
  // //             tension: 0.3
  // //           },
  // //           {
  // //             data: iosCounts,
  // //             label: 'iOS Users',
  // //             // borderColor: 'red',
  // //             fill: false,
  // //             tension: 0.3
  // //           }
  // //         ]
  // //       };
  // //     });
  // // }
  isLoading: boolean = false;
  reviewCounts: any[] = [];
  errorMessage: string = '';
  totalReviewCounts: number = 0;

  fetchReviewCounts(): void {
    this.isLoading = true;
    this.reviewsService.getReviewCountsPerCategory().subscribe({
      next: (response) => {
        if (response.status) {
          this.reviewCounts = response.data || [];
          this.totalReviewCounts = this.reviewCounts.reduce((sum, c) => sum + c.reviewCount, 0);
        } else {
          this.errorMessage = response.message;
        }
        this.isLoading = false;
      },
      error: (err) => {
        this.errorMessage = 'Failed to fetch review count per Category';
        this.isLoading = false;
      }
    });
  }

  // dataParamForRating: PaginationParams = {
  //   pageNumber: 0,
  //   pageSize: 6,
  //   searchText: '',
  //   category: '',
  //   subCategory: '',
  //   sortType: ''  
  // };

  // ratedBusiness: BusinessListingResponse = {
  //   totalBusiness: '',
  //   activeBusiness: '',
  //   inactiveBusiness: '',
  //   suggestedBusiness: '',
  //   businessList: [],
  //   total: 0,
  //   pageNumber: 0,
  //   pageSize: 0,
  // };
  // loadingRated:boolean=false;

  // fetchRatedBusiness(): void {

  //   this.loadingRated = true;
  //   const url = `${BASE_URL}/business`;
  //   console.log("pagination before Api call",this.dataParamForRating);
  //   this.paginationService.getPaginatedData<ResponseObject>(url, this.dataParamForRating)
  //     .subscribe({
  //       next: (response) => {
  //         console.log("pagination printed after api call",this.dataParamForRating);
  //         if (response.status) {
  //           this.ratedBusiness = response.data;
  //         } else {
  //           this.error = 'No businesses found.';
  //         }
  //         this.loadingRated = false;

  //       },
  //       error: (err) => {
  //         console.error(err);
  //         this.error = 'Failed to load business data.';
  //         this.loadingRated = false;
  //       }
  //     });
  // }


  // selectedSort: 'TOP' | 'LOW' = 'TOP';
  // sortBusinesses(order: 'TOP' | 'LOW'): void {
  //   console.log("Order selected ",order);
  //   this.selectedSort = order;
  //   this.dataParamForRating.sortType = order;
  //   this.dataParamForRating.pageNumber = 0; 
  //   this.fetchRatedBusiness();
  // }




  /***********************
   * new dashboard      *
   ********************/

  activeTab: string = 'userGrowth';
  metrics = [
    { label: 'Registered Users', value: 'registered' },
    { label: 'Active Users', value: 'active' },
  ];
  ranges = [
    { label: 'Monthly', value: 'monthly' },
    { label: 'Quarterly', value: 'quarterly' },
    { label: 'Yearly', value: 'yearly' },
    { label: 'Custom', value: 'custom' }
  ];

  selectedMetric = 'registered';
  selectedRange = 'quarterly';
  selectedDateRange: Date[] | null = null;
  analyticsChartData: any;


  setActiveTab(tab: string) {
    this.activeTab = tab;
    console.log("Active tab is ", this.activeTab);

    if (tab === 'userGrowth') {
      this.showUserMap();
      this.loadUserAnalytics();
      this.loadCategoryWiseReviewAnalytics();
      this.fetchAvgReviewStats();
      this.fetchEngagementStats();
      this.loadPreferences();
      //  this.loadGenderData();
      // this.loadAgeGroupData();
    } else if (tab === 'businessOnboarding') {
      // load onboarding data
      this.showBusinessMap();
    } else if (tab === 'revenue') {
      this.loadRevenueStats(this.selectedRevenueRange);

    }
  }



  onFilterChange(): void {
    if (this.activeTab === 'userGrowth') {
      if (this.selectedRange !== 'custom') {
        this.selectedDateRange = null; // clear previous selection
        this.loadUserAnalytics(); // call API with selected metric & range
      }
      // if custom, wait for user to pick date range
    }
  }

  analyticsChartOption: any = {
    responsive: true,
    plugins: {
      legend: { display: true },
      title: { display: true, text: 'User Analytics' }
    },
    scales: {
      x: { title: { display: true, text: 'Period' } },
      y: { title: { display: true, text: 'Users' }, beginAtZero: true }
    }
  };
  registeredTotals: number[] = [];
  activeTotals: number[] = [];
  totalRegistered: number = 0;
  totalActive: number = 0;




  loadUserAnalytics(startDate?: Date, endDate?: Date): void {
    let startStr = startDate ? startDate.toISOString().split('T')[0] : '';
    let endStr = endDate ? endDate.toISOString().split('T')[0] : '';

    this.userService.getUserAnalytics(this.selectedRange, startStr, endStr)
      .subscribe(res => {
        if (res.status && res.data) {
          const dataArr = res.data.data;
          this.totalUserCounts = res.data.totals;

          const labels = dataArr.map((d: any) => d.Week || d.Month);

          // Registered
          const registeredWeb = dataArr.map((d: any) => d.registered?.web || 0);
          const registeredAndroid = dataArr.map((d: any) => d.registered?.android || 0);
          const registeredIos = dataArr.map((d: any) => d.registered?.ios || 0);

          // Active
          const activeWeb = dataArr.map((d: any) => d.active?.web || 0);
          const activeAndroid = dataArr.map((d: any) => d.active?.android || 0);
          const activeIos = dataArr.map((d: any) => d.active?.ios || 0);

          // Totals per stack
          this.registeredTotals = dataArr.map((d: any) =>
            (d.registered?.web || 0) + (d.registered?.android || 0) + (d.registered?.ios || 0)
          );
          this.activeTotals = dataArr.map((d: any) =>
            (d.active?.web || 0) + (d.active?.android || 0) + (d.active?.ios || 0)
          );

          this.totalRegistered = this.registeredTotals.reduce((sum, val) => sum + val, 0);
          this.totalActive = this.activeTotals.reduce((sum, val) => sum + val, 0);


          // Build datasets (without totals inside)
          this.analyticsChartData = {
            labels,
            datasets: [
              // Registered stack
              { label: 'Registered Web', data: registeredWeb, backgroundColor: '#3E5F44', hoverBackgroundColor: '#3E5F44', stack: 'Registered' },
              { label: 'Registered Android', data: registeredAndroid, backgroundColor: '#5E936C', hoverBackgroundColor: '#5E936C', stack: 'Registered' },
              { label: 'Registered iOS', data: registeredIos, backgroundColor: '#93DA97', hoverBackgroundColor: '#93DA97', stack: 'Registered' },

              // Active stack
              { label: 'Active Web', data: activeWeb, backgroundColor: '#3B38A0', hoverBackgroundColor: '#3B38A0', stack: 'Active' },
              { label: 'Active Android', data: activeAndroid, backgroundColor: '#7A85C1', hoverBackgroundColor: '#7A85C1', stack: 'Active' },
              { label: 'Active iOS', data: activeIos, backgroundColor: '#B2B0E8', hoverBackgroundColor: '#B2B0E8', stack: 'Active' }
            ]
          };

          // Chart options with totals above each stack
          this.analyticsChartOption = {
            responsive: true,
            layout: {
              padding: {
                top: 30
              }
            },
            plugins: {
              legend: {
                display: true,
                position: 'bottom'
              },
              datalabels: {
                color: '#000',
                anchor: 'end',
                align: 'end',
                clamp: true,
                font: { weight: 'bold' },
                formatter: (value: any, ctx: any) => {
                  const datasetIndex = ctx.datasetIndex;
                  const dataIndex = ctx.dataIndex;

                  const dataset = ctx.chart.data.datasets[datasetIndex];
                  const datasets = ctx.chart.data.datasets;

                  const visibleStack = datasets.filter(
                    (d: any, i: number) => d.stack === dataset.stack && ctx.chart.isDatasetVisible(i)
                  );

                  const isLastVisible = visibleStack[visibleStack.length - 1] === dataset;

                  if (isLastVisible) {
                    if (dataset.stack === 'Registered') {
                      return this.registeredTotals[dataIndex] || '';
                    }
                    if (dataset.stack === 'Active') {
                      return this.activeTotals[dataIndex] || '';
                    }
                  }

                  return ''; // no labels for inner bars
                }
              }
            },
            scales: {
              y: {
                stacked: true,
                beginAtZero: true,
                title: { display: true, text: 'Users count' }
              }
            },
            datasets: {
              bar: {
                maxBarThickness: 60,   // prevent fat bars
                barPercentage: 0.5,    // adjust thickness
                categoryPercentage: 0.6
              }
            }
          };
        }
      });
  }


  onDateRangeChange(): void {
    if (this.selectedRange === 'custom' && this.selectedDateRange?.length === 2) {
      const [start, end] = this.selectedDateRange;
      this.loadUserAnalytics(start, end);
    }
  }

  /**
   * category wise review count
   */

  reviewChartData: any;
  reviewChartOptions: any;
  showSubcategories = false;
  categoriesStat: any[] = [];
  selectedCategoryId: number = 0;
  subcategoriesCount: any[] = [];
  isLoadingSubStat = false;
  SubErrorMessage = '';
  totalCategoryReviews: number = 0;



  loadCategoryWiseReviewAnalytics(): void {
    this.reviewsService.getReviewCountsPerCategory().subscribe(res => {
      if (res.status && res.data) {
        this.categoriesStat = res.data;
        this.totalCategoryReviews = res.data.reduce((sum: number, c: any) => sum + (c.reviewCount || 0), 0);
        const categories = res.data.map((c: any) => c.categoryName);
        const counts = res.data.map((c: any) => c.reviewCount);
        const colors = res.data.map((_: any, i: number) => this.getColor(i));

        this.reviewChartData = {
          labels: categories,
          datasets: [
            {
              data: counts,
              backgroundColor: colors,
              hoverBackgroundColor: colors
            }
          ]
        };

        this.reviewChartOptions = {
          responsive: true,
          plugins: {
            legend: {
              // position: 'right',
              // labels: { boxWidth: 20, padding: 15 }
              display: false
            },
            tooltip: {
              callbacks: {
                label: (ctx: any) => `${ctx.label}: ${ctx.raw} reviews`
              }
            },
            beforeDraw: (chart: any) => {
              const width = chart.width;
              const height = chart.height;
              const ctx = chart.ctx;
              ctx.restore();

              // Draw total number
              const fontSize = (height / 114).toFixed(2);
              ctx.font = `bold ${fontSize}em sans-serif`;
              ctx.textBaseline = 'middle';
              ctx.fillStyle = '#000';

              const text = this.totalCategoryReviews.toString();
              const textX = Math.round((width - ctx.measureText(text).width) / 2);
              const textY = height / 2 - 10; // slightly above center
              ctx.fillText(text, textX, textY);

              // Draw label below the number
              const labelText = 'Total Reviews';
              const labelX = Math.round((width - ctx.measureText(labelText).width) / 2);
              const labelY = height / 2 + 10; // slightly below center
              ctx.fillText(labelText, labelX, labelY);

              ctx.save();
            }
          }
        };


      }
    });
  }

  private getColor(i: number): string {
    const palette = [
      '#C8E6C9', // light red - Food & Bar
      '#A5D6A7', // light blue
      '#81C784', // light yellow
      '#66BB6A', // soft pink/coral
      '#4CAF50', // light purple
      '#43A047', // light orange
      '#388E3C', // light green

    ];
    return palette[i % palette.length];
  }

  viewSubCategories(): void {
    this.showSubcategories = true;
    if (this.categoriesStat.length > 0) {
      this.selectedCategoryId = this.categoriesStat[0].id;
      this.fetchSubcategoriesReviewCounts();
    }
  }


  fetchSubcategoriesReviewCounts() {
    this.isLoadingSubStat = true;
    this.reviewsService.getReviewCountsPerSubCategoryStats(this.selectedCategoryId).subscribe({
      next: (res) => {
        this.subcategoriesCount = res.data || [];
        this.isLoadingSubStat = false;
      },
      error: (err) => {
        this.SubErrorMessage = 'Failed to load subCategory stats';
        this.isLoadingSubStat = false;
      }
    });
  }


  backToCategories(): void {
    this.showSubcategories = false;
    this.showParameters = false;
  }



  reviewAvgChartData: any;
  reviewAvgChartOptions: any;

  reviewEngagementChartData: any;
  reviewEngagementChartOptions: any;

  isAvgLoading = false;
  isEngagementLoading = false;
  selectedAvgRange: string = 'quarterly';
  selectedAvgDateRange: any;
  selectedEngagementRange: string = 'quarterly';
  selectedEngagementDateRange: any = null;
  totalAvgReviews: number = 0;
  totalReviewCount: number = 0;
  totalLikeCount: number = 0;
  totalCommentCount: number = 0;

  // ------------------ Avg Reviews Fetch ------------------

  fetchAvgReviewStats(range: string = 'quarterly', startDate?: Date, endDate?: Date) {
    let startStr = startDate ? startDate.toISOString().split('T')[0] : '';
    let endStr = endDate ? endDate.toISOString().split('T')[0] : '';
    this.isAvgLoading = true;

    this.reviewsService.getReviewStats('reviewUserAvg', range, startStr, endStr).subscribe({
      next: (res) => {
        this.prepareLineChart(res.data); let totalReviews = res.data.reduce((sum: number, d: any) => sum + (d.totalReviews || 0), 0);
        let totalUsers = res.data.reduce((sum: number, d: any) => sum + (d.totalUsers || 0), 0);
        this.totalAvgReviews = totalUsers > 0 ? (totalReviews / totalUsers) : 0;

        this.isAvgLoading = false;
      },
      error: () => (this.isAvgLoading = false)
    });
  }

  // ------------------ Engagement Fetch ------------------
  fetchEngagementStats(range: string = 'quarterly', startDate?: Date, endDate?: Date) {
    let startStr = startDate ? startDate.toISOString().split('T')[0] : '';
    let endStr = endDate ? endDate.toISOString().split('T')[0] : '';
    this.isEngagementLoading = true;

    this.reviewsService.getReviewStats('reviewEngagement', range, startStr, endStr).subscribe({
      next: (res) => {
        this.prepareStackedBarChart(res.data);
        this.isEngagementLoading = false;
      },
      error: () => (this.isEngagementLoading = false)
    });
  }

  prepareLineChart(data: any[]) {
    const labels = data.map(d => d.week || d.month);
    const avgReviews = data.map(d => d.averageReviews);

    this.reviewAvgChartData = {
      labels,
      datasets: [
        {
          label: 'Avg Reviews per User',
          data: avgReviews,
          fill: false,
          borderColor: '#42A5F5',
          backgroundColor: '#42A5F5'
        }
      ]
    };

    this.reviewAvgChartOptions = {
      responsive: true,
      plugins: {
        legend: { display: true },
        tooltip: {
          callbacks: {
            label: (context: any) => {
              const idx = context.dataIndex;
              const d = data[idx];
              return `Avg: ${d.averageReviews} ( ${d.totalReviews}/${d.totalUsers} )`;
            }
          }
        },
        datalabels: {
          display: (ctx: any) => ctx.dataset.data[ctx.dataIndex] > 0, // only show if > 0
          align: 'top',
          anchor: 'end',
          color: '#000',
          font: {
            weight: 'bold' as const,
            size: 12
          },
          formatter: (value: any) => value // show avgReviews value
        }
      }
    };
  }

  prepareStackedBarChart(data: any[]) {
    const labels = data.map(d => d.week || d.month);

    this.reviewEngagementChartData = {
      labels,
      datasets: [
        {
          label: 'Review Count',
          data: data.map(d => d.reviewCount),
          backgroundColor: '#3E5F44'
        },
        {
          label: 'Like Count',
          data: data.map(d => d.likeCount),
          backgroundColor: '#5E936C'
        },
        {
          label: 'Comment Count',
          data: data.map(d => d.commentCount),
          backgroundColor: '#93DA97'
        }
      ]
    };
    this.totalReviewCount = data.reduce((sum, d) => sum + (d.reviewCount || 0), 0);
    this.totalLikeCount = data.reduce((sum, d) => sum + (d.likeCount || 0), 0);
    this.totalCommentCount = data.reduce((sum, d) => sum + (d.commentCount || 0), 0);

    this.reviewEngagementChartOptions = {
      responsive: true,
      plugins: {
        legend: { position: 'top' },
        tooltip: {
          callbacks: {
            label: (context: any) => {
              const label = context.dataset.label || '';
              const value = context.raw;
              return `${label}: ${value}`;
            }
          }
        },
        datalabels: {
          display: true,
          color: '#fff',
          anchor: 'center',
          align: 'center',
          formatter: (value: number) => (value === 0 ? '' : value)
        }
      },
      scales: {
        x: { stacked: false },
        y: { stacked: false }
      }
    };
  }

  onAvgFilterChange() {
    if (this.selectedAvgRange !== 'custom') {
      this.fetchAvgReviewStats(this.selectedAvgRange);
    }
  }

  ongAvDateRangeChange() {
    if (this.selectedAvgRange === 'custom' && this.selectedAvgDateRange?.length === 2) {
      const [start, end] = this.selectedAvgDateRange;
      this.fetchAvgReviewStats('custom', start, end);
    }
  }

  // Engagement
  onEngagementFilterChange() {
    if (this.selectedEngagementRange !== 'custom') {
      this.fetchEngagementStats(this.selectedEngagementRange);
    }
  }

  onEngagementDateRangeChange() {
    if (this.selectedEngagementRange === 'custom' && this.selectedEngagementDateRange?.length === 2) {
      const [start, end] = this.selectedEngagementDateRange;
      this.fetchEngagementStats('custom', start, end);
    }

  }

  isPreferenceLoading: boolean = false;
  preferences: any[] = [];
  loadPreferences(): void {
    this.isPreferenceLoading = true;
    this.userService.getPreferenceUserCounts().subscribe({
      next: (res) => {
        console.log("innside preferennces");

        if (res.status && res.data) {

          this.preferences = res.data;
          console.log("preferences", this.preferences);

        }
        this.isPreferenceLoading = false;
      },
      error: (err) => {
        console.error('Error fetching preferences:', err);
        this.isPreferenceLoading = false;
      }
    });
  }


  showParameters = false;
  parameters: any[] = [];
  subcategoriesStat: any[] = [];
  selectedSubCategoryId!: number;
  isLoadingParams = false;
  paramsErrorMessage = '';

  viewParameters(): void {
    this.showParameters = true;
    this.showSubcategories = false;

    // set default category
    if (this.categoriesStat.length > 0) {
      this.selectedCategoryId = this.categoriesStat[0].id;
      this.onCategoryChange(); // load subcategories
    }
  }

  onCategoryChange(): void {
    this.subcategoriesStat = [];
    this.parameters = [];
    this.reviewsService.getReviewCountsPerSubCategoryStats(this.selectedCategoryId).subscribe({
      next: (res) => {
        this.subcategoriesStat = res.data || [];
        if (this.subcategoriesStat.length > 0) {
          this.selectedSubCategoryId = this.subcategoriesStat[0].subCategoryId;
          this.fetchParameters();
        }
      },
      error: () => {
        this.paramsErrorMessage = 'Failed to load subcategories';
      }
    });
  }

  fetchParameters(): void {
    this.isLoadingParams = true;
    this.parameters = [];
    this.paramsErrorMessage = '';
    this.reviewsService.getAvgRatingsBySubCategory(this.selectedSubCategoryId).subscribe({
      next: (res) => {
        this.parameters = res.data || [];
        this.isLoadingParams = false;
      },
      error: () => {
        this.paramsErrorMessage = 'Failed to load parameters';
        this.isLoadingParams = false;
      }
    });
  }


  totalRevenue: number = 0;
  monthlyRevenueChart: any;
  revenueChartData!: ChartData<'bar'>;
  revenueChartOptions: ChartOptions<'bar'> = {
    responsive: true,
    plugins: {
      legend: { position: 'top' },
      tooltip: { enabled: true },
      datalabels: {
        display: (ctx: any) => {
          return ctx.dataset.data[ctx.dataIndex] !== 0; // Hide if 0
        },
        color: '#000',
        anchor: 'end',
        align: 'top',
        font: {
          weight: 'bold'
        }
      }
    },
    scales: {
      x: {
        stacked: true   // stack on X axis
      },
      y: {
        stacked: true,  // stack on Y axis
        beginAtZero: true
      }
    }
  };




  selectedRevenueRange: string = 'quarterly';
  selectedRevenueDateRange: Date[] = [];
  isRevenueLoading = false;
  onRevenueFilterChange(): void {
    if (this.selectedRevenueRange !== 'custom') {
      this.loadRevenueStats(this.selectedRevenueRange);
    }
  }

  onRevenueDateRangeChange(): void {
    if (this.selectedRevenueRange === 'custom' && this.selectedRevenueDateRange?.length === 2) {
      this.loadRevenueStats(this.selectedRevenueRange, this.selectedRevenueDateRange[0], this.selectedRevenueDateRange[1]);
    }
  }


  loadRevenueStats(range: string, startDate?: Date, endDate?: Date): void {
    this.isRevenueLoading = true;
    const startStr = startDate ? startDate.toISOString().split('T')[0] : '';
    const endStr = endDate ? endDate.toISOString().split('T')[0] : '';

    this.paymentService.getRevenueStats(range, startStr, endStr).subscribe({
      next: (res) => {
        if (res.status && res.data) {
          const labels = res.data.map((d: any) => d.week || d.month);
          const campaign = res.data.map((d: any) => d.campaignRevenue);
          const subscription = res.data.map((d: any) => d.subscriptionRevenue);
          this.totalRevenue = 0;
          for (let i = 0; i < res.data.length; i++) {
            const c = campaign[i] ?? 0;
            const s = subscription[i] ?? 0;
            this.totalRevenue += c + s;
          }


          this.revenueChartData = {
            labels: labels,
            datasets: [
              { label: 'Campaign Revenue', data: campaign, backgroundColor: '#3E5F44', hoverBackgroundColor: '#3E5F44' },
              { label: 'Subscription Revenue', data: subscription, backgroundColor: '#93DA97', hoverBackgroundColor: '#93DA97' }
            ]
          };

          this.monthlyRevenueChart = {
            type: 'bar',
            data: this.revenueChartData,
            options: this.revenueChartOptions
          };
        } else {
          this.monthlyRevenueChart = null;
          this.totalRevenue = 0;
        }
        this.isRevenueLoading = false;
      },
      error: () => {
        this.monthlyRevenueChart = null;
        this.totalRevenue = 0;
        this.isRevenueLoading = false;
      }
    });
  }

  revenueStats: any | null = null;
  revenueCountErrorMessage = '';
  isRevenueCountLoading = false;
  fetchRevenueCounts() {
    this.isRevenueCountLoading = true;
    this.paymentService.getRevenueCounts().subscribe({
      next: (res) => {
        this.isRevenueCountLoading = false;
        if (res.status) {
          this.revenueStats = res.data;
        } else {
          this.revenueCountErrorMessage = res.message;
        }
      },
      error: (err) => {
        this.isRevenueCountLoading = false;
        this.revenueCountErrorMessage = 'Failed to load revenue stats';
        console.error(err);
      }
    });
  }

  totalBusinesses: number = 0;

  loadCategories() {
    this.loading = true;
    // const pageIndex=this.pageNumber-1;
    this.categoryService.getAllPaginatedCategoriesWithSubCategories(0, 7).subscribe(
      (res) => {
        if (res.status) {
          this.loading = false;
          this.categories = res.data;
          this.updatePieChart();
          // this.totalItems=res.totalItems;

        }
        else {
          this.loading = false;
          this.categories = [];
        }
      },
      (error) => {
        this.loading = false;
      }
    );
  }

  showingSubcategories = false;
  selectedCategoryName = '';
  subcategories: any[] = [];
  businessCategoryId: number | null = null;

  onCategoryClick(category: any) {
    this.businessCategoryId = category.id;
    this.selectedCategoryName = category.name;
    this.subcategories = category.subCategories || [];
    this.showingSubcategories = true;
  }

  backToBusinessCategories() {
    this.showingSubcategories = false;
    this.subcategories = [];
    this.selectedCategoryName = '';
    this.businessCategoryId = null;
  }

  onBusinessCategoryChange(categoryId: number) {
    const category = this.categories.find(c => c.id === categoryId);
    if (category) {
      // thßis.businessCategoryId = category.id;
      this.selectedCategoryName = category.name;
      this.subcategories = category.subCategories || [];
    }
  }


  categoryBusinessStats: any[] = [];
  selectedTab: string = 'all'; // default tab

  loadCategorySubsBusinessStats() {
    this.subscriptionService.getCategoryWiseSubscribedBusinessCounts().subscribe(res => {
      if (res.status) {
        this.categoryBusinessStats = res.data;
        this.updatePieChart();
      } else {
        this.categoryBusinessStats = [];
        this.updatePieChart();
      }
    });
  }

  pieChartLabels: string[] = [];
  pieChartBusinessData: ChartData<'doughnut'> = {
    labels: [],
    datasets: [{ data: [] }]
  };
  pieChartBusinessType: ChartType = 'doughnut';
  pieChartBusinessOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        callbacks: {
          label: (tooltipItem) => {
            const dataset = tooltipItem.dataset;
            const value = dataset.data[tooltipItem.dataIndex] as number;
            const label = tooltipItem.label || '';
            return `${label}: ${value}`; // show actual count
          }
        }
      },
      datalabels: {
        formatter: (value) => value, // show raw value inside the chart
        color: '#fff',
      }
    }
  };


  updatePieChart() {
    let filteredStats: any[] = [];

    if (this.selectedTab === 'all') {
      filteredStats = this.categories.filter(c => c.count > 0);
      this.pieChartLabels = filteredStats.map(c => c.name);
      const counts = filteredStats.map(c => c.count);

      this.pieChartBusinessData = {
        labels: this.pieChartLabels,
        datasets: [{ data: counts }]
      };

      this.totalBusinesses = counts.reduce((sum, val) => sum + val, 0);
    }
    else if (this.selectedTab === 'subscribed') {
      filteredStats = this.categoryBusinessStats.filter(c => (c.freeBusinesses + c.paidBusinesses) > 0);
      this.pieChartLabels = filteredStats.map(c => c.categoryName);
      const counts = filteredStats.map(c => c.freeBusinesses + c.paidBusinesses);

      this.pieChartBusinessData = {
        labels: this.pieChartLabels,
        datasets: [{ data: counts }]
      };

      this.totalBusinesses = counts.reduce((sum, val) => sum + val, 0);
    }
    else if (this.selectedTab === 'paid') {
      filteredStats = this.categoryBusinessStats.filter(c => c.paidBusinesses > 0);
      this.pieChartLabels = filteredStats.map(c => c.categoryName);
      const counts = filteredStats.map(c => c.paidBusinesses);

      this.pieChartBusinessData = {
        labels: this.pieChartLabels,
        datasets: [{ data: counts }]
      };

      this.totalBusinesses = counts.reduce((sum, val) => sum + val, 0);
    }
  }


  onTabChange(tab: string) {
    this.selectedTab = tab;

    if (tab === 'all') {
      this.loadCategories(); // fetch categories normally
    } else {
      this.loadCategorySubsBusinessStats(); // fetch subscribed businesses
    }
  }

  businessSubsCategoryId: number | null = null;
  subCategoryStats: any[] = [];
  showingBusinessSubcategories = false;


  onSubscribedBusinessCategoryChange(categoryId: number): void {
    this.businessCategoryId = categoryId;
    if (this.selectedTab === 'subscribed' || this.selectedTab === 'paid') {
      this.fetchSubCategories(categoryId);
    }
  }

  onSubscribedCategoryClick(category: any): void {
    this.selectedCategoryName = category.categoryName;
    this.businessCategoryId = category.categoryId;
    this.showingSubcategories = true;
    this.fetchSubCategories(category.categoryId);
  }


  fetchSubCategories(categoryId: number): void {
    this.loading = true;
    this.subscriptionService.getSubCategoryStats(categoryId).subscribe({
      next: (res) => {
        if (res.status) {
          this.subcategories = res.data.map((sub: any) => {
            return {
              name: sub.subCategoryName,
              freeCount: sub.freeActiveBusinesses,
              paidCount: sub.paidActiveBusinesses,
              count: this.selectedTab === 'subscribed'
                ? (sub.freeActiveBusinesses + sub.paidActiveBusinesses)
                : sub.paidActiveBusinesses
            };
          });
          this.showingSubcategories = true;
        }
        this.loading = false;
      },
      error: (err) => {
        console.error('Error fetching subcategories', err);
        this.loading = false;
      }
    });
  }

  categoryBarChartData!: ChartData<'bar'>;
  isCategoryRevenueLoading = false;
  rawCategoryData: any[] = [];

  selectedCatRevRange: string = 'quarterly';
  selectedCatRevDateRange: Date[] = [];
  selectedDataset: 'campaign' | 'subscription' = 'campaign'; // toggle
  totalCategoryRevenue: number = 0;


  // Load data from backend
  loadCategoryRevenueStats(range: string, startDate?: Date, endDate?: Date): void {
    this.isCategoryRevenueLoading = true;

    const startStr = startDate ? startDate.toISOString().split('T')[0] : '';
    const endStr = endDate ? endDate.toISOString().split('T')[0] : '';

    this.paymentService.getRevenueByCategory(range, startStr, endStr).subscribe({
      next: (res) => {
        if (res?.status && Array.isArray(res.data)) {
          this.rawCategoryData = res.data; // keep raw
          this.prepareCategoryRevenueChart(this.rawCategoryData, this.selectedDataset);
        } else {
          this.categoryBarChartData = { labels: [], datasets: [] };
        }
        this.isCategoryRevenueLoading = false;
      },
      error: () => {
        this.categoryBarChartData = { labels: [], datasets: [] };
        this.isCategoryRevenueLoading = false;
      }
    });
  }

  // Called when range (monthly/quarterly/yearly/custom) changes
  onCategoryRevenueFilterChange(): void {
    if (this.selectedCatRevRange !== 'custom') {
      this.loadCategoryRevenueStats(this.selectedCatRevRange);
    }
  }


  onCategoryRevenueDateRangeChange(): void {
    if (this.selectedCatRevRange === 'custom' && this.selectedCatRevDateRange?.length === 2) {
      const start = this.selectedCatRevDateRange[0];
      const end = this.selectedCatRevDateRange[1];

      // Difference in months
      const diffMonths = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth());

      // If within 1 month -> backend gives weeks, else months
      this.loadCategoryRevenueStats(
        this.selectedCatRevRange,
        start,
        end
      );
    }
  }


  // Toggle campaign/subscription
  setDataset(type: 'campaign' | 'subscription'): void {
    this.selectedDataset = type;
    if (this.rawCategoryData) {
      this.prepareCategoryRevenueChart(this.rawCategoryData, this.selectedDataset);
    }
  }



  prepareCategoryRevenueChart(data: any[], selectedType: 'campaign' | 'subscription'): void {
    // Detect label type (week or month)
    const labelKey = data.length && data[0].week ? 'week' : 'month';
    const labels = data.map((d: any) => d[labelKey]);

    // Get all categories across periods
    const categories = [
      ...new Set(data.flatMap((d: any) => d.data.map((c: any) => c.categoryName)))
    ];

    const baseColors = [
      'rgba(54, 162, 235, 0.7)',
      'rgba(228, 128, 150, 0.7)',
      'rgba(75, 192, 192, 0.7)',
      'rgba(255, 206, 86, 0.7)',
      'rgba(153, 102, 255, 0.7)',
      'rgba(255, 159, 64, 0.7)'
    ];

    let totalRevenue = 0;

    const datasets = categories.map((cat, index) => {
      const color = baseColors[index % baseColors.length];

      return {
        label: cat,
        data: labels.map((label) => {
          const periodData = data.find((d: any) => d[labelKey] === label);
          const catData = periodData?.data.find((c: any) => c.categoryName === cat);
          if (!catData) return null;

          const value = selectedType === 'campaign'
            ? catData.totalCampaignRevenue
            : catData.totalSubscriptionRevenue;
          if (value && value !== 0) totalRevenue += value;
          return value && value !== 0 ? value : null; // return null for 0 or undefined
        }),
        backgroundColor: color
      };
    });
    this.totalCategoryRevenue = totalRevenue;

    this.categoryBarChartData = {
      labels,
      datasets
    };
  }


  categoryBarChartOptions: ChartOptions<'bar'> = {
    responsive: true,
    plugins: {
      legend: { position: 'top' },
      tooltip: {
        callbacks: {
          label: (ctx) => {
            const v = (ctx.raw as number) ?? 0;
            return `${ctx.dataset.label}: ₹${v.toLocaleString()}`;
          }
        }
      },
      datalabels: {
        display: false
      }
    },
    scales: {
      x: { stacked: false },
      y: { stacked: false, beginAtZero: true }
    },
    datasets: {
      bar: { barPercentage: 0.6, categoryPercentage: 0.7 }
    }

  };

  businessStats: any | null = null;
  loadingBusinessCounts = false;
  loadBusinessCounts(): void {
    this.loadingBusinessCounts = true;
    this.subscriptionService.getBusinessCounts().subscribe({
      next: (res) => {
        if (res.status) {
          this.businessStats = res.data;
        }
        this.loadingBusinessCounts = false;
      },
      error: (err) => {
        console.error('Error fetching business counts:', err);
        this.loadingBusinessCounts = false;
      }
    });
  }

  pieChartBusiData: ChartData<'doughnut'> = {
    labels: ['Free Active', 'Paid Active'],
    datasets: [
      {
        data: [0, 0] // default values before API loads
      }
    ]
  };

  pieChartBusiOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top'
      }
    }
  };
  totalActiveBusinesses: number = 0;

  loadBusinessStatus(): void {
    this.subscriptionService.getBusinessStatus().subscribe(res => {
      if (res.status && res.data) {
        const data: any = res.data;
        this.totalActiveBusinesses = data.freeActiveBusinesses + data.paidActiveBusinesses;
        this.pieChartBusiData = {
          labels: ['Free Active', 'Paid Active'],
          datasets: [
            {
              data: [data.freeActiveBusinesses, data.paidActiveBusinesses],
              backgroundColor: ['#3E5F44', '#93DA97'],
              hoverBackgroundColor: ['#3E5F44', '#93DA97'],
              hoverBorderColor: ['#3E5F44', '#93DA97']
            }
          ]
        };
      }
    });
  }

  chartData: any[] = [];
  selectedPlanRange: string = 'quarterly';
  selectedPlanDateRange: any = null;
  totalFreeCount: number = 0;
  totalPaidCount: number = 0;
  totalOverall: number = 0;
  monthlyPlanChart: any = null;

  loadPlanCounts(): void {
    let start = '';
    let end = '';

    if (this.selectedPlanRange === 'custom' && this.selectedPlanDateRange) {
      start = this.selectedPlanDateRange[0]?.toISOString().split('T')[0];
      end = this.selectedPlanDateRange[1]?.toISOString().split('T')[0];
    }

    this.subscriptionService.getBusinessPlanCounts(this.selectedPlanRange, start, end).subscribe(res => {
      if (res.status && res.data) {
        const labels: string[] = [];
        const freeCounts: number[] = [];
        const paidCounts: number[] = [];
        let totalFree = 0;
        let totalPaid = 0;

        res.data.forEach((entry: any) => {
          labels.push(entry.week || entry.month);
          const free = entry.data.find((d: any) => d.planType === 'FREE')?.businessCount || 0;
          const paid = entry.data.find((d: any) => d.planType === 'PAID')?.businessCount || 0;
          freeCounts.push(free);
          paidCounts.push(paid);
          totalFree += free;
          totalPaid += paid;
        });
        this.totalFreeCount = totalFree;
        this.totalPaidCount = totalPaid;
        this.totalOverall = totalFree + totalPaid;

        this.monthlyPlanChart = {
          type: 'bar',
          data: {
            labels: labels,
            datasets: [
              {
                label: 'FREE',
                data: freeCounts,
                backgroundColor: '#3E5F44',
                hoverBackgroundColor: '#3E5F44'
              },
              {
                label: 'PAID',
                data: paidCounts,
                backgroundColor: '#5E936C',
                hoverBackgroundColor: '#5E936C'
              }
            ]
          },
          options: {
            responsive: true,
            plugins: {
              legend: {
                position: 'bottom'  // ove legend down
              },
              // title: { 
              //   display: true, 
              //   text: 'Business Plan Counts' 
              // },
              datalabels: {
                anchor: 'end',
                align: 'end',
                formatter: (value: number) => value === 0 ? '' : value, // hide zero labels
                font: {
                  size: 11
                }
              }
            },
            layout: {
              padding: {
                top: 30 // extra space so numbers don’t touch legend
              }
            },
            scales: {
              x: { stacked: false },
              y: { beginAtZero: true }
            }
          },
          plugins: [ChartDataLabels]  //  required for datalabels
        };


      }
    });
  }

  onPlanRangeChange(): void {
    if (this.selectedPlanRange !== 'custom') {
      this.loadPlanCounts();
    }
  }

  onPlanDateRangeChange(): void {
    if (this.selectedPlanRange === 'custom' && this.selectedPlanDateRange?.length === 2) {
      this.loadPlanCounts();
    }
  }

  stats: any
  OnBoardingloading: boolean = false;
  fetchBusinessOnboardingStats(): void {
    this.OnBoardingloading = true;
    this.subscriptionService.getBusinessOnboardingStats().subscribe({
      next: (res) => {
        if (res.status && res.data) {
          this.stats = res.data;
        }
        this.OnBoardingloading = false;
      },
      error: (err) => {
        console.error('Error fetching business onboarding stats', err);
        this.OnBoardingloading = false;
      }
    });
  }


  businesses: any[] = [];
  limit = 6;
  offset = 0;
  loadingBusiness: boolean = false;

  loadBusinesses(): void {
    this.loadingBusiness = true;
    this.subscriptionService.getLatestSubscribedBusinesses(this.limit, this.offset).subscribe({
      next: (res) => {
        if (res.status && res.data) {
          this.businesses = res.data;
        }
        this.loadingBusiness = false;
      },
      error: () => {
        this.loadingBusiness = false;
      }
    });
  }


  selectedInactiveRange: string = 'quarterly';
  selectedInactiveDateRange: Date[] = [];
  inactiveChart: any;

  onInactiveRangeChange(): void {
    if (this.selectedInactiveRange !== 'custom') {
      this.selectedInactiveDateRange = [];
      this.loadInactiveCounts();
    }
  }

  onInactiveDateRangeChange(): void {
    if (this.selectedInactiveRange === 'custom' && this.selectedInactiveDateRange.length === 2) {
      this.loadInactiveCounts();
    }
  }

  loadInactiveCounts(): void {
    let start = '';
    let end = '';

    if (this.selectedInactiveRange === 'custom' && this.selectedInactiveDateRange.length === 2) {
      start = this.selectedInactiveDateRange[0]?.toISOString().split('T')[0];
      end = this.selectedInactiveDateRange[1]?.toISOString().split('T')[0];
    }

    this.subscriptionService.getInactiveBusinessCounts(this.selectedInactiveRange, start, end)
      .subscribe((res: ResponseObject) => {
        if (res.status) {
          const labels = res.data.map((item: any) => item.week || item.month);
          const counts = res.data.map((item: any) => item.inactiveCount);

          this.inactiveChart = {
            type: 'line' as ChartType,
            data: {
              labels,
              datasets: [
                {
                  label: 'Inactive Businesses',
                  data: counts,
                  backgroundColor: ' #81C784',
                  hoverBackgroundColor: ' #81C784',
                  // fill: false,
                  borderColor: ' #81C784',
                  // tension: 0.3,
                },
              ],
            },
            options: {
              responsive: true,
              plugins: {
                legend: { position: 'top' },
              },
              scales: {
                // x: { title: { display: true, text: 'Period' } },
                y: { beginAtZero: true, title: { display: true, text: 'Count' } },
              },
            } as ChartOptions,
          };
        }
      });
  }

  conversionStats: any[] = [];
  selectedConversionRange: string = 'quarterly';
  loadingConversion: boolean = false;
  errorMsg: string | null = null;
  selectedConversionDateRange: any[] = [];
  conversionChart: any;
  onConversionRangeChange(): void {
    if (this.selectedConversionRange !== 'custom') {
      this.selectedConversionDateRange = [];
      this.loadConversionStats();
    }
  }

  onConversionDateRangeChange(): void {
    if (this.selectedConversionRange === 'custom' && this.selectedConversionDateRange.length === 2) {
      this.loadConversionStats();
    }
  }


  loadConversionStats(): void {
    let start = '';
    let end = '';

    if (this.selectedConversionRange === 'custom' && this.selectedConversionDateRange.length === 2) {
      start = this.selectedConversionDateRange[0]?.toISOString().split('T')[0];
      end = this.selectedConversionDateRange[1]?.toISOString().split('T')[0];
    }

    this.subscriptionService.getConversionStats(this.selectedConversionRange, start, end)
      .subscribe((res: ResponseObject) => {
        if (res.status) {
          const labels = res.data.map((item: any) => item.week || item.month);

          // take conversion ratio directly from API
          const conversionRatios = res.data.map((item: any) => item.data.conversionRatio);



          this.conversionChart = {
            type: 'bar' as ChartType,
            data: {
              labels,
              datasets: [
                {
                  label: 'Conversion Ratio (Paid %)',
                  data: conversionRatios,
                  backgroundColor: '#66BB6A',
                  barPercentage: 0.5,
                  categoryPercentage: 0.6,
                }
              ],
            },
            options: {
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: { display: false },
                tooltip: {
                  callbacks: {
                    label: (ctx: any) => `${ctx.parsed.y.toFixed(1)}%`
                  }
                },
                datalabels: {
                  display: true,
                  formatter: (value: number) => {
                    return value > 0 ? value.toFixed(1) + '%' : ''; // hide if 0
                  },
                  color: '#fff'
                }
              },
              scales: {
                x: { title: { display: true, text: 'Period' } },
                y: {
                  beginAtZero: true,
                  max: 100,
                  title: { display: true, text: 'Conversion Ratio (%)' }
                },
              },
            },
          };

        }
      });
  }

  revenueSummary?: any;

  loadRevenueSummary(): void {
    this.subscriptionService.getRevenueWithCategorySummary().subscribe({
      next: (res) => {
        if (res.status && res.data) {
          this.revenueSummary = res.data;
        }
      },
      error: (err) => {
        console.error('Error fetching revenue summary', err);
      }
    });
  }

  activeUserSummary: {
    total: number,
    male: number,
    female: number,
    other: number
  } | null = null;

  loadActiveUserStats(): void {
    this.userService.getActiveUserStats().subscribe({
      next: (res) => {
        if (res.status && res.data) {
          const stats: ActiveUserStats[] = res.data;

          const total = stats.reduce((sum, s) => sum + s.totalActiveUsers, 0);
          const male = stats.reduce((sum, s) => sum + s.maleUsers, 0);
          const female = stats.reduce((sum, s) => sum + s.femaleUsers, 0);
          const other = stats.reduce((sum, s) => sum + s.otherUsers, 0);

          this.activeUserSummary = { total, male, female, other };
        }
      },
      error: (err) => {
        console.error('Error fetching active user stats:', err);
        this.activeUserSummary = null;
      }
    });
  }




  // State Apex chart fuctions

  // Revenue Analysis
  @ViewChild("revenueAnalysischart") revenueAnalysischart!: ChartComponent;
    public revenueApexChartOptions!: Partial<chartOptionsApex>;
  
    revenueAnalysisInit(){
        this.revenueApexChartOptions = {
        series: [
          {
            name: "Subscription",
            data: [45, 52, 38, 24, 33, 26, 21, 20, 6, 8, 15, 10]
          },
          {
            name: "Campaign",
            data: [35, 41, 62, 42, 13, 18, 29, 37, 36, 51, 32, 35]
          }
        ],
        chart: {
          height: 350,
          type: "line"
        },
        dataLabels: {
          enabled: false
        },
        stroke: {
          width: 5,
          curve: "straight",
          dashArray: [0, 5]
        },
        title: {
          text: "",
          align: "left"
        },
        legend: {
          tooltipHoverFormatter: function(val, opts) {
            return (
              val +
              " - <strong>" +
              opts.w.globals.series[opts.seriesIndex][opts.dataPointIndex] +
              "</strong>"
            );
          }
        },
        markers: {
          size: 0,
          hover: {
            sizeOffset: 6
          }
        },
        xaxis: {
          labels: {
            trim: false
          },
          categories: [
            "Jan",
            "Feb",
            "Mar",
            "Apr",
            "05 Jan",
            "06 Jan",
            "07 Jan",
            "08 Jan",
            "09 Jan",
            "10 Jan",
            "11 Jan",
            "12 Jan"
          ]
        },
        tooltip: {
          y: [
            {
              title: {
                formatter: function(val) {
                  return val + " (mins)";
                }
              }
            },
            {
              title: {
                formatter: function(val) {
                  return val + " per session";
                }
              }
            },
            {
              title: {
                formatter: function(val) {
                  return val;
                }
              }
            }
          ]
        },
        grid: {
          borderColor: "#f1f1f1"
        }
      };
    }


}
