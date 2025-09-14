import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Routes } from 'src/app/constants/Routes';
import { CampaignRequest } from 'src/app/models/CampaignRequest';
import { CategoryObject } from 'src/app/models/CategoryObject';
import { SubCategoryObject } from 'src/app/models/SubCategoryObject';
import { CampaignService } from 'src/app/services/campaign.service';
import { CategoryService } from 'src/app/services/category.service';
import { formatDate } from '@angular/common';
import { AuthService } from 'src/app/services/auth.service';
import { DataService } from 'src/app/services/data.service';



@Component({
  selector: 'app-business-campaign-listing',
  templateUrl: './business-campaign-listing.component.html',
  styleUrls: ['./business-campaign-listing.component.css']
})
export class BusinessCampaignListingComponent implements OnInit {

  constructor(private campaignService:CampaignService, private router:Router,private categoryService: CategoryService,private  authService : AuthService,private dataService :DataService) { }

  businessUuid:string="";
  isAdmin: boolean = false;
  isBusiness: boolean = false;
  error: string | null = null;
  ngOnInit(): void {
    this.isAdmin = this.authService.isAdmin();
    this.isBusiness = this.authService.isBusiness();
    // this.getCampaignListing();
   this.businessUuid= this.dataService.getCurrentBusinessUuid()
   if (this.isBusiness && !this.businessUuid) {
    console.warn("Business user logged in but no business found. Aborting campaign fetch.");
    this.error = "No business found for your account. Please Fill your Business Details";
    this.loading = false;
    return;
  }else{
    this.getCampaigns();
  }
    // this.getCampaigns();
    this.loadCategories();
  this.loadStates();

  // let user=localStorage.getItem("role")
  // if(user){
  //   this.user=user
  // }
  }

  campaigns: CampaignRequest[] = [];
  paginationHelper = {
    itemPerPage: 10,
    currentPage: 1,
  };
  totalCampaignCount: number = 0;
  activeCampaignCount: number = 0;
  pausedCampaignCount: number = 0;
  expiredCampaignCount: number = 0;
  loading:boolean=false;
  pageNumber: number = 1; // NgbPagination is 1-indexed
  pageSize: number = 10;
  totalItems: number = 0;
  showPagination = false;
  filterFlag = false;

  categories: CategoryObject[] = [];
  selectedCategories: number[] = [];
  selectedSubCategories: number[] = [];
  selectedStatuses: string[] = [];

  states: any[] = [];
  selectedStates: number[] = [];

  listOfCity: any[] = [];
  listOfSelectedCity: any[] = [];

  businessName:string='';
 businessCategory:string='';
 businessAddress:string='';
 businessCode:string='';
 businessEmail:string='';
 businessPhone:string='';


  getCampaignListing(){
    this.loading = true;
    
    this.campaignService.getCampaignListing(this.paginationHelper).subscribe({
    next: (res) => {
      if (res.status) {
        this.campaigns = res.data.campaigns;
        
        this.totalCampaignCount = res.data.totalCount;
        this.activeCampaignCount = res.data.activeCount;
        this.pausedCampaignCount = res.data.pausedCount;
        this.expiredCampaignCount = res.data.expiredCount;
        this.showPagination = this.totalCampaignCount > this.paginationHelper.itemPerPage;
      }
      this.loading = false;
    },
    error: (err) => {
      console.error("Failed to load campaign listing:", err);
      this.loading = false;
    }
  });
  }

  editCampaign(campaignId: number): void {
    
    this.router.navigate(['/business/create-campaign', campaignId]);
  }

  toggleCampaignStatus(id: number): void {
    this.campaignService.toggleCampaignStatus(id).subscribe({
      next: (res) => {
        if (res.status) {
          const campaign = this.campaigns.find(c => c.id == id);
          
        if (campaign) {
        campaign.isActive = !campaign.isActive;  
        
      }
          this.getCampaignListing(); 
        }
      },
      error: (err) => {
        console.error('Error toggling campaign status:', err);
      }
    });
  }

    createCampaign(){
    this.router.navigate([Routes.BUSINESS_CREATE_CAMPAIGN]); 
    }

    onPageChange(page: number): void {
      console.log("OnPageChange",page);
      
      this.paginationHelper.currentPage = page;
      console.log("this.paginationHelper.currentPage",this.paginationHelper.currentPage);
      // this.getCampaignListing();
      this.getCampaigns();
    }
    
    getShowingRange(): string {
      const start = (this.paginationHelper.currentPage - 1) * this.paginationHelper.itemPerPage + 1;
      const end = Math.min(start + this.paginationHelper.itemPerPage - 1, this.totalCampaignCount);
      return `Showing ${start}-${end} of ${this.totalCampaignCount}`;
    }

    isCampaignExpired(campaign: CampaignRequest): boolean {
      const today = new Date();
      return !campaign.isActive && new Date(campaign.endDate) < today;
    }
    
    getStatusTooltip(campaign: any): string {
      switch (campaign.status) {
        case 'ACTIVE':
          return 'Pause Campaign';
        case 'PAUSED':
          return 'Resume Campaign';
        case 'EXPIRED':
          return 'Campaign expired';
        case 'DRAFT':
          return 'Draft campaign - finalize before activating';
        default:
          return '';
      }
    }

    viewSummary(campaign: any): void {
      if (this.isAdmin) {
        const summaryData = {
          businessName: campaign.businessName,
          brandName: campaign.brandName,
          businessCategory: campaign.businessCategory,
          businessAddress: campaign.businessAddress,
          businessCode: campaign.businessCode,
          businessEmail:campaign.businessEmail,
          businessPhone:campaign.businessPhone
        };
        localStorage.setItem('campaignSummaryData', JSON.stringify(summaryData));
      }
    
      this.router.navigate(['/business/create-campaign', campaign.id], {
        queryParams: { mode: 'summary' }
      });
    }
    


filterOpen(): void {
  this.filterFlag = true;
  // this.loadCategories();
  // this.loadStates();
}

filterClose(): void {
  this.filterFlag = false;
}

loadCategories(): void {
  this.categoryService.getAllCategoriesWithSubCategories().subscribe({
    next: (data) => {
      this.categories = data;
    },
    error: () => {
      console.error('Failed to load categories');
    }
  });
}

loadStates(): void {
  this.campaignService.getStates().subscribe({
    next: (res) => {
      this.states = res.data;
    },
    error: () => {
      console.error('Failed to load states');
    }
  });
}

onStateChange(stateIds: number[]): void {
  this.selectedStates = stateIds;
  this.campaignService.getCitiesOfSelectedStates(stateIds).subscribe({
    next: (res) => {
      this.listOfCity = res.data;
    },
    error: () => {
      console.error('Failed to load cities');
    }
  });
}

onApplyFilter(): void {


  // const filterRequest = {
  //   categoryIds: this.selectedCategories,
  //   subCategoryIds: this.selectedSubCategories,
  //   status: this.selectedStatuses,
  //   stateIds: this.selectedStates,
  //   cityIds: this.listOfSelectedCity.map(c => c.id)
  // };

this.filterData.categoryIds=JSON.parse(JSON.stringify(this.selectedCategories))
this.filterData.cityIds=JSON.parse(JSON.stringify(this.listOfSelectedCity.map(c => c.id)))
this.filterData.subCategoryIds= JSON.parse(JSON.stringify(this.selectedSubCategories))
// this.filterData.status = JSON.parse(JSON.stringify(this.selectedStatuses))
console.log(this.selectedStatuses);
this.filterData.statusNames = JSON.parse(JSON.stringify(this.selectedStatuses));
this.filterData.stateIds=JSON.parse(JSON.stringify(this.selectedStates));
this.paginationHelper.currentPage=1;
  this.getCampaigns();
  this.filterClose();
}

clearAllMultiFilter(triggerSearch = false): void {
  this.selectedCategories = [];
  this.selectedSubCategories = [];
  this.selectedStatuses = [];
  this.selectedStates = [];
  this.listOfSelectedCity = [];
  this.listOfCity = [];
  this.filterData.searchText = '';
  this.filterData.categoryIds =[];
  this.filterData.cityIds = [];
  this.filterData.subCategoryIds = [];
  this.filterData.statusNames = '';
  this.filterData.stateIds = [];
  this.selectedDateRange = [];
this.startDate = null;
this.endDate = null;
this.filterData.startDate = null;
this.filterData.endDate = null;
  if (triggerSearch) {
    this.getCampaigns();
    this.filterClose();
  }

}

// filterData={
//   categoryIds: [],
//   subCategoryIds: [],
//   status: "",
//   stateIds: [],
//   cityIds: [],
//   searchText:"",
//   startDate: null as Date | null,
//   endDate: null as Date | null
// }

filterData: FilterData = {
  categoryIds: [],
  subCategoryIds: [],
  statusNames: "",
  stateIds: [],
  cityIds: [],
  searchText: "",
  startDate: null,
  endDate: null,
  campaignType:""
};

getCampaigns(): void {
  const payload = {
    ...this.filterData,
    startDate: this.filterData.startDate ? formatDate(this.filterData.startDate, 'yyyy-MM-dd', 'en-US') : null,
    endDate: this.filterData.endDate ? formatDate(this.filterData.endDate, 'yyyy-MM-dd', 'en-US') : null,
     pageNumber: this.paginationHelper.currentPage,
    pageSize: this.paginationHelper.itemPerPage
  };

  this.loading = true;
  this.campaignService.getFilteredCampaigns(payload).subscribe({
    next: (res) => {
      this.campaigns = res.data.campaigns;
      this.totalCampaignCount = res.data.totalCount;
      this.activeCampaignCount = res.data.activeCount;
        this.pausedCampaignCount = res.data.pausedCount;
        this.expiredCampaignCount = res.data.expiredCount;
        this.showPagination = this.totalCampaignCount > this.paginationHelper.itemPerPage;
      this.loading = false;
    },
    error: () => {
      this.loading = false;
      this.error;
      console.error('Failed to fetch campaigns');
    }
  });
}
       
subCategories: SubCategoryObject[] = [];   
onCategoryChange(selectedIds: number[]) {
  this.selectedCategories = selectedIds;
  this.subCategories = [];

  for (let cat of this.categories) {
    if (selectedIds.includes(cat.id)) {
      this.subCategories.push(...(cat.subCategories || []));
    }
  }
}


onSearchChange(): void {
    this.getCampaigns();
}

clearSearch(): void {
  this.filterData.searchText = '';
  this.getCampaigns();
}

selectedDateRange: Date[] = [];
startDate: Date | null = null;
endDate: Date | null = null;

onDateRangeChange(): void {
  if (this.selectedDateRange.length === 2) {
    this.startDate = this.selectedDateRange[0];
    this.endDate = this.selectedDateRange[1];

    this.filterData.startDate = this.startDate;
    this.filterData.endDate = this.endDate;

    this.getCampaigns(); 
  }
  else {
    
    this.filterData.startDate = null;
    this.filterData.endDate = null;
    this.getCampaigns(); 
  }

}

getCategoryName(id: number): string {
  const category = this.categories.find(c => c.id === id);
  return category ? category.name : 'Unknown';
}

getSubCategoryName(id: number): string {
  return this.categories
    .flatMap(cat => cat.subCategories || [])
    .find(sub => sub.id === id)?.name || 'Unknown';
}

getStateName(id: number): string {
  return this.states.find(s => s.id === id)?.name || 'Unknown';
}

getCityName(id: number): string {
  return this.listOfCity.find(c => c.id === id)?.name || 'Unknown';
}



removeCategory(id: number): void {
  this.selectedCategories = this.selectedCategories.filter(cid => cid !== id);
  this.filterData.categoryIds = [...this.selectedCategories];
  this.getCampaigns();
}

removeSubCategory(id: number): void {
  this.selectedSubCategories = this.selectedSubCategories.filter(sid => sid !== id);
  this.filterData.subCategoryIds = [...this.selectedSubCategories];
  this.getCampaigns();
}

removeStatus(status: string): void {
  this.selectedStatuses = this.selectedStatuses.filter(s => s !== status);
  // this.filterData.status = [...this.selectedStatuses];
  this.filterData.statusNames = JSON.parse(JSON.stringify(this.selectedStatuses))

  this.getCampaigns();
}

removeState(id: number): void {
  this.selectedStates = this.selectedStates.filter(sid => sid !== id);
  this.filterData.stateIds = [...this.selectedStates];
  this.getCampaigns();
}

removeCity(id: number): void {
  this.listOfSelectedCity = this.listOfSelectedCity.filter(c => c.id !== id);
  this.filterData.cityIds = this.listOfSelectedCity.map(c => c.id);
  this.getCampaigns();
}

clearDateRange(): void {
  this.selectedDateRange = [];
  this.filterData.startDate = null;
  this.filterData.endDate = null;
  this.getCampaigns();
}

clearCampaignType(): void {
  this.filterData.campaignType = '';
  this.getCampaigns();  
}




}

interface FilterData {
  categoryIds: number[];
  subCategoryIds: number[];
  // status: string[];
  statusNames: string;
  stateIds: number[];
  cityIds: number[];
  searchText: string;
  startDate: Date | null;
  endDate: Date | null;
  campaignType?:string;
}
