import { Component, OnInit } from '@angular/core';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';
import { ResponseObject } from 'src/app/constants/ResponseObject';
import { ComparedBusiness, CompareResponse, Demographics, DemographicsPercent } from 'src/app/models/BusinessComparison';
import { BusinessService } from 'src/app/services/business.service';


@Component({
  selector: 'app-compare-business',
  templateUrl: './compare-business.component.html',
  styleUrls: ['./compare-business.component.css']
})
export class CompareBusinessComponent implements OnInit {
  Math = Math;


  constructor(private businessService:BusinessService) { }

  ngOnInit(): void {
    this.initSearchListener();
    const savedUuids = JSON.parse(localStorage.getItem('comparisonUuids') || '[]');

    if (savedUuids.length) {
      // this.selectedBusinessUuids = savedUuids;
      this.selectedBusinessUuids = savedUuids.slice(0, 4);
      // Fetch comparison data from backend for saved UUIDs
      this.compareBusinesses(this.selectedBusinessUuids);
    } else {
      // If nothing saved, you may call it with an empty array or skip
      this.compareBusinesses([]);
    }
  }

  private searchSubject = new Subject<string>();
  searchText: string = '';
  // ownerBusinessUuid: string = '08a19768-767c-11f0-8160-0ae4f25ace5f'; 
  businessResults: any[] = [];
  baseBusiness!: CompareResponse;
  comparedBusinesses: ComparedBusiness[] = [];
  comparisonBusinesses: any[] = [];
  ownerBusinessDetails: any;
  genderPercentages: any[] = [];
  ageGroupPercentages: any[] = [];
  demographics: Demographics | null = null;
  demographicsPercent: DemographicsPercent | null = null;
  isSearching: boolean = false;
  loadingBusinesses: { [uuid: string]: boolean } = {};
  ageColors: string[] = [
    'bg-indigo-500',
    'bg-cyan-500',
    'bg-teal-500',
    'bg-emerald-500',
    'bg-lime-500',
    'bg-pink-500',
    'bg-yellow-500'
  ];
  

  
  initSearchListener(): void {
    this.searchSubject.pipe(
      debounceTime(200),
      switchMap(searchText => 
        this.businessService.searchBusinessesWithInSameSubCategory( searchText)
      )
    ).subscribe((response: ResponseObject) => {
      this.businessResults = response.data || [];
      this.isSearching = false;
    }, () => {
      this.businessResults = [];
      this.isSearching = false; 
    }
  );
  }

  onSearchChange(value: string) {
    this.searchText = value;

  if (!value || value.trim() === '') {
    this.businessResults = [];
    this.isSearching = false;
    return;
  }

  this.isSearching = true; 
    this.searchSubject.next(value);
  }

  clearSearch() {
    this.searchText = '';
    this.businessResults = [];
    this.isSearching = false;
  }
  

  
  selectedBusinessUuids: string[] = [];
  selectBusiness(business: any) {
    console.log('Selected business:', business);
  
    if (this.selectedBusinessUuids.includes(business.businessUuid)) {
      this.showComparisonError('This business is already selected');
      return;
    }
  
    this.selectedBusinessUuids.push(business.businessUuid);
    // localStorage.setItem('comparisonUuids', JSON.stringify(this.selectedBusinessUuids));
    this.loadingBusinesses[business.businessUuid] = true;
    this.businessResults = []; 
    this.searchText = business.name; 
  
    this.compareBusinesses(this.selectedBusinessUuids);
  
    
  }
  
  removeBusiness(businessUuid: string) {
    this.selectedBusinessUuids = this.selectedBusinessUuids.filter(uuid => uuid !== businessUuid);
    localStorage.setItem('comparisonUuids', JSON.stringify(this.selectedBusinessUuids));
    this.compareBusinesses(this.selectedBusinessUuids);
}

  

compareBusinesses(uuids: string[]) {
  console.log("uuids for comparison", uuids);
  
  this.businessService.compareBusinesses(uuids).subscribe((res: any) => {
    if (!res.status) {
      // Backend returned an error
      const lastUuid = uuids[uuids.length - 1];
      this.selectedBusinessUuids = this.selectedBusinessUuids.filter(u => u !== lastUuid);
      localStorage.setItem('comparisonUuids', JSON.stringify(this.selectedBusinessUuids));
      this.showComparisonError(res.message);
      return;
    }
    localStorage.setItem('comparisonUuids', JSON.stringify(this.selectedBusinessUuids));
    if (res?.data) {
      this.baseBusiness = {
        baseBusinessUuid: res.data.baseBusinessUuid,
        baseBusinessName: res.data.baseBusinessName,
        logoUrl: res.data.logoUrl,
        address: res.data.address,
        baseBusinessRatings: res.data.baseBusinessRatings,
        demographics: res.data.demographics,
        reviewCount: res.data.reviewCount,
        overallAvgRating: res.data.overallAvgRating,
        platformRatings: res.data.platformRatings,
        comparedBusinesses: res.data.comparedBusinesses || []
      };

      console.log("this.baseBusiness",this.baseBusiness);
  
      this.demographics = res.data.demographics;
      this.demographicsPercent = this.processDemographics(res.data.demographics);

      this.comparedBusinesses = (res.data.comparedBusinesses || []).map((b: any) => ({
        ...b,
        demographicsPercent: this.processDemographics(b.demographics)
      }));
      uuids.forEach(uuid => this.loadingBusinesses[uuid] = false);
      this.baseBusiness.comparedBusinesses = this.comparedBusinesses;
    }
  });
}

keepOrder = (a: any, b: any): number => {
  return 0; 
};


processDemographics(demographics: any) {
  if (!demographics) return null;

  const allGenders = ["Male", "Female", "Other"];
  const allAgeGroups = ["18-24", "25-34", "35-44", "45-54", "55-64", "65+"];

  // --- Gender ---
  const genderCountsRaw = demographics.genderDistribution || {};
  const genderCounts: { [key: string]: number } = {};
  Object.keys(genderCountsRaw).forEach(k => {
    genderCounts[k.toLowerCase()] = (genderCounts[k.toLowerCase()] || 0) + genderCountsRaw[k];
  });

  const totalGender = Object.values(genderCounts).reduce((a: number, b: any) => a + b, 0);
  const genderPercentages: { [key: string]: number } = {};
  allGenders.forEach(g => {
    const count = genderCounts[g.toLowerCase()] || 0;
    genderPercentages[g] = totalGender > 0 ? (count / totalGender) * 100 : 0;
  });

  // --- Age Groups ---
  const ageCountsRaw = demographics.ageGroups || {};

  const ageCounts: { [key: string]: number } = {};
  Object.keys(ageCountsRaw).forEach(k => {
    ageCounts[k.trim()] = (ageCounts[k.trim()] || 0) + ageCountsRaw[k];
  });

  const totalAge = Object.values(ageCounts).reduce((a: number, b: any) => a + b, 0);
  const agePercentages: { [key: string]: number } = {};
  allAgeGroups.forEach(a => {
    const count = ageCounts[a] || 0;
    agePercentages[a] = totalAge > 0 ? (count / totalAge) * 100 : 0;
  });

  return {
    genderPercentages,
    agePercentages
  };
}

getStarFill(rating: number, star: number): number {
  const full = Math.floor(rating);
  const fraction = rating - full;

  if (star <= full) {
    return 100; // fully filled star
  } else if (star === full + 1) {
    return fraction * 100; // partially filled star
  } else {
    return 0; // empty
  }
}
comparisonErrorMessage: string | null = null;

showComparisonError(msg: string) {
  this.comparisonErrorMessage = msg;
  setTimeout(() => this.comparisonErrorMessage = null, 5000);
}

hasPerformanceOrDemographics(): boolean {
  const hasRatings = this.baseBusiness?.baseBusinessRatings && Object.keys(this.baseBusiness.baseBusinessRatings).length > 0;
  const hasDemographics = (
    (this.demographicsPercent?.genderPercentages && Object.keys(this.demographicsPercent.genderPercentages).length > 0) ||
    (this.demographicsPercent?.agePercentages && Object.keys(this.demographicsPercent.agePercentages).length > 0) ||
    (this.baseBusiness?.demographics?.topCities?.length > 0)
  );
  return hasRatings || hasDemographics;
}







}