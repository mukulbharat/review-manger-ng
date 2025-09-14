import { Component, OnInit, ViewChild } from "@angular/core";
import { NgForm } from "@angular/forms";
import { CityList, StateList } from "src/app/models/AddressInfo";
import { CampaignRequest } from "src/app/models/CampaignRequest";
import { CategoryObject } from "src/app/models/CategoryObject";
import { SubCategoryObject } from "src/app/models/SubCategoryObject";
import { CampaignService } from "src/app/services/campaign.service";
import { CategoryService } from "src/app/services/category.service";
import { FirebaseStorageService } from "src/app/services/firebase-storage.service";
import { ActivatedRoute, Router } from "@angular/router";
import { Location } from "@angular/common";
import { NzNotificationService } from "ng-zorro-antd/notification";
import { StatusCode } from "src/app/constants/StatusCode";
import { Address } from "ngx-google-places-autocomplete/objects/address";
import { Subject } from "rxjs";
import { debounceTime } from "rxjs/operators";
import { environment } from "src/environments/environment.prod";
import { AuthService } from "src/app/services/auth.service";

declare var Razorpay: any;
declare var google: any;

@Component({
  selector: "app-business-create-campaign",
  templateUrl: "./business-create-campaign.component.html",
  styleUrls: ["./business-create-campaign.component.css"],
})
export class BusinessCreateCampaignComponent implements OnInit {
  constructor(
    private campaignService: CampaignService,
    private categoryService: CategoryService,
    private firebaseStorageService: FirebaseStorageService,
    private route: ActivatedRoute,
    private location: Location,
    private notification: NzNotificationService,
    private router: Router,
    private  authService : AuthService
  ) {
    this.dropdownSettings = {
      singleSelection: false,
      idField: "id",
      textField: "name",
      selectAllText: "Select All",
      unSelectAllText: "Unselect All",
      itemsShowLimit: 3,
      allowSearchFilter: true,
    };
  }
  loadingMap: boolean = false;
  stateChangeSubject: Subject<number[]> = new Subject();
  isAnalyticsView: boolean = false;
  dropdownSettings: {
    singleSelection: boolean;
    idField: string;
    textField: string;
    selectAllText: string;
    unSelectAllText: string;
    itemsShowLimit: number;
    allowSearchFilter: boolean;
  };
 readonly GST_RATE = 0.18;

  minDate: string = "";
  campaignRequest: CampaignRequest = new CampaignRequest();
  categories: CategoryObject[] = [];
  subCategories: SubCategoryObject[] = [];
  loadingCategories: boolean = false;
  totalCategoryItems!: number;
  selectedCategoryId: number = 0;
  selectedSubCategories: any[] = [];
  isUploading: boolean = false;
  stateList: StateList[] = [];
  // selectedStates:string[]=[];
  selectedStates: any[] = [];
  cityList: CityList[] = [];
  selectedCities: any[] = [];
  imageSizeError: string = "";
  isEditMode: boolean = false;
  campaignId: number | null = null;
  stepIndex: number = 1;
  originalStartDate!: Date;
  originalEndDate!: Date;
  isDraftMode: boolean = false;
  businessName!: string;
  brandName!: string;
  businessCategory!: string;
  businessAddress!: string;
  businessCode!:string;
  businessEmail:string='';
  businessPhone:string='';
  nzStateOptions: { label: string; value: any }[] = [];
  isAdmin: boolean = false;
  isBusiness: boolean = false;
  async ngOnInit() {
    this.isAdmin = this.authService.isAdmin();
    this.isBusiness = this.authService.isBusiness();
    const today = new Date();
    this.minDate = today.toISOString().split("T")[0];

    this.getStates();
    await this.getAllCategoriesWithSubCategories();

    this.route.paramMap.subscribe((params) => {
      const id = params.get("id");
      if (id) {
        this.isEditMode = true;
        this.campaignId = +id;

        this.route.queryParamMap.subscribe((queryParams) => {
          const mode = queryParams.get("mode");
          if (mode === "summary") {
            this.isAnalyticsView = true;
            this.stepIndex = 3;
          } else {
            this.stepIndex = 1;
          }
        });

        this.loadCampaignById(this.campaignId);

        const summaryData = localStorage.getItem("campaignSummaryData");
        if (summaryData) {
          const data = JSON.parse(summaryData);
          this.businessName = data.businessName;
          this.brandName = data.brandName;
          this.businessCategory = data.businessCategory;
          this.businessAddress = data.businessAddress;
          this.businessCode = data.businessCode;
          this.businessEmail = data.businessEmail;
          this.businessPhone = data.businessPhone;
        }
      } else {
        this.isEditMode = false;
        this.stepIndex = 1;
      }
    });
  }
  ngOnDestroy(): void {
    localStorage.removeItem("campaignSummaryData");
  }

  fetchCitiesForStates(stateIds: number[]): void {
    if (stateIds && stateIds.length > 0) {
      this.campaignService.getCitiesOfSelectedStates(stateIds).subscribe({
        next: (response) => {
          if (response.status) {
            this.cityList = response.data;
            this.selectedCities = [];
            this.campaignRequest.cityIds = [];
          }
        },
        error: (err) => {
          console.error("Error loading cities:", err);
          this.cityList = [];
        },
      });
    } else {
      this.cityList = [];
      this.selectedCities = [];
      this.campaignRequest.cityIds = [];
    }
  }

  nextPage() {
    this.stepIndex++;
    if (this.stepIndex == 2) {
      const hasStoredLocation =
        this.campaignRequest.latitude != null &&
        this.campaignRequest.longitude != null;

      if (hasStoredLocation) {
        this.initgoogleMap("");
      } else {
        this.initgoogleMap("current");
      }
    }
  }

  previousPage() {
    this.stepIndex--;
    if (this.stepIndex == 2) {
      const hasStoredLocation =
        this.campaignRequest.latitude != null &&
        this.campaignRequest.longitude != null;

      if (hasStoredLocation) {
        this.initgoogleMap("");
      } else {
        this.initgoogleMap("current");
      }
    }
  }

  circle!: google.maps.Circle;

  initgoogleMap(type: string) {
    // Wait until DOM is rendered
    this.loadingMap = true;

    // Another small delay for *ngIf DOM rendering
    setTimeout(() => {
      const mapEl = document.getElementById("map") as HTMLElement | null;
      const input = document.getElementById(
        "autocomplete"
      ) as HTMLElement | null;

      if (!mapEl || !input) {
        console.error("Map or Autocomplete element not found");
        return;
      }

      const defaultCoords = { lat: 28.6139, lng: 77.209 };

      // Initialize map
      const map = new google.maps.Map(mapEl, {
        center: defaultCoords,
        zoom: 14,
      });

      // Marker
      const marker = new google.maps.Marker({
        position: defaultCoords,
        map: map,
        title: "Selected Location",
        draggable: true,
      });

      // Autocomplete setup
      const autocomplete = input as HTMLElement & {
        getPlace: () => any;
        addEventListener: (event: string, handler: () => void) => void;
      };

      autocomplete.addEventListener(
        "gmp-placeautocomplete:place_changed",
        () => {
          const place = autocomplete.getPlace();
          const location = place.geometry?.location;

          if (location) {
            const lat = location.lat();
            const lng = location.lng();
            map.setCenter({ lat, lng });
            marker.position = { lat, lng };

            this.campaignRequest.latitude = lat;
            this.campaignRequest.longitude = lng;
            this.campaignRequest.address = place.formatted_address;
          }
        }
      );

      this.circle = new google.maps.Circle({
        map: map,
        center: defaultCoords,
        radius: this.campaignRequest.radius || 5000,
        strokeColor: "#4285F4",
        strokeOpacity: 0.8,
        strokeWeight: 2,
        fillColor: "#4285F4",
        fillOpacity: 0.35,
        visible: true,
      });

      // Update on map click
      map.addListener("click", (e: google.maps.MapMouseEvent) => {
        const clickedLat = e.latLng?.lat();
        const clickedLng = e.latLng?.lng();

        if (clickedLat && clickedLng) {
          const newLocation = { lat: clickedLat, lng: clickedLng };
          map.setCenter(newLocation);
          marker.setPosition(newLocation);
          this.circle.setCenter(newLocation);
          this.campaignRequest.latitude = clickedLat;
          this.campaignRequest.longitude = clickedLng;

          this.reverseGeocode(clickedLat, clickedLng);
        }
      });

      if (this.circle) {
        this.circle.setRadius(this.campaignRequest.radius);
      }

      marker.addListener("dragend", (event: any) => {
        const lat = event.latLng?.lat();
        const lng = event.latLng?.lng();
        if (lat && lng) {
          marker.setPosition({ lat, lng });
          map.setCenter({ lat, lng });
          this.circle.setCenter({ lat, lng });
          this.campaignRequest.latitude = lat;
          this.campaignRequest.longitude = lng;
          this.reverseGeocode(lat, lng);
        }
      });
      const hasStoredLocation =
        this.campaignRequest.latitude != null &&
        this.campaignRequest.longitude != null;

      const finalCoords = hasStoredLocation
        ? {
            lat: this.campaignRequest.latitude!,
            lng: this.campaignRequest.longitude!,
          }
        : defaultCoords;

      map.setCenter(finalCoords);
      marker.setPosition(finalCoords);
      this.circle.setCenter(finalCoords);

      // If editing and address isn't already set, reverse geocode
      if (hasStoredLocation && !this.campaignRequest.address) {
        this.reverseGeocode(finalCoords.lat, finalCoords.lng);
      }

      // If no stored location, fallback to browser geolocation
      if ((type == "current" || !hasStoredLocation) && navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const userCoords = {
              lat: position.coords.latitude,
              lng: position.coords.longitude,
            };
            map.setCenter(userCoords);
            marker.setPosition(userCoords);
            this.circle.setCenter(userCoords);
            this.campaignRequest.latitude = userCoords.lat;
            this.campaignRequest.longitude = userCoords.lng;
            this.reverseGeocode(userCoords.lat, userCoords.lng);
          },
          (error) => {
            console.warn("Geolocation error:", error.message);
          }
        );
      }
    }, 100);
  }

  reverseGeocode(lat: number, lng: number) {
    const geocoder = new google.maps.Geocoder();
    geocoder.geocode(
      { location: { lat, lng } },
      (results: any, status: any) => {
        if (status === "OK" && results[0]) {
          this.campaignRequest.address = results[0].formatted_address;
        } else {
          console.warn("Reverse geocoding failed:", status);
        }
      }
    );
  }

  setCurrentLocation() {
    if (navigator.geolocation) {
      const mapEl = document.getElementById("map") as HTMLElement | null;
      if (!mapEl) {
        console.error("Map or Autocomplete element not found");
        return;
      }

      const defaultCoords = { lat: 28.6139, lng: 77.209 }; //
      const map = new google.maps.Map(mapEl, {
        center: defaultCoords,
        zoom: 14,
      });

      // Marker
      const marker = new google.maps.Marker({
        position: defaultCoords,
        map: map,
        title: "Selected Location",
        draggable: true,
      });
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const userCoords = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };
          map.setCenter(userCoords);
          marker.setPosition(userCoords);
          this.circle.setCenter(userCoords);
          this.campaignRequest.latitude = userCoords.lat;
          this.campaignRequest.longitude = userCoords.lng;
          this.reverseGeocode(userCoords.lat, userCoords.lng);
        },
        (error) => {
          console.warn("Geolocation error:", error.message);
        }
      );
    }
  }
  setRadius() {
    this.circle.setRadius(this.campaignRequest.radius);
  }

  @ViewChild("campaignForm") campaignForm!: NgForm;
  loadCampaignById(id: number): void {
    this.campaignService.getCampaignById(id).subscribe({
      next: (res) => {
        if (res.status) {
          this.campaignRequest = JSON.parse(JSON.stringify(res.data));
          
          this.originalStartDate = new Date(res.data.startDate);
          this.originalEndDate = new Date(res.data.endDate);

          const today = new Date();
          const min = new Date(
            Math.min(this.originalStartDate.getTime(), today.getTime())
          );
          this.minDate = min.toISOString().split("T")[0];
          debugger;
          this.selectedCategoryId = res.data.categoryId;
          this.onCategoryChange(this.selectedCategoryId);
          this.selectedSubCategories = res.data.subCategoryIds;

          this.selectedStates = res.data.stateIds;
          this.onSubCategoryChange(this.selectedSubCategories);

          this.onStateChange(this.selectedStates).then(() => {
            this.selectedCities = res.data.cityIds;
            this.onCitiesChange(this.selectedCities);
          });

          this.isDraftMode = res.data.statusId == StatusCode.DRAFT;
          this.calculateCampaignCost();
        }
      },
      error: (err) => console.error("Failed to load campaign:", err),
    });
  }

  alreadyPaidAmount: number = 0;
  amountToPay: number = 0;
  extraDays: number = 0;

  validateDateChange(): {
    valid: boolean;
    message?: string;
    additionalDays?: number;
  } {
    this.startDateError = "";
    this.endDateError = "";
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const newStart = new Date(this.campaignRequest.startDate);
    const newEnd = new Date(this.campaignRequest.endDate);
    newStart.setHours(0, 0, 0, 0);
    newEnd.setHours(0, 0, 0, 0);

    this.perDayCost = this.campaignRequest.isFeatured == 0 ? 1500 : 750;
    if (newStart > newEnd) {
      this.startDateError = "Start date cannot be after End date.";
      return { valid: false, message: this.startDateError };
    }

    if (!this.isEditMode) {
      // Create mode validation
      if (newStart < today) {
        this.startDateError = "Start date must be today or later.";
        return { valid: false, message: this.startDateError };
      }

      if (newEnd < newStart) {
        return { valid: false, message: "End date must be after start date." };
      }

      this.campaignDuration = this.getDateDiffInDays(newStart, newEnd);
      this.totalCost = this.campaignDuration * this.perDayCost;

      return { valid: true };
    }

    // Edit mode validation
    const oldStart = new Date(this.originalStartDate);
    const oldEnd = new Date(this.originalEndDate);
    oldStart.setHours(0, 0, 0, 0);
    oldEnd.setHours(0, 0, 0, 0);

    const paidDays = this.getDateDiffInDays(oldStart, oldEnd);
    const usedDays = this.getDateDiffInDays(oldStart, today);
    const remainingDays = paidDays - usedDays;

    const newRequestedDays = this.getDateDiffInDays(newStart, newEnd);
    const isStartSame = oldStart.toDateString() === newStart.toDateString();
    const isEndSame = oldEnd.toDateString() === newEnd.toDateString();

    // this.alreadyPaidAmount = paidDays * this.perDayCost;
    const basePaidAmount = paidDays * this.perDayCost;
this.alreadyPaidAmount = +(basePaidAmount + basePaidAmount * this.GST_RATE).toFixed(2);


    //  Start date changed to past
    if (!isStartSame && newStart < today) {
      this.startDateError = "Start date cannot be in the past.";
      return {
        valid: false,
        message: this.startDateError,
      };
    }

    //  Reducing total paid days
    if (newRequestedDays < paidDays) {
      this.endDateError = `You cannot reduce campaign days below already paid ${paidDays} days.`;
      return {
        valid: false,
        message: this.endDateError,
      };
    }

    //  Extension case
    if (newRequestedDays > paidDays) {
      this.extraDays = newRequestedDays - paidDays;
      this.amountToPay = this.extraDays * this.perDayCost;
      this.calculateGst(this.extraDays);
      this.endDateError = `You are extending the campaign by ${this.extraDays} days. You need to pay ₹${this.amountToPay}.`;
      // this.endDateError = `You are extending the campaign by ${this.extraDays} day(s). You need to pay ₹${this.totalWithGST} (incl. GST).`;
      return {
        valid: false,
        additionalDays: this.extraDays,
        message: this.endDateError,
      };
    }

    // Everything unchanged or only fields like category, city, etc.
    this.extraDays = 0;
    this.amountToPay = 0;
    return { valid: true };
  }

  startDateError: string = "";
  endDateError: string = "";
  getAllCategoriesWithSubCategories() {
    this.loadingCategories = true;
    return new Promise((resp) => {
      this.categoryService.getAllCategoriesWithSubCategories().subscribe(
        (res) => {
          this.categories = res;
          this.loadingCategories = false;
          resp(true);
        },
        (error) => {
          console.error("Error occurred while getting categories", error);
          this.loadingCategories = false;
          resp(true);
        }
      );
    });
  }

  onCategoryChange(categoryId: number) {
    debugger;
    const selectedCategory = this.categories.find((c) => c.id === categoryId);
    this.campaignRequest.categoryName = selectedCategory
      ? selectedCategory.name
      : "";
    this.subCategories = selectedCategory?.subCategories || [];
    this.selectedSubCategories = [];
    this.campaignRequest.subCategoryIds = [];
  }

  onSubCategoryChange(selected: any[]) {
    this.campaignRequest.subCategoryIds = selected.map(
      (item) => item?.id ?? item
    );
  }

  imageTouched: boolean = false;
  onFileSelected(event: any): void {
    this.imageTouched = true;
    const file: File = event.target.files[0];

    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e: any) => {
      const img = new Image();
      img.onload = () => {
        const width = img.width;
        const height = img.height;

        const isFeatured = this.campaignRequest.isFeatured == 1;

        const requiredWidth = isFeatured ? 270 : 400;
        const requiredHeight = isFeatured ? 350 : 360;

        if (width !== requiredWidth || height !== requiredHeight) {
          this.imageSizeError = `Please upload an image of size ${requiredWidth}×${requiredHeight}`;
          return;
        }
        this.imageSizeError = "";

        // Continue upload to Firebase
        const filePath = `campaigns/${Date.now()}_${file.name}`;
        this.isUploading = true;
        this.firebaseStorageService
          .uploadImage(file, filePath)
          .then((downloadUrl) => {
            this.campaignRequest.mediaUrl = downloadUrl;
            this.isUploading = false;
          })
          .catch((error) => {
            console.error("Image upload failed:", error);
            this.isUploading = false;
          });
      };
      img.src = e.target.result;
    };

    reader.readAsDataURL(file);
  }

  removeImage(): void {
    this.campaignRequest.mediaUrl = "";
  }

  onStateChange(selectedStateIds: number[]) {
    return new Promise((resp) => {
      this.selectedStates = selectedStateIds;
      this.campaignRequest.stateIds = selectedStateIds;
  
      const isAllSelected = selectedStateIds.length === this.stateList.length;
      this.cityDisabled = isAllSelected;
  
      if (isAllSelected) {
        this.cityList = [];
        this.selectedCities = [];
      }
  
      if (selectedStateIds && selectedStateIds.length > 0 && !isAllSelected) {
        this.campaignService.getCitiesOfSelectedStates(selectedStateIds)
          .subscribe({
            next: (response) => {
              if (response.status) {
                this.cityList = response.data;
                this.selectedCities = [];
              }
              resp(true);
            },
            error: (err) => {
              console.error("Error loading cities:", err);
              this.cityList = [];
              this.selectedCities = [];
              resp(true);
            }
          });
      } else {
        this.cityList = [];
        this.selectedCities = [];
        resp(true);
      }
  
      // 🔁 Always reinitialize the map
      setTimeout(() => {
        const hasStoredLocation = !!(this.campaignRequest.latitude && this.campaignRequest.longitude);
        if (hasStoredLocation) {
          this.initgoogleMap('');
        } else {
          this.initgoogleMap('current');
        }
      }, 100);
    });
  }
  

  clearAllStates(): void {
    this.selectedStates = [];
    this.campaignRequest.stateIds = [];
    this.cityList = [];
    this.selectedCities = [];
    this.cityDisabled = false;
  
    // Optionally reinitialize the map
    setTimeout(() => {
      const hasStoredLocation = !!(this.campaignRequest.latitude && this.campaignRequest.longitude);
      if (hasStoredLocation) {
        this.initgoogleMap('');
      } else {
        this.initgoogleMap('current');
      }
    }, 100);
  }
  
  

  

  selectAllStates(): void {
    const allIds = this.stateList.map(state => state.id);
    this.selectedStates = allIds;
    this.campaignRequest.stateIds = [...allIds];
    this.cityDisabled = true;
  
    this.cityList = [];
    this.selectedCities = [];
  
    // Optional: show map if needed
    setTimeout(() => {
      const hasStoredLocation = !!(this.campaignRequest.latitude && this.campaignRequest.longitude);
      if (hasStoredLocation) {
        this.initgoogleMap('');
      } else {
        this.initgoogleMap('current');
      }
    }, 100);
  }
  

  cityDisabled = false;

  
  // onStateChange(selectedIds: number[]): Promise<void> {
  //   return new Promise((resolve) => {
  //     const selectAllId = -1;
  
  //     if (selectedIds.includes(selectAllId)) {
  //       const allIds = this.stateList.map(state => state.id);
  //       this.selectedStates = allIds;
  //       this.campaignRequest.stateIds = [...allIds];
  //     } else {
  //       this.selectedStates = selectedIds;
  //       this.campaignRequest.stateIds = selectedIds;
  //     }
  
  //     const isAllSelected = this.selectedStates.length === this.stateList.length;
  //     this.cityDisabled = isAllSelected;
  
  //     if (isAllSelected) {
  //       this.cityList = [];
  //       this.selectedCities = [];
  //       return resolve(); // 💡 fulfill the promise
  //     }
  
  //     // Show map if not all states are selected
  //     setTimeout(() => {
  //       const hasStoredLocation = !!(this.campaignRequest.latitude && this.campaignRequest.longitude);
  //       if (hasStoredLocation) {
  //         this.initgoogleMap('');
  //       } else {
  //         this.initgoogleMap('current');
  //       }
  //     }, 100);
  
  //     if (this.selectedStates.length > 0) {
  //       this.campaignService.getCitiesOfSelectedStates(this.selectedStates).subscribe({
  //         next: (response) => {
  //           if (response.status) {
  //             this.cityList = response.data;
  //             this.selectedCities = [];
  //           }
  //           resolve(); 
  //         },
  //         error: (err) => {
  //           console.error("Error loading cities:", err);
  //           this.cityList = [];
  //           resolve(); 
  //         }
  //       });
  //     } else {
  //       this.cityList = [];
  //       this.selectedCities = [];
  //       resolve();
  //     }
  //   });
  // }
  

  getStates() {
    this.campaignService.getStates().subscribe({
      next: (response) => {
        if (response.status) {
          this.stateList = response.data;
          this.transformStatesToNzOptions();
        }
      },
      error: (err) => console.error("Error loading states:", err),
    });
  }
  transformStatesToNzOptions(): void {
    const selectAllOption = { id: -1, name: "Select All States" }; // Use -1 as a dummy ID

    const allOptions = [selectAllOption, ...this.stateList];

    this.nzStateOptions = allOptions.map((s) => ({
      label: s.name,
      value: s.id,
    }));
  }

  logFeaturedChange() {
    console.log("isFeatured:", this.campaignRequest.isFeatured);
  }

  // onCitiesChange(selected: any[]) {
  //   this.campaignRequest.cityIds = selected.map(
  //     (item: any) => item?.id ?? item
  //   );
  // }

  onCitiesChange(selected: any[]) {
    this.selectedCities = selected;
    this.campaignRequest.cityIds = selected.map(
      (item: any) => item?.id ?? item
    );
  }
  clearAllCities(): void {
    this.selectedCities = [];
    this.campaignRequest.cityIds = [];
  }

  selectAllCities(): void {
    const allCityIds = this.cityList.map(city => city.id);
    this.selectedCities = [...allCityIds];
    this.campaignRequest.cityIds = [...allCityIds];
  }
  

  resetCampaignForm(): void {
    this.campaignRequest = new CampaignRequest();
    this.selectedCategoryId = 0;
    this.selectedSubCategories = [];
    this.isUploading = false;
    this.selectedStates = [];
    this.selectedCities = [];
    this.campaignRequest.isFeatured = 0;
  }

  goBack(): void {
    this.location.back();
  }

  campaignDuration: number = 0;
  totalCost: number = 0;
  perDayCost: number = 0;

  getDateDiffInDays(d1: Date, d2: Date): number {
    return Math.ceil((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  }

  calculateCampaignCost(): void {
    this.startDateError = "";
    this.endDateError = "";
  
    if (this.campaignRequest.startDate && this.campaignRequest.endDate) {
      const validation = this.validateDateChange();
  
      const start = new Date(this.campaignRequest.startDate);
      const end = new Date(this.campaignRequest.endDate);
      start.setHours(0, 0, 0, 0);
      end.setHours(0, 0, 0, 0);
  
      this.perDayCost = this.campaignRequest.isFeatured == 0 ? 1500 : 750;
      this.campaignDuration = this.getDateDiffInDays(start, end);
  
      if (this.isEditMode && !this.isDraftMode) {
        this.totalCost = this.alreadyPaidAmount + this.amountToPay;
        this.calculateGst(this.extraDays); // based on extra days only
      } else {
        this.totalCost = this.campaignDuration * this.perDayCost;
        this.amountToPay = this.totalCost;
        this.alreadyPaidAmount = 0;
        this.extraDays = 0;
        this.calculateGst(); // full amount in create mode
      }
  
      if (!validation.valid) {
        if (validation.message?.toLowerCase().includes("start date")) {
          this.startDateError = validation.message;
        } else if (validation.message?.toLowerCase().includes("end date")) {
          this.endDateError = validation.message;
        }
      }
    } else {
      // Reset
      this.campaignDuration = 0;
      this.totalCost = 0;
      this.amountToPay = 0;
      this.alreadyPaidAmount = 0;
      this.extraDays = 0;
      this.calculateGst();
    }
  }
  

  getSelectedStateNames(): string {
    return this.stateList
      .filter((state) => this.selectedStates.includes(state.id))
      .map((state) => state.name)
      .join(", ");
  }

  getSelectedCityNames(): string {
    return this.cityList
      .filter((city) => this.selectedCities.includes(city.id))
      .map((city) => city.name)
      .join(", ");
  }

  getSelectedSubCategoryNames(): string {
    return this.subCategories
      .filter((sub) => this.selectedSubCategories.includes(sub.id))
      .map((sub) => sub.name)
      .join(", ");
  }

  savePaymentDetails(paymentDetails: any, isExtension: boolean): void {

    this.campaignService.SavePaymentEntry(paymentDetails).subscribe({
      next: () => {

        if (paymentDetails.status == "PAID") {
          if (isExtension) {
            if (this.campaignId != null) {
              this.finalizeUpdateCampaign();
            } else {
              console.error(
                "Campaign ID is null. Cannot update campaign after extension."
              );
            }
          } else {
            this.finalizeCreateCampaign();
          }
        } else {
          this.notification.error(
            "Payment Failed",
            "Your payment could not be completed. Please try again."
          );
        }
      },
      error: (err) => {
        console.error("Error saving payment:", err);
      },
    });
  }

  makePaymentButton(): void {
    if (this.isEditMode && this.campaignId) {
      if (!this.isDraftMode) {
        const validation = this.validateDateChange();

        if (!validation.valid) {
          if (validation.additionalDays) {
            this.calculateGst(validation.additionalDays);
            this.makePayment(validation.additionalDays); 
          } else {
            this.notification.error(
              "Invalid",
              validation.message || "Invalid campaign duration update."
            );
          }
          return;
        }

        this.finalizeUpdateCampaign();
      } else {
        // DRAFT mode - make full payment
        this.calculateGst(); 
        this.makePayment();
      }
    } else {
      // Fresh campaign create
      this.calculateGst(); 
      this.makePayment();
    }
  }

  // makePayment(extraDays?: number): void {

  //   const amount = extraDays
  //     ? extraDays * this.perDayCost * 100
  //     : this.totalCost * 100;

  //   const description = extraDays
  //     ? `Extending campaign by ${extraDays} days`
  //     : "Payment for campaign publish";

  //   const paymentDetails: any = {
  //     amount: amount / 100,
  //     campaign: this.campaignRequest,
  //     status: "",
  //     method: "",
  //     date: new Date(),
  //   };

  //   const options: any = {
  //     key: environment.razorPayApiKey,
  //     amount,
  //     currency: "INR",
  //     name: "Campaign Payment",
  //     description,
  //     handler: (response: any) => {

  //       paymentDetails.razorpay_payment_id = response.razorpay_payment_id;
  //       paymentDetails.status = "PAID";
  //       paymentDetails.method = response.method || "rzp";
  //       this.savePaymentDetails(paymentDetails, !!extraDays);
  //     },
  //     theme: {
  //       color: "#1976d2",
  //     },
  //   };

  //   const rzp = new Razorpay(options);
  //   rzp.open();
  // }

  baseAmount: number = 0;
gstAmount: number = 0;
totalWithGST: number = 0;
makePayment(extraDays?: number): void {
  const amountInPaise = this.totalWithGST * 100; // Use pre-calculated total

  const description = extraDays
    ? `Extending campaign by ${extraDays} days`
    : "Payment for campaign publish";

  const paymentDetails: any = {
    amount: this.totalWithGST, // already calculated with GST
    campaign: this.campaignRequest,
    status: "",
    method: "",
    date: new Date(),
  };

  const options: any = {
    key: environment.razorPayApiKey,
    amount: amountInPaise,
    currency: "INR",
    name: "Campaign Payment",
    description,
    handler: (response: any) => {
      paymentDetails.razorpay_payment_id = response.razorpay_payment_id;
      paymentDetails.status = "PAID";
      paymentDetails.method = response.method || "rzp";
      this.savePaymentDetails(paymentDetails, !!extraDays);
    },
    theme: {
      color: "#1976d2",
    },
  };

  const rzp = new Razorpay(options);
  rzp.open();
}

  
  

  private finalizeCreateCampaign(): void {
    this.notification.success(
      "Success",
      "Campaign created and activated after payment."
    );
    this.resetCampaignForm();
    this.campaignForm.resetForm();
    this.router.navigate(["/business-campaign"]);
  }

  private finalizeUpdateCampaign(): void {
    this.campaignService
      .updateCampaign(this.campaignId!, this.campaignRequest)
      .subscribe({
        next: (res) => {
          if (res.status) {
            this.notification.success(
              "Success",
              "Campaign updated successfully."
            );
            this.resetCampaignForm();
            this.campaignForm.resetForm();
            this.router.navigate(["/business-campaign"]);
          }
        },
        error: (err) => {
          console.error("Campaign update failed:", err);
        },
      });
  }

  calculateGst(extraDays?: number): void {
    this.baseAmount = extraDays
      ? extraDays * this.perDayCost
      : this.totalCost;
  
    this.gstAmount = +(this.baseAmount * this.GST_RATE).toFixed(2);
    this.totalWithGST = +(this.baseAmount + this.gstAmount).toFixed(2);
  }
  
}
