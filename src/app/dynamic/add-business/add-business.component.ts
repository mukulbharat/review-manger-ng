import { HttpClient } from '@angular/common/http';
import { AfterViewInit, Component, ElementRef, NgZone, OnInit, ViewChild } from '@angular/core';
import { NgForm } from '@angular/forms';
import { ResponseObject } from 'src/app/constants/ResponseObject';
import { BASE_URL, Routes } from 'src/app/constants/Routes';
import { Router } from '@angular/router';
import { BusinessRequest, MediaObject, PlatformRating } from 'src/app/models/BusinessRequest';
import { ActivatedRoute } from '@angular/router';
import { BusinessHours } from 'src/app/models/BusinessHours';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { CategoryService } from 'src/app/services/category.service';
import { CategoryObject } from 'src/app/models/CategoryObject';
import { SubCategoryObject } from 'src/app/models/SubCategoryObject';
import { AmenityRequest, AmenityWithId } from 'src/app/models/AmenityRequest';
import { AmenityService } from 'src/app/services/amenity.service';
import { StateList } from 'src/app/models/AddressInfo';
import { FirebaseStorageService } from 'src/app/services/firebase-storage.service';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { AccessModule } from 'src/app/models/AccessModel';
import { AuthService } from 'src/app/services/auth.service';
import { DataService } from 'src/app/services/data.service';
import { BusinessService } from 'src/app/services/business.service';

@Component({
  selector: 'app-add-business',
  templateUrl: './add-business.component.html',
  styleUrls: ['./add-business.component.css']
})
export class AddBusinessComponent implements OnInit , AfterViewInit{
showBusinessInfoError: boolean =  false;
addingEnquiredBusiness: boolean = false;
enquiryUuid: string='';
incompleteFields: string[] = [];

  constructor(private http: HttpClient,
    private router: Router, private route: ActivatedRoute, private notification: NzNotificationService,
    private categoryService: CategoryService, private aminityService: AmenityService , private firebaseStorageService: FirebaseStorageService ,
    private ngZone: NgZone , public auth: AuthService, private businessService: BusinessService) {
      // handel the case when redirected from business listing page , for suggested business.
      // const state = this.router.getCurrentNavigation()?.extras.state as {
      //   name: string;
      //   category: string;
      //   subcategory: string;
      // };
  
      // if (state) {
      //   this.addingSuggestedBusiness = true; // Set the flag to true
      //   this.business.name = state.name;
      //   this.business.categoryId = state.category;
      //   // setting state for discard suggestion request
      //   this.suggestedBusinessName = state.name;
      //   this.suggestedBusinessCategory = state.category;
      //   this.suggestedBusinessSubCategory = state.subcategory;
      //   if (!this.categories) {
      //     this.loadCategories(() => {
      //       const selectedCategory = this.categories.find(cat => cat.id == +this.business.categoryId);
      //       this.subCategories = selectedCategory ? selectedCategory.subCategories : [];
      //     });
      //   } else {
      //     const selectedCategory = this.categories.find(cat => cat.id == +this.business.categoryId);
      //     this.subCategories = selectedCategory ? selectedCategory.subCategories : [];
      //   }
      //   this.business.subCategoryId = state.subcategory;
      // }

      const state = this.router.getCurrentNavigation()?.extras.state as any;

if (state) {
  this.addingSuggestedBusiness = state.source === 'suggested';
  this.addingEnquiredBusiness = state.source === 'enquiry';

  if(this.addingSuggestedBusiness){
  this.business.name = state.name;
  this.business.categoryId = state.category;
  this.business.subCategoryId = state.subcategory;
  }

  if (!this.categories) {
    this.loadCategories(() => {
      const selectedCategory = this.categories.find(cat => cat.id == +this.business.categoryId);
      this.subCategories = selectedCategory ? selectedCategory.subCategories : [];
    });
  } else {
    const selectedCategory = this.categories.find(cat => cat.id == +this.business.categoryId);
    this.subCategories = selectedCategory ? selectedCategory.subCategories : [];
  }

  if (this.addingSuggestedBusiness) {
    this.suggestedBusinessName = state.name;
    this.suggestedBusinessCategory = state.category;
    this.suggestedBusinessSubCategory = state.subcategory;
  }

  if (this.addingEnquiredBusiness) {
    this.enquiryUuid = state.enquiryUuid;
    this.business.addressInfo.address = state.address;
    this.business.addressInfo.city = state.city;
    this.business.addressInfo.state = state.stateName;
    this.business.name = state.name;
    this.business.ownerName = state.ownerName;
    this.business.ownerPhoneNumber = state.phone;
    this.business.ownerEmail = state.email;
    this.business.description = state.description;
    this.business.websiteUrl = state.websiteUrl;
  }
}
     }

  access: AccessModule | null = null; //for access control
  canRead(): boolean {
    return !!this.access?.rx;
  }
  canWrite(): boolean {
    return !!this.access?.wx;
  }
  originalPanCard: string | null=null;
  originalAadharCard: string | null=null;
  originalLegalName: string | null=null;
  originalGstIn: string | null=null;
  originalCinNumber: string | null=null;
    ngOnInit(): void {
      //for access control
      const currentPath: string = this.route.snapshot.routeConfig?.path || '';
      this.auth.getAccessModuleForCurrentRoute(currentPath).subscribe(module => {
      this.access = module;
      });

      
      //debounce for address input
      this.addressChangeSubject.pipe(
        debounceTime(1000),
        distinctUntilChanged()
      ).subscribe((newAddress) => {
          this.getLongitudeAndLatitudeFromAddress(newAddress);
      });

      this.loadStates();
      const uuid = this.route.snapshot.paramMap.get('uuid');
      // this.loadCategories();
     this.noAmenities = false;
      if(!uuid){
      this.aminityService.getAllAmenitiesWithId().subscribe({
        next: (response) => {
          if (response.status) {
            this.amenities = response.data;
            this.business.amenities = response.data;
            if (this.amenities.length == 0) {
              this.noAmenities = true;
            }
          } else {
            this.noAmenities = true;
          }
        }
      });}
      
      if (uuid) {
        this.loading = true;
        this.uuidPresent = true;
        this.uuid = uuid;
        this.loadCategories(() => {
          this.loadBusiness(uuid);
        });
        // this.loadBusiness(uuid);
        this.incompleteFields = this.businessService.getIncompleteFields();
      }else {
        this.loadCategories();
      }
    }

  @ViewChild('addressInput', { static: false }) addressInput!: ElementRef;

  ngAfterViewInit(): void {
    
    this.initGoogleAutocomplete();
  }
  
  editorConfig = {
    editable: true,
    spellcheck: true,
    sanitize: true,
    height: '15rem',
    minHeight: '5rem',
    placeholder: 'Enter Business description...',
    translate: 'no',
    defaultParagraphSeparator: 'p',
    defaultFontName: 'Arial',
    toolbarHiddenButtons: [['insertImage', 'insertVideo' , 'textColor' , 'backgroundColor','customClasses']]
  };

changePage() {
  if(this.auth.isAdmin()){
this.router.navigate([Routes.BUSINESS_LISTING]);
}
if(this.auth.isBusiness())
{
  this.router.navigate([Routes.BUSINESS_DASHBOARD]);
}
}


  formSaving: boolean = false;
  uuidPresent: boolean = false;
  uuid: string | null = null;

  loading: boolean = false; // for loading businesss

  businessHours: BusinessHours[] = Array.from({ length: 7 }, (_, index) => ({
    day: index,
    dayName: this.getDayName(index),
    openAt: '',
    closeAt: '',
    isClosed: false
  }));

  getDayName(day: number): string {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[day];
  }

  categories!: CategoryObject[]; // List of categories with subcategories.
  subCategories!: SubCategoryObject[]; // List of subcategories for the selected category.
  amenities!: AmenityWithId[]; // List of amenities with IDs , helps in reseting the liist.


  // this is the object that will be sent to the backend (Business Request)
  business: BusinessRequest = {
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
      latitude: undefined, // Optional, if available
      longitude: undefined // Optional, if available
    },
    businessHours: this.businessHours,
    ownerName: '',
    ownerEmail: '',
    ownerPhoneNumber: '',
    cinNumber: '',
    taxId: '',
    registrationDate: '',
    categoryId: '',
    subCategoryId: '',
    mediaFilePaths: [] as string[],
    amenities: [] as AmenityWithId[],
    tags: [] as string[],
    logoUrl: '' ,
    logoPath: '',
    coverImageUrl: '',
    coverPath: '',
    brandName: '', // Brand name of the business
    websiteUrl: '',
    externalLink: '',
    platformRatings: [] as PlatformRating[],
    newFiles: [], // Optional new files to be uploaded
    legalBusinessName:'', 
    aadhaarCard: '',
    panCard: ''
  };

   
  newTag: string = ''; // this will hold the tag name 
  googleRating: number | null= null; // this will hold the google rating of the business

  // this is the object that will be used to show the validation errors
  validationErrors: { [key: string]: string } = {};

  stateList!: StateList[];
  cities!: string[];

  // for craeting new amenity
  createAmenity: AmenityRequest = {
    name: '',
    description: ''
  };
  
  noAmenities: boolean = false;
  private addressChangeSubject = new Subject<string>(); //debounce for address input.

  //flag for request cooming from add-suggested business  + suggested business state (name, category, subcategory)
  addingSuggestedBusiness: boolean = false;
  suggestedBusinessName: string = '';
  suggestedBusinessCategory: string = '';
  suggestedBusinessSubCategory: string = '';

  loadCategories(afterLoad?: () => void): void {
    this.categoryService.getAllCategoriesWithSubCategories().subscribe({
      next: (response) => {
        this.categories = response;
        if (afterLoad) afterLoad(); // invoke the callback
      },
      error: (err) => {
        console.error('Error fetching categories:');
      }
    });
  }

  onCategoryChange(categoryId: number): void {
    // Find the selected category based on the selected category ID.
    const selectedCategory = this.categories.find(cat => cat.id == categoryId);
    this.business.subCategoryId = '';
    // If a category is selected, set the subCategories to the selected category's subCategories.
    this.subCategories = selectedCategory ? selectedCategory.subCategories : [];

  }
  loadBusiness(uuid: string): void {
    const url = `${BASE_URL}/business/${uuid}`;
    this.loading = true;
    this.noAmenities = false;
    this.http.get<ResponseObject>(url).subscribe({
      next: (response) => {
        if (response.status) {
          this.loading = false;
          this.business = response.data;
                this.originalAadharCard=this.business.aadhaarCard;
                this.originalGstIn=this.business.taxId;
                this.originalLegalName=this.business.legalBusinessName;
                this.originalPanCard=this.business.panCard;
                this.originalCinNumber=this.business.cinNumber;
          this.amenities = this.business.amenities;
          if( this.business.platformRatings && this.business.platformRatings.length > 0) {
            const googleRating = this.business.platformRatings.find(rating => rating.platformName === 'GOOGLE');
            if (googleRating) {
              this.googleRating = googleRating.platformRating;
            } else {
              this.googleRating = null; // No Google rating found
            }
          }
          if (this.amenities.length == 0) {
            this.noAmenities = true;
          }
          if(this.business.mediaFilePaths === null || this.business.mediaFilePaths === undefined) {
            this.business.mediaFilePaths = [];
          }
          this.loadCityForBusiness(this.business.addressInfo.state);
          if (this.business.registrationDate !== 'Not Available') {
            this.business.registrationDate = this.business.registrationDate?.substring(0, 10);
          }
          if (!this.categories) {
            this.loadCategories(() => {
              const selectedCategory = this.categories.find(cat => cat.id == +this.business.categoryId);
              this.subCategories = selectedCategory ? selectedCategory.subCategories : [];
            });
          } else {
            const selectedCategory = this.categories.find(cat => cat.id == +this.business.categoryId);
            this.subCategories = selectedCategory ? selectedCategory.subCategories : [];
          }
        }
        else {
          this.loading = false;
          this.notification.error(
            'Error',
            'Something went wrong',
            {
              nzPlacement: 'bottomRight',
              nzDuration: 3000,
            }
          );
        }
      },
      error: (err) => {
        this.loading = false;
        console.error('Error fetching business:');
        // alert('Failed to load business data.');
      }
    });
  }

  updateBusiness(business: BusinessRequest, uuid: string | null): void {
    this.formSaving = true;
    const url = `${BASE_URL}/business/${uuid}`;
    this.http.put<ResponseObject>(url, business).subscribe({
      next: response => {
        if (response.status) {
          this.formSaving = false;
          this.validationErrors = {};
          this.notification.success('Success', 'Business updated successfully', {
            nzPlacement: 'bottomRight', // 👈 ensures top right
            nzDuration: 3000, // Optional: auto-close after 3s
          });
          this.router.navigate([Routes.BUSINESS_LISTING]);
        }
        else {
          this.formSaving = false;
          if (response.data) {
            this.validationErrors = response.data;
          }
          this.notification.error(
            'Error',
            'Something went wrong',
            {
              nzPlacement: 'bottomRight',
              nzDuration: 3000,
            }
          );
        }
      },
      error: err => {
        this.formSaving = false;
        console.error('Error creating business');
        if (err.error?.data) {
          this.validationErrors = err.error.data;
        }
        this.notification.error(
          'Error',
          'Something went wrong',
          {
            nzPlacement: 'bottomRight',
            nzDuration: 3000,
          }
        );
      }
    });
  }

  // this is the logic for the file upload , without duplicate file names

  // onFileChange(event: any): void {  
  //   const files: FileList = event.target.files;
  //     // Prevent if business.name is empty, null, or just whitespace
  //     if (!this.business.name || this.business.name.trim() === '') {
  //       this.validationErrors['mediaFilePaths'] = 'Please enter a valid business name before uploading images.';
  //       event.target.value = ''; // Clear file input so user can re-upload
  //       return;
  //     }
  //   const addedPaths = new Set(this.business.mediaFilePaths); // existing paths
  //   let hasDuplicate = false;

  //   for (let i = 0; i < files.length; i++) {

  //     const file = files[i];
  //     const filePath = `${this.business.name}/images/${file.name}`;

  //     if (addedPaths.has(filePath)) {
  //       hasDuplicate = true;
  //     } else {
  //       this.business.mediaFilePaths.push(filePath);
  //       addedPaths.add(filePath);
  //     }
  //   }
  //   // Check for duplicates
  //   if (hasDuplicate) {
  //     this.validationErrors['mediaFilePaths'] = 'Duplicate images are not allowed.';
  //   } else {
  //     delete this.validationErrors['mediaFilePaths'];
  //   }
  //   console.log(this.business.mediaFilePaths);
  // }

  // getFileName(filePath: string): string {
  //   // Split the path by '/' and return the last part
  //   return filePath.split('/').pop() || filePath;
  // }

  // commented out because now implemented loader component.

  resetForm(): BusinessRequest {
    return {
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
        latitude: undefined, // Optional, if available
        longitude: undefined // Optional, if available
      },
      businessHours: Array.from({ length: 7 }, (_, index) => ({
        day: index,
        dayName: this.getDayName(index),
        openAt: '',
        closeAt: '',
        isClosed: false
      })),
      ownerName: '',
      ownerEmail: '',
      ownerPhoneNumber: '',
      cinNumber: '',
      taxId: '',
      registrationDate: '',
      categoryId: '',
      subCategoryId: '',
      mediaFilePaths: [] as string[],
      amenities: this.amenities.map(amenity => ({
        id: amenity.id,
        name: amenity.name,
        selected: false // Reset selection
      })),
      tags: [] as string[],
      logoUrl: '' ,
      logoPath: '',
      coverImageUrl: '',
      coverPath: '',
      brandName: '',
      websiteUrl: '',
      externalLink: '',
      platformRatings: [],
      legalBusinessName:'',
      aadhaarCard:'',
      panCard: ''
    };
  }
  onSubmit(form: NgForm): void {
    if (form.invalid) {
      // Mark all fields as touched to trigger validation messages
      Object.values(form.controls).forEach(control => control.markAsTouched());
      this.formSaving = false;
      return;
    }
    if (this.business.addressInfo.latitude === undefined || this.business.addressInfo.longitude === undefined) {
      this.notification.error('Error', 'Google Api failed to fetch the address.',
            {
              nzPlacement: 'bottomRight',
              nzDuration: 3000,
            }
          );
      this.formSaving = false;
      this.business.addressInfo.address = '';
      this.business.addressInfo.city = '';
      this.business.addressInfo.state = '';
      this.business.addressInfo.country = '';
      this.business.addressInfo.pincode = '';
      return;
    }
    if (!this.validateBusinessHoursBeforeSubmit()) {
      this.formSaving = false;
      return;
    }
    this.updateGoogleRating();
    if (this.uuidPresent && this.uuid !== null) {
      // this.business.mediaFilePaths = this.deleteMediaFiles;
      // this.business.newFiles = this.filesToBeInserted;
      this.updateBusiness(this.business, this.uuid);
      return;
    }
    this.formSaving = true;
    const url = `${BASE_URL}/business`;
    this.http.post<ResponseObject>(url, this.business).subscribe({
      next: response => {
        if (response.status) {
          this.formSaving = false;
          // discard suggested business if suggested business is added
          if( this.addingSuggestedBusiness) {
            //call discard suggested business api
            this.discardSuggestion();
          }
          if (this.addingEnquiredBusiness && this.enquiryUuid) {
            this.discardEnquiry();
          }          
          Object.assign(this.business, this.resetForm());
          this.validationErrors = {};
          this.notification.success('Success', 'Form submitted successfully',
            {
              nzPlacement: 'bottomRight',
              nzDuration: 3000, // Optional: auto-close after 3s
            }
          );
        }
        else {
          this.formSaving = false;
          this.business = this.business;
          if (response.data) {
            this.validationErrors = response.data;
          }
          this.notification.error('Error', 'Something went wrong',
            {
              nzPlacement: 'bottomRight',
              nzDuration: 3000,
            }
          );
        }
      },
      error: err => {
        this.formSaving = false;
        if (err.error?.data) {
          this.validationErrors = err.error.data;
        }
      }
    });
  }

  trackByIndex(index: number): number {
    return index;
  }

  loadingImages: boolean = false;

  // this is the logic for the file upload , without loader simulation
  // onFileChange(event: any): void {
  //   const files: FileList = event.target.files;

  //   // Validate business name
  //   if (!this.business.name || this.business.name.trim() === '') {
  //     this.validationErrors['mediaFilePaths'] = 'Please enter a valid business name before uploading images.';
  //     event.target.value = '';
  //     return;
  //   }

  //   delete this.validationErrors['mediaFilePaths']; // clear previous error
  //     this.loadingImages = true;
  //   for (let i = 0; i < files.length; i++) {
  //     const file = files[i];
  //     const filePath = `${this.business.name}/images/${file.name}`;
  //     // Add path to mediaFilePaths array
  //     this.business.mediaFilePaths.push(filePath);
  //   }
  //    this.loadingImages = false;
  //   console.log('File Paths:', this.business.mediaFilePaths);
  // }

  // Added the wait simulation to the file upload to display a loader , above commented code is the original code.
  filesToBeInserted: MediaObject[] = []; // Array to hold new files to be inserted
  // onFileChange(event: any): void {
  //   const files: FileList = event.target.files;

  //   // Validate business name
  //   if (!this.business.name || this.business.name.trim() === '') {
  //     this.validationErrors['mediaFilePaths'] = 'Please enter a valid business name before uploading images.';
  //     event.target.value = '';
  //     console.log("Business name is invalid");
  //     return;
  //   }

  //   delete this.validationErrors['mediaFilePaths']; // clear previous error
  //   this.loadingImages = true;
  //   console.log("Loading images");
  //   setTimeout(() => {
  //     for (let i = 0; i < files.length; i++) {
  //       const file = files[i];
  //       const timestamp = new Date().getTime();
  //       const filePath = `business/${this.uuid}/media/${file.name}_${timestamp}`;
  //       console.log("File path to be inserted:", filePath);
  //       // Upload to Firebase
  //     // const downloadUrl = await this.firebaseStorageService.uploadImage(file, filePath);
  //     const downloadUrl =  "url";
  //     this.filesToBeInserted.push({ path: filePath, url: downloadUrl });

  //       // this.filesToBeInserted.push(filePath);
  //       // Simulate delay if needed (e.g., upload service)
  //     }
  //     this.loadingImages = false;
  //     console.log('File Paths:', this.filesToBeInserted);
  //   }, 500); // simulate loading delay
  // }
  mediaFilesInserted: boolean=false;
  async onFileChange(event: any): Promise<void> {
    const files: FileList = event.target.files;
  
    // Validate business name
    if (!this.business.name || this.business.name.trim() === '') {
      this.validationErrors['mediaFilePaths'] = 'Please enter a valid business name before uploading images.';
      event.target.value = '';
      return;
    }
  
    delete this.validationErrors['mediaFilePaths']; // clear previous error
    this.loadingImages = true;
  
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const timestamp = new Date().getTime();
        const filePath = `business/${this.uuid}/media/${file.name}_${timestamp}`;
        this.mediaFilesInserted=true;
  
  
        // Upload to Firebase (replace with real service)
        // const downloadUrl = await this.firebaseStorageService.uploadImage(file, filePath);
        // const downloadUrl = "url"; // temporary simulation
        const downloadUrl=await this.firebaseStorageService.uploadImage(file, filePath);
  
        this.filesToBeInserted.push({ path: filePath, url: downloadUrl });
  
        // Optional delay simulation
        await new Promise(res => setTimeout(res, 100)); // remove in prod
      }
    } catch (error) {
      console.error("Image upload error:");
      this.validationErrors['mediaFilePaths'] = 'Failed to upload one or more images. Please try again.';
      this.mediaFilesInserted=false;
    } finally {
      this.loadingImages = false;
      this.mediaFilesInserted=false;
    }
  }
  
  deleteMediaFiles: string[] = [];
  removeImageFromExisting(url: string) {
    this.deleteMediaFiles.push(url);
    this.business.mediaFilePaths = this.business.mediaFilePaths.filter(path => path !== url);
    // before update request copy this to this.business.mediaFilePaths
    }

  getFileName(filePath: string): string {
    return filePath.split('/').pop() || filePath;
  }

  // removeImage(filePath: string): void {
  //   // this.business.mediaFilePaths = this.business.mediaFilePaths.filter(path => path !== filePath);
  //   // console.log('File Paths:', this.business.mediaFilePaths)
  //   console.log('Removing image:', filePath);
  // }

  removeImage(path: string): void {
    if (!path) return;
  
    this.loadingImages = true;
  
    // this.firebaseStorageService.deleteImage(path).then(() => {
    setTimeout(() => { // Simulate deletion delay - replace this with actual promise
  
      // Remove from list
      this.filesToBeInserted = this.filesToBeInserted.filter(file => file.path !== path);
  
      this.loadingImages = false;
    }, 500); // Simulate Firebase deletion delay
    // }).catch(error => {
    //   console.error('Error deleting media image:', error);
    //   this.validationErrors['mediaFilePaths'] = 'Failed to delete image. Please try again.';
    //   this.loadingImages = false;
    // });
  }
  

  wordCountExceeded: boolean = false;
  limit = 1000;
  validateWordCount(value: string, length: number): void {
    const wordCount = value ? value.trim().length : 0;
    this.limit = length;
    this.wordCountExceeded = wordCount > length;
  }


  //   Business Hours Validation logic + fill all
  isValid: boolean = true; // Track overall validity
  timeErrors: boolean[] = Array.from({ length: 7 }, () => false); // Track time validation errors by index

    // apply to all
  showApplyToAll: boolean[] = Array.from({ length: 7 }, () => false);
  currentOpenTime: string = '';
  currentCloseTime: string = '';

  onOpenAtChange(hour: any, index: number) {
    if (hour.openAt) {
      this.validateTime(hour, index);
    }
    if(hour.openAt && hour.closeAt){
      this.showApplyToAll[index] = true;
      this.currentOpenTime = hour.openAt;
      this.currentCloseTime = hour.closeAt;
    }
  }

  validateTime(hour: any, index: number): void {
    this.timeErrors[index] = false;
    this.isValid = true;
    if (!hour.openAt || !hour.closeAt) return;

    const openDate = this.parseTime(hour.openAt);
    const closeDate = this.parseTime(hour.closeAt);

    const openPeriod = this.getPeriod(hour.openAt);
    const closePeriod = this.getPeriod(hour.closeAt);

    if (openPeriod === closePeriod && openDate >= closeDate) {
      // alert('Closing time must be after opening time when both are in the same period (AM/PM).');
      this.timeErrors[index] = true;
      hour.closeAt = null; // Clear the invalid value
    }else{
      this.showApplyToAll[index] = true;
      this.currentOpenTime = hour.openAt;
      this.currentCloseTime = hour.closeAt;
    }
   
  }

applyCurrentTimeToAll() {
  this.business.businessHours.forEach(hour =>{
    hour.openAt = this.currentOpenTime;
    hour.closeAt = this.currentCloseTime;
    hour.isClosed = true;
  });
  this.showApplyToAll = Array.from({ length: 7 }, () => false);
  }
  
onIsClosedChange(hour: BusinessHours) {
  hour.openAt = '';
  hour.closeAt = '';
  this.showApplyToAll = Array.from({ length: 7 }, () => false);
  this.timeErrors[hour.day] = false; 
}
cancelApplyTime() {
  this.currentOpenTime = '';
  this.currentCloseTime = '';
  this.showApplyToAll = Array.from({ length: 7 }, () => false);
  }
  validateBusinessHoursBeforeSubmit(): boolean {
    this.isValid = true;
    this.business.businessHours.forEach((hour, index) => {
      const hasError = hour.isClosed && (!hour.openAt || !hour.closeAt);
      if (hasError || this.isValid === false) {
        this.isValid = false;
      }
    });
    return this.isValid;
  }
  // Helper: Convert "HH:mm" to Date
  parseTime(time: string): Date {
    const [hour, minute] = time.split(':').map(Number);
    const date = new Date();
    date.setHours(hour, minute, 0, 0);
    return date;
  }

  // Helper: Return "AM" or "PM"
  getPeriod(time: string): string {
    const hour = +time.split(':')[0];
    return hour < 12 ? 'AM' : 'PM';
  }

  // for Amenities
  toggleAmenitySelection(index: number): void {
    this.business.amenities[index].selected = !this.business.amenities[index].selected;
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
        error: (err) => console.error('Error loading states:')
      });
  }

  onStateChange(selectedStateName: string, callback?: () => void): void {
    if (this.stateList) {
      const selectedState = this.stateList.find(state => state.name === selectedStateName);

      if (!selectedState) return;

      const stateId = selectedState.id;
      this.http.get<ResponseObject>(`${BASE_URL}/address/state/${stateId}/city`)
        .subscribe({
          next: (response) => {
            if (response.status) {
              this.cities = response.data;
              this.business.addressInfo.city = ''; // Clear previous city

              if (callback) callback(); // call after cities are set
            } else {
            }
          },
          error: (err) => console.error('Error loading cities:')
        });
    } else {
    }
  }

  loadCityForBusiness(state: string) {
    const businessCity = this.business.addressInfo.city;
    this.onStateChange(state, () => {
      this.business.addressInfo.city = businessCity;
    });
  }


  // show add amenity

  showamenity: boolean = false;
  amenityaddShow() {
    this.createAmenity.name = ''; // Reset the input field
    this.showamenity = !this.showamenity;
  }

  // Show Add Category
  showcategory: boolean = false;
  categoryaddShow() {
    this.showcategory = !this.showcategory;
  }

// business tags
addTag(): void {
  const tag = this.newTag.trim();
  if (tag && !this.business.tags.includes(tag)) {
    this.business.tags.push(tag);
  }
  this.newTag = '';
}

removeTag(index: number): void {
  this.business.tags.splice(index, 1);
}


// upload logo
loadingLogo: boolean = false;
loadingCover: boolean = false;
logoUploaded: boolean = false;
coverImageUploaded: boolean = false;
async onLogoSelected(event: any , imageType : string): Promise<void> {
  const file: File = event.target.files[0];
  if (!file) return;

  const validTypes = ['image/png', 'image/jpeg', 'image/jpg'];
  if (!validTypes.includes(file.type)) {
    this.validationErrors[imageType] = 'Only PNG and JPEG images are allowed.';
    event.target.value = '';
    return;
  }

  if (!this.business.name || this.business.name.trim() === '') {
    this.validationErrors[imageType] = 'Please enter a business name before uploading.';
    event.target.value = '';
    return;
  }

let expectedWidth = 200;
let expectedHeight = 200;

if (imageType === 'coverImageUrl') {
  expectedWidth = 1400;
  expectedHeight = 350;
}

// Validate image dimensions
const dimensionsValid = await this.checkImageDimensions(file, expectedWidth, expectedHeight);
if (!dimensionsValid) {
  this.validationErrors[imageType] = `Image dimensions must be exactly ${expectedWidth}x${expectedHeight} pixels.`;
  event.target.value = '';
  return;
}

  delete this.validationErrors['logoUrl'];
  delete this.validationErrors['coverImageUrl'];
  if(imageType === 'logoUrl') {
  this.loadingLogo = true;
  }else if(imageType === 'coverImageUrl') {
    this.loadingCover = true;
  }

  try {
  
    const fileName = file.name;
    const dateStr = new Date().toISOString().split('T')[0]; // e.g., 2025-05-27
    const timestamp = new Date().getTime();
    // `business/${dateStr}/${folder}/${name}`
    if(imageType === 'logoUrl') {
    // Upload path: business/yyyy-MM-dd/businessName/logo/filename
    const downloadUrl = await this.firebaseStorageService.uploadImage(
      file,
      `business/${dateStr}/${this.business.name}/logo/${fileName}_${timestamp}`
    );
    this.business.logoPath = `business/${dateStr}/${this.business.name}/logo/${fileName}_${timestamp}`;
    this.business.logoUrl = downloadUrl;
    this.logoUploaded = true;
    
    }else if(imageType === 'coverImageUrl') {
    // Upload path: business/yyyy-MM-dd/businessName/cover/filename
    const downloadUrl = await this.firebaseStorageService.uploadImage(
      file,
      `business/${dateStr}/${this.business.name}/cover/${fileName}_${timestamp}`
    );
     this.business.coverPath = `business/${dateStr}/${this.business.name}/cover/${fileName}_${timestamp}`;
    this.business.coverImageUrl = downloadUrl;
    this.coverImageUploaded = true;
    }
   

  } catch (error) {
    console.error('Logo upload error:');
    this.validationErrors[imageType] = 'Failed to upload icon. Please try again.';
  } finally {
    this.loadingLogo = false;
    this.loadingCover = false;
  }
}

private checkImageDimensions(file: File, requiredWidth: number, requiredHeight: number): Promise<boolean> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      resolve(img.width === requiredWidth && img.height === requiredHeight);
    };
    img.onerror = () => resolve(false);

    const reader = new FileReader();
    reader.onload = (e: any) => {
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

deleteImage(imageType: string) {
  const filePath = imageType === 'logoUrl' ? this.business.logoPath : imageType === 'coverImageUrl'? this.business.coverPath : null;

  if (!filePath) return; // Ensure filePath is defined
  if(imageType === 'logoUrl') {
    this.loadingLogo = true;
    }else if(imageType === 'coverImageUrl') {
      this.loadingCover = true;
    }
  this.firebaseStorageService.deleteImage(filePath).then(() => {
    if (imageType === 'logoUrl') {
      this.business.logoUrl = '';
      this.business.logoPath = '';
      this.logoUploaded = false;
    } else if (imageType === 'coverImageUrl') {
      this.business.coverImageUrl = '';
      this.business.coverPath = '';
      this.coverImageUploaded = false;
    }
    this.loadingLogo = false;
    this.loadingCover = false;
  }).catch(error => {
    this.validationErrors[imageType] = 'Failed to delete image. Please try again.';
    this.loadingLogo = false;
    this.loadingCover = false;
  });
  }


  //load amenities when new added
isLoadingAmenities: boolean = false; //loader for amenity list when new amenity added.
  addNewAmenity() {
    const trimmedName = this.createAmenity.name.trim();
    this.isLoadingAmenities = true; // Start loading state
    if (!trimmedName) {
      this.isLoadingAmenities = false;
      return;
    }
    const payload: AmenityRequest = {
      name: trimmedName,
      description: ''  // or default message if needed
    };
    this.aminityService.createAmenity(payload).subscribe({
      next: (response) => {
        if (response.status) {
          this.createAmenity.name = '';
          this.showamenity = false;
          this.isLoadingAmenities = false; // Stop loading state
          this.loadAmenities(); // <-- Refresh amenities list
        } else {
          this.isLoadingAmenities = false; // Stop loading state
          this.createAmenity.name = '';
          this.notification.error('Error', 'Failed to create amenity.',
          {
            nzPlacement: 'bottomRight',
            nzDuration: 3000,
          });
        }
      },
      error: () => {
        this.isLoadingAmenities = false; // Stop loading state
        this.createAmenity.name = '';
        this.notification.error('Error', 'Failed to create amenity.',
          {
            nzPlacement: 'bottomRight',
            nzDuration: 3000,
          });
      }
    });
  }

  loadAmenities(): void {
  this.isLoadingAmenities = true;
    if (!this.uuid) {
      // No UUID: general list of all amenities
      this.aminityService.getAllAmenitiesWithId().subscribe({
        next: (response) => {
          this.isLoadingAmenities = false;
          if (response.status) {
            this.amenities = response.data;
            this.business.amenities = response.data;
            this.noAmenities = false;
            this.notification.success('Success', 'Ameninty created successfully', {
              nzPlacement: 'bottomRight', // 👈 ensures top right
              nzDuration: 3000, // Optional: auto-close after 3s
            });
          } else {
            this.noAmenities = true;
            this.notification.error('Error', 'Failed to load amenities.',
          {
            nzPlacement: 'bottomRight',
            nzDuration: 3000,
          });
            
          }
        },
        error: (err) => {
          this.noAmenities = true;
          this.isLoadingAmenities = false;
          this.notification.error('Error', 'Failed to create amenity.',
          {
            nzPlacement: 'bottomRight',
            nzDuration: 3000,
          });
          console.error(err);
        }
      });
    } else {
      // UUID present: load amenities for a specific business
      this.aminityService.getAmenitiesByBusinessUuid(this.uuid).subscribe({
        next: (response) => {
          this.isLoadingAmenities = false;
          if (response.status) {
            this.amenities = response.data;
            this.business.amenities = response.data;
            this.noAmenities = false;
          } else {
            this.noAmenities = true;
            this.notification.error('Error', 'Failed to create amenity.',
          {
            nzPlacement: 'bottomRight',
            nzDuration: 3000,
          });
            }
        },
        error: (err) => {
          this.noAmenities = true;
          this.isLoadingAmenities = false;
          this.notification.error('Error', 'Failed to create amenity.',
          {
            nzPlacement: 'bottomRight',
            nzDuration: 3000,
          });
          console.error(err);
        }
      });
    }
  }
  //search amenity
  searchResultAmenityList: AmenityWithId[] = [];
  searchText: string = '';
  showSearchResults: boolean = false; //for displaying filtered amenities
  searchAmenities(): void {
    this.noAmenities = false; // Reset no results state
    this.isLoadingAmenities = true; // Start loading state
    const trimmed = this.searchText?.trim().toLowerCase() || '';
    if (trimmed) {
      this.showSearchResults = true;
      this.searchResultAmenityList = this.business.amenities.filter(amenity =>
      amenity.name.toLowerCase().includes(trimmed)
      );
      if(this.searchResultAmenityList.length === 0) {
        this.noAmenities = true; // No results found
      }
    } else {
      this.searchText = '';
      this.showSearchResults = false;
    }
    this.isLoadingAmenities = false; // Stop loading state
  }
  onAmenityToggle(toggledAmenity: AmenityWithId): void {
    // Toggle selection in search result list
    toggledAmenity.selected = !toggledAmenity.selected;
    // Find and update the same amenity in the main business list
    const index = this.business.amenities.findIndex(a => a.id === toggledAmenity.id);
    if (index !== -1) {
      this.business.amenities[index].selected = toggledAmenity.selected;
    }
  
  }

  //create new catgeory

  newCategoryName: string = '';
  loadingCategories: boolean = false; // Loader for category creation
  addCategory(): void {
    this.showBusinessInfoError = false;
    this.loadingCategories = true; // Start loading state
    const name = this.newCategoryName?.trim();
    if (!name) {
      this.loadingCategories = false; // Stop loading state
      return;
    }
     if( this.business.name === null || this.business.name === undefined || this.business.name.trim() === ''
          || this.business.email  === null || this.business.email === undefined || this.business.email.trim() === ''
          || this.business.phoneNumber === null || this.business.phoneNumber === undefined || this.business.phoneNumber.trim() === ''
     ) {
      this.loadingCategories = false;
      this.showBusinessInfoError = true;
      return;}

      const payload = {
        name : this.business.name,
        email: this.business.email,
        phoneNumber: this.business.phoneNumber,
        categoryName: this.newCategoryName.trim(),
      };
      const url = `${BASE_URL}/enquiry/notify-category`;
      this.http.post<ResponseObject>(url, payload).subscribe({
        next: (res) => {
          if(res.status){
          this.loadingCategories = false; 
          this.newCategoryName = ''; 
          this.showcategory = false;
          this.notification.success('Success', 'Request for new sub-catgeory submitted.',
            {
              nzPlacement: 'bottomRight',
              nzDuration: 3000, 
            }
          );
        }else{
          this.loadingCategories = false; 
          this.newCategoryName = ''; 
          this.notification.error('Error', 'Failed to send email.',
            {
              nzPlacement: 'bottomRight',
              nzDuration: 3000, // Optional: auto-close after 3s
            }
          );
        }
      },
        error: (err) => {
        this.loadingCategories = false; // Stop loading state
        this.newCategoryName = ''; // Reset input field
        this.notification.error('Error', 'Failed to send email.',
          {
            nzPlacement: 'bottomRight',
            nzDuration: 3000, 
          });
        }
      });

  //   const categoryData = {
  //     name: name,
  //     description: name // setting description same as name because it is set as not null in db.
  //   };
  //  console.log('Creating new category:', categoryData);
  //   this.categoryService.createCategory(categoryData).subscribe({
  //     next: (response) => {
  //        // Stop loading state
  //       if (response.status) {
  //         console.log('Category created successfully');
  //         this.newCategoryName = '';
  //         this.loadCategories(); // reload categories after success
  //         this.notification.success('Success', 'Category created successfully', {
  //           nzPlacement: 'bottomRight', // 👈 ensures top right
  //           nzDuration: 3000, // Optional: auto-close after 3s
  //         });
  //         this.loadingCategories = false;
  //       } else {
  //         this.loadingCategories = false;
  //         this.newCategoryName = '';
  //         this.notification.error('Error', 'Failed to create category.',
  //         {
  //           nzPlacement: 'bottomRight',
  //           nzDuration: 3000,
  //         });
  //         console.error('Failed to create category:', response.message || 'Unknown error');
  //       }
  //     },
  //     error: (err) => {
  //       this.loadingCategories = false; // Stop loading state
  //       this.newCategoryName = '';
  //       this.notification.error('Error', 'Soomething went wrong while creating category.',
  //         {
  //           nzPlacement: 'bottomRight',
  //           nzDuration: 3000,
  //         });
  //       console.error('Error creating category:', err);
  //     }
  //   });
  }  

  // for google places api 

  initGoogleAutocomplete(){
    if (!this.addressInput) return;
    const autocomplete = new google.maps.places.Autocomplete(this.addressInput.nativeElement, {
      types: ['geocode'],
      componentRestrictions: { country: 'in' }
    });
    autocomplete.addListener('place_changed', () => {
      this.ngZone.run(() => {
        const place = autocomplete.getPlace();
        // if (!place.geometry || !place.address_components) return;
        if (!place.geometry || !place.geometry.location || !place.address_components) {
          return;
        }
        this.business.addressInfo.address = place.formatted_address??'';
        this.business.addressInfo.latitude = place.geometry.location.lat();
        this.business.addressInfo.longitude = place.geometry.location.lng();
        // Reset fields
        this.business.addressInfo.country = '';
        this.business.addressInfo.state = '';
        this.business.addressInfo.city = '';
        this.business.addressInfo.pincode = '';

        for (const component of place.address_components) {
          const types = component.types;
          if (types.includes('country')) {
            this.business.addressInfo.country = component.long_name;
          } else if (types.includes('administrative_area_level_1')) {
            this.business.addressInfo.state = component.long_name;
          } else if (types.includes('locality')) {
            this.business.addressInfo.city = component.long_name;
          } else if (types.includes('postal_code')) {
            this.business.addressInfo.pincode = component.long_name;
          }
        }
        this.loadCityForBusiness(this.business.addressInfo.state);

      });
    });
  }
  onAddressChange(newValue: string) {
      // Reset fields
      this.business.addressInfo.country = '';
      this.business.addressInfo.state = '';
      this.business.addressInfo.city = '';
      this.business.addressInfo.pincode = '';
      this.business.addressInfo.latitude = undefined;
      this.business.addressInfo.longitude = undefined;
    this.addressChangeSubject.next(newValue);
  }
  getLongitudeAndLatitudeFromAddress(address: string): void {
    const geocoder = new google.maps.Geocoder();
    geocoder.geocode({ address }, (results, status) => {
      if (status === 'OK' && results && results.length > 0) {
        const location = results[0].geometry.location;
        this.business.addressInfo.latitude = location.lat();
        this.business.addressInfo.longitude = location.lng();

        // Reset fields
      this.business.addressInfo.country = '';
      this.business.addressInfo.state = '';
      this.business.addressInfo.city = '';
      this.business.addressInfo.pincode = '';

      // Parse address components
      for (const component of results[0].address_components) {
        const types = component.types;

        if (types.includes('country')) {
          this.business.addressInfo.country = component.long_name;
        } else if (types.includes('administrative_area_level_1')) {
          this.business.addressInfo.state = component.long_name;
        } else if (types.includes('locality')) {
          this.business.addressInfo.city = component.long_name;
        } else if (types.includes('postal_code')) {
          this.business.addressInfo.pincode = component.long_name;
        }
      }

      // Optionally trigger dependent logic
      this.loadCityForBusiness(this.business.addressInfo.state);
      } else {
        console.warn("Geocoding failed:", status);
      }
    });
  }

  // discard the suggestion after busiensss is successfully added
  discardSuggestion() {
    const body = {
      name: this.suggestedBusinessName,
      categoryId: this.suggestedBusinessCategory,
      subCategoryId: this.suggestedBusinessSubCategory
    };
    const discardUrl = `${BASE_URL}/suggested/discard`;
    this.http.post<ResponseObject>(`${BASE_URL}/suggested/discard`, body).subscribe({
      next: (response) => {
        if (response.status) {
        } else {
          console.warn("Discard failed:");
        }
      },
      error: (err) => {
        console.error('Failed to discard business');
      }
    });
    this.addingSuggestedBusiness = false; // Reset flag after discarding
  }
  
  updateGoogleRating(): void {
    if (this.googleRating !== null && this.googleRating >= 1 && this.googleRating <= 5) {
      // Round to 1 decimal place
      const roundedRating = Math.round(this.googleRating * 10) / 10;
    
      this.business.platformRatings = this.business.platformRatings || [];
    
      // Check if GOOGLE entry already exists
      const existing = this.business.platformRatings.find(p => p.platformName === 'GOOGLE');
      if (existing) {
        existing.platformRating = roundedRating;
      } else {
        this.business.platformRatings.push({
          platformName: 'GOOGLE',
          platformRating: roundedRating
        });
      }
    
    } else {
    }
    
  }

  discardEnquiry() {
    const url = `${BASE_URL}/enquiry/discard/${this.enquiryUuid}`;
    this.http.put<ResponseObject>(url, {}).subscribe({
      next: (response) => {
        if (response.status) {
        } else {
          console.warn("Enquiry discard failed:");
        }
      },
      error: (err) => {
        console.error("Failed to discard enquiry");
      }
    });
    this.addingEnquiredBusiness = false;
  }
  
}

