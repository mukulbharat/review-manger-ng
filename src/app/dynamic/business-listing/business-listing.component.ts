import { state } from '@angular/animations';
import { HttpClient } from '@angular/common/http';
import { Component, OnInit, TemplateRef } from '@angular/core';
import { AngularFireDatabase } from '@angular/fire/database';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Subject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { EXPECTED_HEADERS, MANDATORY_COLUMNS } from 'src/app/constants/ExcelColumns';
import { ResponseObject } from 'src/app/constants/ResponseObject';
import { BASE_URL, Routes } from 'src/app/constants/Routes';
import { CityList, StateList } from 'src/app/models/AddressInfo';
import { BusinessListingResponse } from 'src/app/models/BusinessListingResponse';
import { CategoryObject } from 'src/app/models/CategoryObject';
import { EnquiryResponse } from 'src/app/models/EnquiredBusiness';
import { PaginationParams, PaginationParamsForFilter } from 'src/app/models/PaginationParams';
import { SubCategoryObject } from 'src/app/models/SubCategoryObject';
import { SuggestedBusinessListingResponse, SuggestedBusinessResponse } from 'src/app/models/SuggestedBusiness';
import { AddressService } from 'src/app/services/address.service';
import { CategoryService } from 'src/app/services/category.service';
import { FirebaseStorageService } from 'src/app/services/firebase-storage.service';
import { PaginationService } from 'src/app/services/pagination.service';
import * as XLSX from 'xlsx';
import { v4 as uuidv4 } from 'uuid';
import { FirebaseAuthService } from 'src/app/services/-firebase-auth.service';
import { BusinessService } from 'src/app/services/business.service';
import { endOfMonth, format, subDays } from 'date-fns';
import { AlertService } from 'src/app/services/alert.service';
import { AccessModule } from 'src/app/models/AccessModel';
import { AuthService } from 'src/app/services/auth.service';

@Component({
  selector: 'app-business-listing',
  templateUrl: './business-listing.component.html',
  styleUrls: ['./business-listing.component.css']
})
export class BusinessListingComponent implements OnInit {

  categories!: CategoryObject[];
  subCategories!: SubCategoryObject[];
  selectedCategory: string = '';
  selectedSubCategory: string = '';
  searchText: string = '';
  showSuggestedBusiness: boolean = false;

  showPagination = true;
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
  pageNumber: number = 1; // NgbPagination is 1-indexed
  pageSize: number = 10;
  totalItems: number = 0;

  loading = false;
  load = true
  error: string | null = null;

  selectedBusiness: { uuid: string, name: string } | null = null;
  // listOfOption: string[] = [];
  // listOfSelectedValue = ['a10', 'c12'];

  // for filters
  listOfCategoryNames: string[] = [];
  listOfSelectedCategoryNames: string[] = [];
  dummyListOfSelcetedCategoryNames: string[] = [];
  listOfSubCategoryNames: string[] = [];
  listOfSelectedSubCategoryNames: string[] = [];
  dummyListOfSelcetedSubCategoryNames: string[] = [];
  listOfStatus: string[] = ['Active', 'Inactive'];
  listOfSelectedStatus: string[] = [];
  dummyListOfSelcetedStatus: string[] = [];
  listOfState: StateList[] = [];
  listOfSelectedState: StateList[] = [];
  dummyListOfSelectedState: StateList[] = [];
  listOfCity: CityList[] = [];
  listOfSelectedCity: CityList[] = [];
  dummyListOfSelectedCity: CityList[] = [];

  //excel export
  isExporting = false;

  selectedDateRange: Date[] = [];
  startDate: Date | null = null;
  endDate: Date | null = null;

  readonly Routes = Routes;
  constructor(private http: HttpClient, private paginationService: PaginationService, private router : Router,
    private modalService: NgbModal, private categoryService: CategoryService , private addressService : AddressService, 
    private firebaseStorageService: FirebaseStorageService,
      private db: AngularFireDatabase,
      private authService: FirebaseAuthService,
      private businessService:BusinessService,
      private alertService:AlertService , private route: ActivatedRoute , private auth: AuthService

  ) { 

    this.getUploadStatusFromFirebase();
  }

  access: AccessModule | null = null; //for access control
  canRead(): boolean {
    return !!this.access?.rx;
  }
  canWrite(): boolean {
    return !!this.access?.wx;
  }

  ngOnInit(): void {
    const currentPath: string = this.route.snapshot.routeConfig?.path || '';
      this.auth.getAccessModuleForCurrentRoute(currentPath).subscribe(module => {
      this.access = module;
      });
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
    this.fetchBusinessList();
    this.searchSubject.pipe(debounceTime(300)).subscribe(() => {
      this.onFilterChange();
    });
    this.loadStates();



    // const children: string[] = [];
    // for (let i = 10; i < 36; i++) {
    //   children.push(`${i.toString(36)}${i}`);
    // }
    // this.listOfOption = children;
  }

  // Fetching business list (with & without filters)
  fetchBusinessList(): void {
    const pagination: PaginationParams = {
      pageNumber: this.pageNumber - 1, // Backend expects 0-indexed
      pageSize: this.pageSize,
      searchText: this.searchText,
      category: this.selectedCategory,
      subCategory: this.selectedSubCategory,
      sortType:this.selectedSort
    };
    this.loading = true;
    const url = `${BASE_URL}/business`;

    this.paginationService.getPaginatedData<ResponseObject>(url, pagination)
      .subscribe({
        next: (response) => {
          if (response.status) {
            this.businessListing = response.data;
            this.totalItems = this.businessListing.total;
            this.pageNumber = this.businessListing.pageNumber + 1; // Adjust for 1-indexed
            this.pageSize = this.businessListing.pageSize;
            this.loading = false;
            if (this.businessListing.total == 0 || this.totalItems <= this.pageSize) {
              this.showPagination = false;
            }
            else {
              this.showPagination = true;
            }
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

  // Pagination methods
  onPageChange(page: number): void {
    this.pageNumber = page;
    if (this.showSuggestedBusiness) {
      this.fetchSuggestedBusinesses();
    } else {
      this.fetchBusinessList();
    }
  }
  onListEnquiredPageChange(page: number): void {
    this.enquiryPageNumber = page;
    if (this.showListYourBusiness) {
      this.fetchEnquiryBusiness();
    } else {
      this.fetchBusinessList();
    }
  }
  getShowingRange(): string {
    const start = (this.pageNumber - 1) * this.pageSize + 1;
    const end = Math.min(start + this.pageSize - 1, this.totalItems);
    return `Showing ${start}-${end} of ${this.totalItems}`;
  }

  getEnquiryShowingRange(): string {
    const start = (this.enquiryPageNumber - 1) * this.enquiryPageSize + 1;
    const end = Math.min(start + this.enquiryPageSize - 1, this.totalItems);
    return `Showing ${start}-${end} of ${this.totalItems}`;
  }

  // Methods for changing status
  onStatusToggle(uuid: string, name: string, modalContent: TemplateRef<any>): void {
    this.selectedBusiness = { uuid, name };
    this.modalService.open(modalContent, { centered: true });
  }
  cancelStatusToggle(modal: any) {
    modal.close();
    this.fetchBusinessList(); // Refresh the list
  }
  confirmStatusToggle(modal: any): void {
    if (!this.selectedBusiness) return;

    const url = `${BASE_URL}/business/${this.selectedBusiness.uuid}`;
    this.http.patch<ResponseObject>(url, null).subscribe({
      next: (response) => {
        modal.close();
        if (response.status) {
        } else {
        }
        this.fetchBusinessList(); // Refresh regardless
      },
      error: (err) => {
        modal.close();
        console.error('Error updating status:', err);
        this.fetchBusinessList();
      }
    });
  }


// Delete business
    onDelete(uuid: string, name: string, modalContent: TemplateRef<any>): void {
      this.selectedBusiness = { uuid, name };
      this.modalService.open(modalContent, { centered: true });
    }
    confirmDelete(modal: any): void {
      if (!this.selectedBusiness) return;
      const url = `${BASE_URL}/business/${this.selectedBusiness.uuid}`;
      this.http.delete<ResponseObject>(url).subscribe({
        next: (response) => {
          modal.close();
          if (response.status) {
            this.fetchBusinessList();
          } else {
                this.fetchBusinessList(); 
          }
        },
      error: (err) => {
        modal.close();
        console.error('Failed to delete business:', err);
        this.fetchBusinessList();
      }
    });

  }

  // Methods for filtering
  emptySearchText() {
    this.searchText = '';
    this.onFilterChange();
  }

  onSubCategoryChange($event: any) {
    this.onFilterChange();
  }

  onCategoryChange(index: string) {
    this.selectedSubCategory = '';
    this.subCategories = this.categories.find((category) => category.name === this.selectedCategory)?.subCategories || [];
    this.onFilterChange();
  }

  //Adding  Debounce for Search Input, to avoid calling API on every keystroke
  private searchSubject = new Subject<void>();
  onSearchTextChanged() {
    this.searchSubject.next();
  }

  onFilterChange() {
    const params: any = {};

    if (this.searchText?.trim()) {
      params.search = this.searchText.trim();
    }

    if (this.selectedCategory) {
      params.category = this.selectedCategory;
    }

    if (this.selectedSubCategory) {
      params.subCategory = this.selectedSubCategory;
    }
    this.pageNumber = 1; // Reset to first page when ever filter is applied.
    this.fetchFilteredData(params);
  }

  fetchFilteredData(params: any) {
    this.searchText = params.search || '';
    this.selectedCategory = params.category || '';
    this.selectedSubCategory = params.subCategory || '';
    this.fetchBusinessList();
  }




  clearSubCategory() {
    // this.selectedCategory = '';
    this.selectedSubCategory = '';
    this.fetchBusinessList();
    }
    clearCatgeory() {
      this.selectedCategory = '';
      // this.selectedSubCategory = '';
      this.fetchBusinessList();
    }
    clearAllFilter() {
    this.selectedCategory = '';
    this.selectedSubCategory = '';
    this.searchText = '';
    this.subCategories = [];
    this.fetchBusinessList();
    }
    

// Multi-Select Filter
dummySelectedSort: 'TOP' | 'LOW' | '' = ''; 

  filterFlag: boolean = false;

  clearAllMultiFilter(open: boolean ) {
    this.fetchBusinessList();
    this.listOfSelectedCategoryNames = [];
    this.listOfSelectedSubCategoryNames = [];
    this.listOfSelectedStatus = [];
    this.listOfSelectedState = [];
    this.listOfSelectedCity = [];
    this.dummyListOfSelectedState = [];
    this.dummyListOfSelectedCity = [];
    this.dummyListOfSelcetedCategoryNames = [];
    this.dummyListOfSelcetedSubCategoryNames = [];
    this.dummyListOfSelcetedStatus = [];
    this.filterFlag = open;
    this.selectedSort = '';
    this.dummySelectedSort = ''; 
  }
  filterOpen() {
    this.listOfSelectedCategoryNames = this.dummyListOfSelcetedCategoryNames;
    this.listOfSelectedSubCategoryNames = this.dummyListOfSelcetedSubCategoryNames;
    this.listOfSelectedStatus = this.dummyListOfSelcetedStatus;
    this.listOfSelectedState = this.dummyListOfSelectedState;
    this.listOfSelectedCity = this.dummyListOfSelectedCity;
    this.filterFlag = !this.filterFlag;
    if (!this.selectedSort && this.dummySelectedSort) {
      this.selectedSort = this.dummySelectedSort;
    }
  

  }
  filterClose(){
     this.filterFlag = false;
  }

  // clearCatgeoryFromList(){
  //   this.listOfSelectedCategoryNames = [];
  //   this.dummyListOfSelcetedCategoryNames = [];
  //   this.onApplyFilter();
  // }
  clearCategoryFromList(item: string): void {
    this.dummyListOfSelcetedCategoryNames = this.dummyListOfSelcetedCategoryNames
      .filter(cat => cat.toLowerCase() !== item.toLowerCase());
      
    this.listOfSelectedCategoryNames = this.listOfSelectedCategoryNames
      .filter(cat => cat.toLowerCase() !== item.toLowerCase());
  
    this.onApplyFilter();
  }
  clearSubCategoryFromList(item: string): void {
    this.dummyListOfSelcetedSubCategoryNames = this.dummyListOfSelcetedSubCategoryNames
      .filter(subCat => subCat.toLowerCase() !== item.toLowerCase());
      
    this.listOfSelectedSubCategoryNames = this.listOfSelectedSubCategoryNames
      .filter(subCat => subCat.toLowerCase() !== item.toLowerCase());
  
    this.onApplyFilter();
  }
  clearStatusFromList(item: string): void {
    this.dummyListOfSelcetedStatus = this.dummyListOfSelcetedStatus
      .filter(status => status.toLowerCase() !== item.toLowerCase());
      
    this.listOfSelectedStatus = this.listOfSelectedStatus
      .filter(status => status.toLowerCase() !== item.toLowerCase());
  
    this.onApplyFilter();
  }
  clearStateFromList(item: string): void {
    this.dummyListOfSelectedState = this.dummyListOfSelectedState
      .filter(state => state.name.toLowerCase() !== item.toLowerCase());
      
    this.listOfSelectedState = this.listOfSelectedState
      .filter(state => state.name.toLowerCase() !== item.toLowerCase());
    this.onApplyFilter();
  }
  clearCityFromList(item: string): void {
    this.dummyListOfSelectedCity = this.dummyListOfSelectedCity
      .filter(city => city.name.toLowerCase() !== item.toLowerCase());
      
    this.listOfSelectedCity = this.listOfSelectedCity
      .filter(city => city.name.toLowerCase() !== item.toLowerCase());
    this.onApplyFilter();
  }
  clearSort(): void {
    this.dummySelectedSort = '';
    this.selectedSort='';
    this.onApplyFilter(); 
  }
  
  // clearSubCategoryList() {
  //   this.listOfSelectedSubCategoryNames = [];
  //   this.dummyListOfSelcetedSubCategoryNames = [];
  //   this.onApplyFilter();
  // }
  // clearStatusList() {
  //   this.listOfSelectedStatus = [];
  //   this.dummyListOfSelcetedStatus = [];
  //   this.onApplyFilter();
  // }
onApplyFilter() {
  this.filterFlag = false;
  this.dummyListOfSelcetedCategoryNames = this.listOfSelectedCategoryNames;
  this.dummyListOfSelcetedSubCategoryNames = this.listOfSelectedSubCategoryNames;
  this.dummyListOfSelcetedStatus = this.listOfSelectedStatus;
  this.dummyListOfSelectedState = this.listOfSelectedState;
  this.dummyListOfSelectedCity = this.listOfSelectedCity;
  this.dummySelectedSort = this.selectedSort;
  const pagination: PaginationParamsForFilter = {
    pageNumber: this.pageNumber - 1, 
    pageSize: this.pageSize,
    searchText: this.searchText,
    category: this.listOfSelectedCategoryNames,       
    subCategory: this.listOfSelectedSubCategoryNames, 
    status: this.listOfSelectedStatus,
    state: this.listOfSelectedState.map(state => state.id),
    city: this.listOfSelectedCity.map(city => city.id),
    sortType: this.selectedSort ? this.selectedSort : null
  };
  this.loading = true;
  const url = `${BASE_URL}/business`;

  this.paginationService.getPaginatedDataForFilter<ResponseObject>(url, pagination)
    .subscribe({
      next: (response) => {
        if (response.status) {
          this.businessListing = response.data;
          this.totalItems = this.businessListing.total;
          this.pageNumber = this.businessListing.pageNumber + 1; // Adjust for 1-indexed
          this.pageSize = this.businessListing.pageSize;
          this.loading = false;
          this.showPagination = !(this.businessListing.total == 0 || this.totalItems <= this.pageSize);
        } else {
          this.loading = false;
        }
      },
      error: (err) => {
        console.error(err);
        this.error = 'Failed to load business data.';
        this.loading = false;
      }
    });

  } 

  loadStates(): void {
    this.http.get<ResponseObject>(`${BASE_URL}/address/state`)
      .subscribe({
        next: (response) => {
          if (response.status) {
            this.listOfState = response.data;
          }
          else {
          }
        }
        // ,

      });
  }

  //handle state selecction in  filterr
  onStateChange(selectedStates: StateList[]) {
    const stateIds = selectedStates.map(state => state.id);
    this.fetchCitiesByStateIds(stateIds); 
    }
    fetchCitiesByStateIds(stateIds: number[]) {
      this.addressService.getCitiesByStateIds(stateIds).subscribe({
        next: (response) => {
          if (response.status) {
            this.listOfCity = response.data;
          } else {
            alert('Backend Error: ' + response.message);
          }
        },
        error: (err) => {
          alert('Network Error: Could not fetch cities');
          console.error(err);
        }
      });
    }
// suggested busienss

// suggestedBusinessListing: BusinessListingResponse = {
    suggestedBusinessButtonClicked() {
      this.showSuggestedBusiness = !this.showSuggestedBusiness;
      if (this.showSuggestedBusiness) {
        this.fetchSuggestedBusinesses();
      }
      else{
        this.fetchBusinessList();
      }
    }
    suggestedBusinessListing!: SuggestedBusinessListingResponse;
    fetchSuggestedBusinesses() {
      const pagination: PaginationParamsForFilter = {
        pageNumber: this.pageNumber - 1,
        pageSize: this.pageSize,
        sortType: ''
      };
      this.loading = true;
      const url = `${BASE_URL}/suggested/business`;
      this.paginationService.getPaginatedDataForFilter<ResponseObject>(url, pagination)
    .subscribe({
      next: (response) => {
        if (response.status) {
          this.suggestedBusinessListing = response.data;
          this.businessListing.totalBusiness = this.suggestedBusinessListing.totalBusiness;
          this.businessListing.activeBusiness = this.suggestedBusinessListing.activeBusiness;
          this.businessListing.inactiveBusiness = this.suggestedBusinessListing.inactiveBusiness;
          this.businessListing.suggestedBusiness = this.suggestedBusinessListing.suggestedBusiness;
          this.totalItems = this.suggestedBusinessListing.total;
          this.pageNumber = this.suggestedBusinessListing.pageNumber + 1;
          this.pageSize = this.suggestedBusinessListing.pageSize;
          this.showPagination = !(this.totalItems == 0 || this.totalItems <= this.pageSize);
          this.loading = false;
        } else {
          this.loading = false;
        }
      },
      error: (err) => {
        console.error(err);
        this.error = 'Failed to load business data.';
        this.loading = false;
      }
    });
    }
    toggleBusinessTab(flag: boolean) {
      this.showListYourBusiness=false;
      this.showSuggestedBusiness = flag;
      // If the suggested business tab is clicked, pass FALSE because the suggestedBusinessButtonClicked() method will toggle the state of showSuggestedBusiness
      // If the business tab is clicked, pass TRUE to fetch the business list
      if(this.showSuggestedBusiness) {
        //true : Registered businessss
        this.totalItems = this.businessListing?.total ?? 0;
        this.pageNumber = (this.businessListing?.pageNumber ?? 0) + 1;
        this.pageSize = this.businessListing?.pageSize ?? 10;
      }else{
        //false : Suggested business
        this.totalItems = this.suggestedBusinessListing?.total ?? 0;
        this.pageNumber = (this.suggestedBusinessListing?.pageNumber ?? 0) + 1;
        this.pageSize = this.suggestedBusinessListing?.pageSize ?? 10;
      }
      this.suggestedBusinessButtonClicked();
      }

      // handel NO business found div for both tables (registered business and suggested business)
      // getCurrentTableLength(): number {
      //   return this.showSuggestedBusiness
      //     ? this.suggestedBusinessListing?.suggestedBusinesses?.length || 0
      //     : this.businessListing?.businessList?.length || 0;
      // }

      getCurrentTableLength(): number {
        if (this.showSuggestedBusiness) {
          return this.suggestedBusinessListing?.suggestedBusinesses?.length || 0;
        } else if (this.showListYourBusiness) {
          return this.enquiryListing?.length || 0;
        } else {
          return this.businessListing?.businessList?.length || 0;
        }
      }
      

      goToAddBusiness(business: SuggestedBusinessResponse) {
        this.router.navigate([Routes.ADD_BUSINESS],{
          state : {
            name: business.name,
            source: 'suggested',
            category: business.categoryId,
            subcategory: business.subcategoryId,
          }
        })
        }

        goToAddBusinessFromEnquiry(enquiry: EnquiryResponse): void {
          this.router.navigate([Routes.ADD_BUSINESS], {
            state: {
              name: enquiry.businessName,
              source: 'enquiry',
              enquiryUuid: enquiry.uuid,
              address: enquiry.address,
              city: enquiry.city,
              stateName: enquiry.state,
              ownerName: enquiry.ownerName,
              phone: enquiry.phoneNumber,
              email: enquiry.email,
              websiteUrl: enquiry.websiteUrl,
              description: enquiry.description
            }
          });
        }

        selectedSuggestedBusiness: SuggestedBusinessResponse | null = null;

        //modal for discarding the suggested business
        openDiscardModal(business: SuggestedBusinessResponse, modalRef: TemplateRef<any>): void {
          this.selectedSuggestedBusiness = business;
          this.modalService.open(modalRef, { centered: true });
        }
        selectedEnquiredBusiness: EnquiryResponse | null=null;
        openDiscardModalForEnquiredBusiness(business: EnquiryResponse, modalRef: TemplateRef<any>): void {
          this.selectedEnquiredBusiness = business;
          this.modalService.open(modalRef, { centered: true });
        }
        confirmDiscard(modal: any): void {
          const body = {
            name: this.selectedSuggestedBusiness?.name,
            categoryId: this.selectedSuggestedBusiness?.categoryId,
            subCategoryId: this.selectedSuggestedBusiness?.subcategoryId,
          };
      
          this.http.post<ResponseObject>(`${BASE_URL}/suggested/discard`, body).subscribe({
            next: (response) => {
              modal.close();
              if (response.status) {
                this.fetchSuggestedBusinesses(); // Refresh the list
              } else {
                console.warn("Discard failed:", response.message);
                this.fetchSuggestedBusinesses(); // Still refresh just in case
              }
            },
            error: (err) => {
              console.error('Failed to discard business', err);
              modal.close();
            }
          });
        }
      

// EXCEL IMPORT FOR BULKDATA
invalidRows: any[]=[];
showFileImput: boolean = false;
readonly MAX_SIZE_MB = 5;
excelErrorMessage: string | null = null;
excelSuccessMessage: string | null = null;
errorExcelBlob: Blob | null = null;
selectedFile: File | null = null;
isExcelValid: boolean = false;
isSubmitting: boolean = false;
showFileImputInModal = true;
showClickHere: boolean = true;
//vertical progress
validatingFile : boolean = false;
showSteps : boolean = false;
showFileValid:boolean = false;
showProgress: boolean = false;
showImported: boolean = false;
reuploadFile = false;
errorWhileImporting: boolean = false;
fileImportedSuccessfully: boolean = false;
showImportButton: boolean = false;
showErrorExcel: boolean = false;
openImportModal(content: any) {
  this.resetImportModal();
  this.modalService.open(content, {
    centered: true
  });
}


async onFileChange(event: any) {
  const file = event.target.files[0];
  this.excelErrorMessage = null;
  this.errorExcelBlob = null;
  this.excelSuccessMessage = null;
  this.selectedFile = file;
  this.isExcelValid = false;
  this.invalidRows = [];
  this.showClickHere = true;
  this.showSteps = true;
  this.validatingFile = true;
  this.showFileValid = true
  this.isSubmitting = false;
  this.showProgress = false;
  this.errorWhileImporting = false;
  this.fileImportedSuccessfully = false;

  if (!file) return;

  const allowedExtensions = /(\.xlsx|\.xls)$/i;
  if (!allowedExtensions.exec(file.name)) {
    this.showSteps = false;
    this.showClickHere = false;
    this.showFileImputInModal = true;
    this.excelErrorMessage = "Only .xlsx or .xls files are allowed.";
    return;
  }

  // Check file size
  const fileSizeMB = file.size / (1024 * 1024);
  if (fileSizeMB > this.MAX_SIZE_MB) {
    this.showSteps = false;
    this.showClickHere = false;
    this.showFileImputInModal = true;
    this.excelErrorMessage = `File size exceeds ${this.MAX_SIZE_MB} MB limit. Please upload a smaller file.`;
    return;
  }
  const reader: FileReader = new FileReader();
  reader.onload = async (e: any) => {
    const data = e.target.result;
    const workbook = XLSX.read(data, { type: 'binary' });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const json = XLSX.utils.sheet_to_json(sheet, { defval: "" });

    const headers = this.extractHeaders(sheet);

    // Validate headers
    if (!this.validateHeaders(headers)) {
    this.showSteps = false;
    this.showClickHere = false;
    this.showFileImputInModal = true;
    this.excelErrorMessage = "Invalid headers. Please ensure the file has the correct columns.";
    return;}

    // Validate rows for mandatory fields
    this.invalidRows = this.validateMandatoryFields(json);
    if (this.invalidRows.length > 0) {
      this.showSteps = false;
    this.showClickHere = true;
    this.showFileImputInModal = true;
      this.excelErrorMessage = `${this.invalidRows.length} rows have missing mandatory fields.`;
      // this.showFileImput = false;
     this.errorExcelBlob = this.generateErrorExcelBlob(); // 👈 Generate error file blob
    } else {
      // this.validatingFile = false;
      setTimeout(() => {
        this.validatingFile = false; // End validating after 3 seconds
      }, 3000);
      this.isExcelValid = true;
      this.showFileValid = true;
      this.excelErrorMessage = null;
      this.showClickHere = false;
      this.errorExcelBlob = null;
      this.invalidRows = []; // Reset invalid rows
      this.showFileImputInModal = false;
      this.showSteps = true;
      this.showImportButton = true;
      this.showImportButton = true;
      this.excelSuccessMessage = "All rows are valid. Submit the file to start importing!";
    }
  };
  this.showFileImput = false;
  reader.readAsBinaryString(file);
}

extractHeaders(sheet: XLSX.WorkSheet): string[] {
  const range = XLSX.utils.decode_range(sheet['!ref'] || '');
  const headers: string[] = [];

  for (let C = range.s.c; C <= range.e.c; ++C) {
    const cellAddress = { c: C, r: 0 };
    const cellRef = XLSX.utils.encode_cell(cellAddress);
    const cell = sheet[cellRef];
    headers.push(cell?.v?.trim() || '');
  }

  return headers;
}

validateHeaders(headers: string[]): boolean {
  const isExactMatch = headers.length === EXPECTED_HEADERS.length &&
    headers.every((header, index) => header === EXPECTED_HEADERS[index]);

  if (!isExactMatch) {
    // alert("Invalid headers. Ensure all expected columns are present in the correct order.");
    return false;
  }
  return true;
}

validateMandatoryFields(data: any[]): any[] {
  const errors: any[] = [];

  data.forEach((row, index) => {
    const missingFields = MANDATORY_COLUMNS.filter(col => !row[col] || row[col].toString().trim() === "");

    if (missingFields.length > 0) {
      errors.push({
        rowNumber: index + 2, // +2 because headers are on row 1
        missingFields,
        originalRow: row
      });
    }
  });
  return errors;
}
exportInvalidRows() {
  this.showFileImput = true;
}
exportToExcel() {
  const exportData = this.invalidRows.map(row => ({
    RowNumber: row.rowNumber,
    MissingFields: row.missingFields.join(', '),
    ...row.originalRow
  }));

  const worksheet = XLSX.utils.json_to_sheet(exportData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Errors');

  XLSX.writeFile(workbook, 'Invalid_Rows.xlsx');
}

//excel export
exportTemplate() {
  this.isExporting = true;
  const url = `${BASE_URL}/export`;
  this.http.get(url, {
    responseType: 'blob'
  }).subscribe({
    next: (blob: Blob) => {
      const file = new Blob([blob], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      });
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(file);
      link.download = 'business_import_template.xlsx';
      link.click();
      window.URL.revokeObjectURL(link.href);
    },
    error: (err) => {
      this.isExporting = false;
      console.error('Export failed', err);
      alert('Export failed. Please try again.');
    },
    complete: () => {
      this.isExporting = false;
    }
  });
}
generateErrorExcelBlob(): Blob {
  const exportData = this.invalidRows.map(row => ({
    RowNumber: row.rowNumber,
    MissingFields: row.missingFields.join(', '),
    ...row.originalRow
  }));

  const worksheet = XLSX.utils.json_to_sheet(exportData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Errors');

  const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  return new Blob([excelBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  });
}

downloadErrorExcel() {
  if (!this.errorExcelBlob) return;
  const url = window.URL.createObjectURL(this.errorExcelBlob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Invalid_Rows.xlsx';
  a.click();
  window.URL.revokeObjectURL(url);
  
  setTimeout(() => {
    window.location.reload();
  }, 1000); 
}
async submitImportedFile() {
  this.isSubmitting = false;
  this.showProgress =  false;
  this.errorWhileImporting = false;
  this.showImportButton =true;
 

  
  if (!this.selectedFile || !this.isExcelValid) return;
 
  const file = this.selectedFile;
  this.isSubmitting = true;

  this.isSubmitting = true;
  this.showProgress = true;

  try {
    //   // Upload to Firebase
      const result = await this.firebaseStorageService.uploadExcelFile(file);
      const url = `${BASE_URL}/import/business/url`;

   var uuid = uuidv4();
     localStorage.setItem("business_listing_firebase_count_id",uuid);
      const body = {
        fileUrl: result.downloadUrl,
        // filePath: result.path
        uniqueId: uuid
      };
        this.getUploadStatusFromFirebase();
      this.http.post(url, body, { responseType: 'blob' }).subscribe({
        // next: (blob: Blob) => this.handleBackendResponse(blob),
        error: (err) => {
          this.showFileImputInModal = false;
          this.showSteps = true;
          // this.excelErrorMessage = "Server Error: File failed to upload on server.";
          this.isSubmitting = false;
          this.showProgress = false;
          this.reuploadFile = true;
          this.errorWhileImporting = true;
        }
      });
    } catch (err) {
      console.error("Error during upload:", err);
      this.showFileImputInModal = false;
          this.showSteps = true;
          this.isSubmitting = false;
          this.showProgress = false;
          this.reuploadFile = true;
          this.errorWhileImporting = true;
      return;
    }

// If you want to send the file directly to the backend
      // Upload directly as multipart
      // const formData = new FormData();
      // formData.append('file', file);
      // const url = `${BASE_URL}/import/business/file`;

      // this.http.post(url, formData, { responseType: 'blob' }).subscribe({
      //   next: (blob: Blob) => this.handleBackendResponse(blob),
      //   error: (err) => {
      //     this.showFileImputInModal = true;
      //     this.excelErrorMessage = "Backend error: " + err.message;
      //     this.isSubmitting = false;
      //   }
      // });
      // this.handleBackendResponse(new Blob()); // Placeholder for actual backend response handling
// return;
  
}

handleBackendResponse(blob: Blob) {
  this.isSubmitting = false;
  if (blob && blob.size > 0) {
    this.excelSuccessMessage = null;
    this.showClickHere = true;
    // this.excelErrorMessage = "Some businesses failed to import.";
    this.errorExcelBlob = blob;
    this.showErrorExcel = true;
    //for first check point
    this.isExcelValid = true;
    this.showFileValid = true;
    this.validatingFile = false;
    // for second check point
    this.fileImportedSuccessfully = true;
    this.isSubmitting = false;
    this.showProgress = false;
    this.showImportButton = false;
    this.reuploadFile = true;
    // this.firebaseStorageService.uploadErrorExcelToFirebase(blob);
    
  } else {
    this.showFileImputInModal = false;
    this.showSteps = true;
    // this.excelSuccessMessage = "All businesses imported successfully!";
    this.excelErrorMessage = null;
    this.errorExcelBlob = null;
    this.isExcelValid = false;
    this.showFileImputInModal = false;
    this.showSteps = true;
    this.isExcelValid = true;
    this.showFileValid = true;
    this.validatingFile = false;
    this.fileImportedSuccessfully = true;
    this.isSubmitting = false;
    this.showProgress = false;
    this.reuploadFile = false;
    this.showImportButton = false;
    setTimeout(() => {
      window.location.reload();
    }, 1000); // Optional: slight delay for user to see success message
  
    // reload business listing.
  }
}
resetImportModal() {
    this.excelSuccessMessage = null;
    this.errorExcelBlob = null;
    this.selectedFile = null;
    this.isExcelValid = false;
    this.isSubmitting = false;
    this.showFileImputInModal = true;
    this.showClickHere = true;
  
    // Vertical progress UI
    this.validatingFile = false;
    this.showSteps = false;
    this.showFileValid = false;
    this.showProgress = false;
    this.showImported = false;
    this.reuploadFile = false;
    this.errorWhileImporting = false;
    this.fileImportedSuccessfully = false;
    this.showImportButton = false;
    this.showErrorExcel = false;
  }

  showListYourBusiness:boolean=false;
  showEnquiredBusiness(){
    this.showSuggestedBusiness=false;
    this.showListYourBusiness=!this.showListYourBusiness;
    if(this.showListYourBusiness){
      this.fetchEnquiryBusiness();
    }else{
      this.fetchBusinessList();
    }
  }
  enquiryListing!: EnquiryResponse[];
  enquiryPageNumber: number=1;
  enquiryPageSize: number=10;
  fetchEnquiryBusiness(): void {
    this.loading = true;
    this.http.get<ResponseObject>(`${BASE_URL}/enquiry/get-list`, {
      params: {
        pageNumber: this.enquiryPageNumber,
        pageSize: this.enquiryPageSize
      }
    }).subscribe({
      next: (res) => {
        // this.enquiryListing = {
        //   list: res.object,
        //   total: res.totalItems,
        //   pageNumber: this.pageNumber - 1,
        //   pageSize: this.pageSize
        // };
        this.enquiryListing=res.data;
        this.totalItems=res.totalItems;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }
  

  firebaseCountStatus:any=0;
  firebaseCount:any=0;
  errorFileUrl:any="";
  getUploadStatusFromFirebase() {
    var uniqueId= localStorage.getItem('business_listing_firebase_count_id');
    this.db.object( "/upload_count/bulk_action_id_"+ uniqueId).valueChanges()
      .subscribe(res => {
        var respObject: { status: any, count: any, url:any } = { status: "", count: 0, url:""};
        //@ts-ignore
        if (res != undefined && res != null) {
          //@ts-ignore
          respObject = res;
        }
        this.firebaseCountStatus = respObject.status;
        this.firebaseCount =respObject.count;

        if (res!=null && this.firebaseCountStatus == 'UPLOADED') {
          // this._data.showBulkActionToast("Imported Successfully","success");
                    this.handleBackendResponseNew(true);
        }
        if (res!=null && this.firebaseCountStatus == 'FAILED') {
          this.errorFileUrl =respObject.url;
          this.handleBackendResponseNew(false);
          // this._data.showBulkActionToast("Importing products ","processing");
        }
      });
  }


  handleBackendResponseNew(flag:any) {
  this.isSubmitting = false;
  if (!flag) {
    this.excelSuccessMessage = null;
    this.showClickHere = true;
    // this.excelErrorMessage = "Some businesses failed to import.";
    // this.errorExcelBlob = blob;
    this.showErrorExcel = true;
    //for first check point
    this.isExcelValid = true;
    this.showFileValid = true;
    this.validatingFile = false;
    // for second check point
    this.fileImportedSuccessfully = false;
    this.isSubmitting = false;
    this.showProgress = false;
    this.showImportButton = false;
    this.reuploadFile = true;
    // this.firebaseStorageService.uploadErrorExcelToFirebase(blob);
    
  } else {
    this.showFileImputInModal = false;
    this.showSteps = true;
    // this.excelSuccessMessage = "All businesses imported successfully!";
    this.excelErrorMessage = null;
    this.errorExcelBlob = null;
    this.isExcelValid = false;
    this.showFileImputInModal = false;
    this.showSteps = true;
    this.isExcelValid = true;
    this.showFileValid = true;
    this.validatingFile = false;
    this.fileImportedSuccessfully = true;
    this.isSubmitting = false;
    this.showProgress = false;
    this.reuploadFile = false;
    this.showImportButton = false;
    setTimeout(() => {
      window.location.reload();
    }, 1000); // Optional: slight delay for user to see success message
  
    // reload business listing.
  }
}

/**
 * Export Business Data
 */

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
    category: number[];
    subcategory: number[];
    stateList: string[];
    cityList: string[];
    pincodeList: string[];
  } = {
    dateRange: [],
    category: [],
    subcategory: [],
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
 
  

  onExportClick(): void {
  this.sendingOtp = true;
  this.modalStep = 1;
  this.businessService.sendOtpToAdmin().subscribe({
    next: res => {
      console.log("response",res);
      
      this.sendingOtp = false;
      if (res.status) {
        // this.modalStep = 1;
        // this.alertService.showAlert('success','OTP sent to admin email successfully.');
        this.startTimer();
      }
      else{
        this.otpError = res?.message || 'Failed to send OTP. Please try again.';
      }
    },
    error: (err) => {
      this.sendingOtp = false;
      this.otpError = err?.error?.message || 'Error Occured while sending OTP . Please try again.';
    }
  });
}

onOtpChange(value: string, index: number): void {
  if (!/^\d*$/.test(value)) return; 
  this.otpArray[index] = value;
  const next = document.querySelector<HTMLInputElement>(`input[data-idx="${index + 1}"]`);
  if (value && next) {
    next.focus();
  }
}

// onOtpKeydown(event: KeyboardEvent, index: number): void {
//   const key = event.key;
//   // Allow: Backspace, Tab, Arrow keys
//   if (['Backspace', 'Tab', 'ArrowLeft', 'ArrowRight'].includes(key)) return;
//   // Block non-numeric keys
//   if (!/^\d$/.test(key)) {
//     event.preventDefault();
//     return;
//   }
//   // Backspace logic
//   if (key === 'Backspace' && !this.otpArray[index]) {
//     const prev = document.querySelector<HTMLInputElement>(`input[data-idx="${index - 1}"]`);
//     if (prev) prev.focus();
//   }
// }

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
        this.modalStep = 2;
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

resetModalFilters(): void {
  this.otp = '';
  this.otpArray= ['', '', '', '', '', ''];
  this.otpError = '';
  this.filters = {
    dateRange: [],
    category: [],
    subcategory: [],
    stateList: [],
    cityList: [],
    pincodeList: []
  };
  this.listOfSelectedCity = [];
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
    category: [],
    subcategory: [],
    stateList: [],
    cityList: [],
    pincodeList: []
  };
  this.listOfSelectedCity = [];
  clearInterval(this.intervalRef);
}

onChangingCategory(selectedCategoryIds: number[]): void {
  console.log('Selected Category IDs:', selectedCategoryIds);
  const selectedSubcategories = this.categories
    .filter(cat => selectedCategoryIds.includes(cat.id))
    .flatMap(cat => cat.subCategories);

    console.log('Filtered Subcategories:', selectedSubcategories);

  this.subCategories = selectedSubcategories;

  // Remove any subcategory selections that no longer exist
  this.filters.subcategory = this.filters.subcategory.filter(
    subId => this.subCategories.some(sub => sub.id === subId)
  );
  console.log('Filtered Subcategory IDs after cleanup:', this.filters.subcategory);
}

onChangingState(selectedStateNames: string[]): void {
  this.filters.stateList = selectedStateNames;

  // Convert selected names to their corresponding IDs
  const stateIds = this.listOfState
    .filter(state => selectedStateNames.includes(state.name))
    .map(state => state.id);

  console.log('Selected State Names:', selectedStateNames);
  console.log('Resolved State IDs:', stateIds);

  this.fetchCitiesByStateIds(stateIds);
}

// getSubcategoryLabel(sub: any): string {
//   const parentCategory = this.categories.find(cat => cat.id === sub.parentCategoryId);
//   return parentCategory ? `${parentCategory.name} - ${sub.name}` : sub.name;
// }

getSubcategoryLabel(sub: any): string {
  const parentCategory = this.categories.find(cat => cat.id === sub.parentCategoryId);
  return `${sub.name} - ${parentCategory?.name }`;
}


// addPincode(): void {
//   const trimmed = this.newPincode.trim();
//   if (trimmed && !this.filters.pincodeList.includes(trimmed)) {
//     this.filters.pincodeList.push(trimmed);
//   }
//   this.newPincode = '';
// }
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


removePincode(index: number): void {
  this.filters.pincodeList.splice(index, 1);
}



exportErrorMessage: string | null = null;

submitExportFilters(): void {
  // if (!this.filters.dateRange || this.filters.dateRange.length !== 2) {
  //   alert('Please select a valid date range.');
  //   return;
  // }

  const [start, end] = this.filters.dateRange;
  const payload = {
    startDate: start ? format(new Date(start), 'yyyy-MM-dd') : null,
    endDate: end ? format(new Date(end), 'yyyy-MM-dd') : null,
    categoryIds: this.filters.category.length ? this.filters.category : null,
    subCategoryIds: this.filters.subcategory.length ? this.filters.subcategory : null,
    stateList: this.filters.stateList.length ? this.filters.stateList : null,
    cityList: this.listOfSelectedCity.length
      ? this.listOfSelectedCity.map(city => city.name)
      : null,
    pincodeList: this.filters.pincodeList.length ? this.filters.pincodeList : null
  };

  this.isExporting = true;

  this.http.post(`${BASE_URL}/export`, payload, {
    responseType: 'blob'
  }).subscribe({
    next: (blob: Blob) => {
      const file = new Blob([blob], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      });
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(file);
      link.download = 'business_data.xlsx'; 
      link.click();
      window.URL.revokeObjectURL(link.href);
      this.resetModalFilters();
    },
    error: (err) => {
      console.error('Export failed:', err);
      this.exportErrorMessage = 'Failed to export data. Please try again.';
      this.isExporting = false;
      
    },
    complete: () => {
      this.isExporting = false;
    }
  });
}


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

allowOnlyNumbers(event: KeyboardEvent): void {
  const charCode = event.charCode;

  // Allow only digits (0–9)
  if (charCode < 48 || charCode > 57) {
    event.preventDefault();
  }
}

selectedSort: 'TOP' | 'LOW' | '' = '';














}
  

