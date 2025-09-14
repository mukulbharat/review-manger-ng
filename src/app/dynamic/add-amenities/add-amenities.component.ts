import { HttpClient } from '@angular/common/http';
import { Component, OnInit, TemplateRef } from '@angular/core';
import { NgForm } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { Subject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { ResponseObject } from 'src/app/constants/ResponseObject';
import { BASE_URL } from 'src/app/constants/Routes';
import { AccessModule } from 'src/app/models/AccessModel';
import { AmenityList, AmenityListWithPagination, AmenityRequest } from 'src/app/models/AmenityRequest';
import { AmenityService } from 'src/app/services/amenity.service';
import { AuthService } from 'src/app/services/auth.service';
import { FirebaseStorageService } from 'src/app/services/firebase-storage.service';

@Component({
  selector: 'app-add-amenities',
  templateUrl: './add-amenities.component.html',
  styleUrls: ['./add-amenities.component.css']
})
export class AddAmenitiesComponent implements OnInit {
  // Access control for the component
  access: AccessModule | null = null; //for access control
  canRead(): boolean {
    return !!this.access?.rx;
  }
  canWrite(): boolean {
    return !!this.access?.wx;
  }
resetFormButton() {

this.isUpdate = false;
Object.assign(this.createAmenity, this.resetForm());
}
  constructor(private http:HttpClient , private notification : NzNotificationService , private amenityService: AmenityService,
    private modalService : NgbModal , private firebaseStorageService : FirebaseStorageService , 
    private route: ActivatedRoute , private auth: AuthService){ }
    
  ngOnInit(): void {
    const currentPath: string = this.route.snapshot.routeConfig?.path || '';
    this.auth.getAccessModuleForCurrentRoute(currentPath).subscribe(module => {
    this.access = module;
    });
    this.loadAmenityList();
    this.searchSubject.pipe(debounceTime(300)).subscribe(() => {
      this.onFilterChange();
    });
  }
  
  loading:boolean = true; // for loader on amennity list
  selectedAmenity: string  =  ""; //for delete icon
  isUpdate: boolean = false; //for update button
  formSave: boolean = false;
  createAmenity : AmenityRequest = {
    name: '',
    description: '',
    url: '',
    path: ''
  }
  amenityListPagination: AmenityListWithPagination = {
    amenityList: [],
    total: 0,
    pageNumber: 0,
    pageSize: 0
  }
  amenitiesList!: AmenityList[];

  // this is the object that will be used to show the validation errors
  validationErrors: { [key: string]: string } = {};

  showPagination = true;
  pageNumber: number = 1; // NgbPagination is 1-indexed
  pageSize: number = 10;
  totalItems: number = 0;
  searchText: string = '';
  //validate descriptioon field.
  wordCountExceeded: boolean = false;
  validateWordCount(value: string,length: number): void {
    const wordCount = value ? value.trim().length : 0;
    this.wordCountExceeded = wordCount > length;
  }


onSubmit(form: NgForm) {
  if (form.invalid) {
    Object.values(form.controls).forEach(control => control.markAsTouched());
    this.formSave = false;
    return;
  }
  this.formSave = true;
  if(this.isUpdate){
    this.updateAmenity(this.selectedAmenity,form);
    this.formSave = false;
    return;
  }
  const url = `${BASE_URL}/amenity`;
  this.http.post<ResponseObject>(url, this.createAmenity).subscribe(
    {
      next: (response) => {
        if(response.status){
          this.formSave = false;
          form.resetForm(this.resetForm());
          Object.assign(this.createAmenity, this.resetForm());
          this.loadAmenityList();
          this.notification.success( 'Success', 'Form submitted successfully',
          {
            nzPlacement: 'bottomRight', 
            nzDuration: 3000, // Optional: auto-close after 3s
          });
          this.validationErrors = {}; // Clear validation errors

        } else{
          this.formSave = false;
          if(response.data) {
            this.validationErrors = response.data;
          }
          this.notification.error('Error', 'Something went wrong',
          {
            nzPlacement: 'bottomRight',
            nzDuration: 3000,
          });
        }
      },
      error: (err) => {
        console.error('Error creating amenity:', err);
        this.formSave = false;
        if (err.error?.data) {
          this.validationErrors = err.error.data;
        }
      }
    });
}


  resetForm(): AmenityRequest {
    return {
      name: '',
      description: '',
      url: '',
      path: ''
    }
  }
// DELETE AMENITY
  onDeleteAmenity(name: string,modalContent: TemplateRef<any>) {
    this.selectedAmenity = name;
    this.modalService.open(modalContent, { centered: true });
  }
  confirmAmenityDelete(modal: any) {
    this.amenityService.deleteAmenity(this.selectedAmenity).subscribe({
      next: (response) => {
        modal.close();
        if (response.status) {
          this.notification.success('Success', 'Amenity deleted successfully',
          {
            nzPlacement: 'bottomRight',
            nzDuration: 3000,
          });
          this.loadAmenityList();
        } else {
          this.notification.error('Error', 'Something went wrong',
          {
            nzPlacement: 'bottomRight',
            nzDuration: 3000,
          });
        }
      }
    });
}
 //LOAD AMENITY LIST 
  loadAmenityList(){
    this.loading = true;
    this.amenityService.getAllAmenities(this.pageNumber-1,this.pageSize,this.searchText).subscribe(
      {
        next: (response) => {
          if(response.status){
            this.loading = false;
            this.amenityListPagination = response.data;
            this.amenitiesList = this.amenityListPagination.amenityList;
            this.totalItems = this.amenityListPagination.total;
            this.pageNumber = this.amenityListPagination.pageNumber + 1;
            this.pageSize = this.amenityListPagination.pageSize;
            if (this.amenityListPagination.total == 0 || this.totalItems <= this.pageSize) {
              this.showPagination = false;
            }
            else {
              this.showPagination = true;
            }
          } else{
            this.loading = false;
            this.notification.error('Error', 'Something went wrong',
            {
              nzPlacement: 'bottomRight',
              nzDuration: 3000,
            });
          }
        },
        error: (err) => {
          this.loading = false;
          console.error('Error fetching amenities:', err);
        }
      });
  }

  //UPDATE AMENITY
  onEditAmenity(name: string) {
    this.isUpdate = true;
    this.formSave = true;
    this.amenityService.fetchAmenityByName(name).subscribe({
      next: (response) => {
        if (response.status) {
          this.createAmenity = response.data;
          this.selectedAmenity = this.createAmenity.name;
          this.formSave = false;
          // this.notification.success('Success', 'Amenity fetched successfully',
          // {
          //   nzPlacement: 'bottomRight',
          //   nzDuration: 3000,
          // });
        } else {
          this.formSave = false;
          this.notification.error('Error', 'Something went wrong',
          {
            nzPlacement: 'bottomRight',
            nzDuration: 3000,
          });
        }
      },
      error: (err) => {
        this.formSave = false;
        console.error('Error fetching amenity:', err);
      }
    });
  }
  updateAmenity(name: string,form: NgForm) {
    this.createAmenity.name = this.createAmenity.name.trim();
    this.amenityService.updateAmenity(name, this.createAmenity).subscribe({
      next: (response) => {
        if (response.status) {
          this.isUpdate = false;
          form.resetForm(this.resetForm());
          Object.assign(this.createAmenity, this.resetForm());
          this.loadAmenityList();
          this.formSave = false;
          this.notification.success('Success', 'Amenity updated successfully',
          {
            nzPlacement: 'bottomRight',
            nzDuration: 3000,
          });
          
        } else {
          this.notification.error('Error', 'Something went wrong',
          {
            nzPlacement: 'bottomRight',
            nzDuration: 3000,
          });
        }
      },
      error: (err) => {
        console.error('Error updating amenity:', err);
      }
    });
  }

  // Pagination methods
  onPageChange(page: number): void {
    this.pageNumber = page;
    this.loadAmenityList();
  }
  onSearchChange(): void {
    this.pageNumber = 1; // Reset to first page when searching
    this.loadAmenityList();
  }
   //Adding  Debounce for Search Input, to avoid calling API on every keystroke
   private searchSubject = new Subject<void>();
   onSearchTextChanged() {
     this.searchSubject.next();
   }

    // Methods for filtering
  emptySearchText() {
    this.searchText = '';
    this.onFilterChange();
  }

  onFilterChange() {
    if (this.searchText?.trim()) {
     this.searchText = this.searchText.trim();
    }
    this.pageNumber = 1; // Reset to first page when ever filter is applied.
    this.loadAmenityList();
  }
  getShowingRange(): string {
    const start = (this.pageNumber - 1) * this.pageSize + 1;
    const end = Math.min(start + this.pageSize - 1, this.totalItems);
    return `Showing ${start}-${end} of ${this.totalItems}`;
  }

  //bulk  delete
  selectedAmenityNames: string[] = [];
  onAmenityCheckboxChange(amenityName: string, checked: boolean): void {
    if (checked) {
      if (!this.selectedAmenityNames.includes(amenityName)) {
        this.selectedAmenityNames.push(amenityName);
      }
    } else {
      this.selectedAmenityNames = this.selectedAmenityNames.filter(name => name !== amenityName);
    }
  }

  // For binding the checkbox state in HTML
  isAmenitySelected(amenityName: string): boolean {
    return this.selectedAmenityNames.includes(amenityName);
  }

  // Call backend with selected amenities
  onBulkDeleteAmenities(modalContent : TemplateRef<any>){
    this.modalService.open(modalContent,{ centered: true });
  }
  deleteSelectedAmenities(): void {
    if (this.selectedAmenityNames.length === 0) return;
     this.loading= true;
    this.http.post<ResponseObject>(`${BASE_URL}/amenities/delete-bulk`, this.selectedAmenityNames)
      .subscribe({
        next: (res) => {
          if(res.status){
            this.loading = false;
            this.loadAmenityList();
            this.selectedAmenityNames = []; // clear selection
          }else{
            this.loading = false;
            this.notification.error('Error', 'Something went wrong',
            {
              nzPlacement: 'bottomRight',
              nzDuration: 3000,
            });
          }  
        },
        error: (err) => {
          this.loading = false;
          console.error('Delete failed:', err)
          this.notification.error('Error', 'Something went wrong',
          {
            nzPlacement: 'bottomRight',
            nzDuration: 3000,
          });}
      });
  }

  confirmBulkAmenityDelete(modal: any) {
     modal.close();
    if (this.selectedAmenityNames.length === 0) return;
    this.loading= true;
    this.http.put<ResponseObject>(`${BASE_URL}/amenity/delete-bulk`, this.selectedAmenityNames)
      .subscribe({
        next: (res) => {
          if(res.status){
            this.loading = false;
            this.loadAmenityList();
            this.notification.success('Success', 'Amenity deleted successfully',
            {
              nzPlacement: 'bottomRight',
              nzDuration: 3000,
            });
            this.selectedAmenityNames = []; // clear selection
          }else{
            this.loading = false;
            this.notification.error('Error', 'Something went wrong',
            {
              nzPlacement: 'bottomRight',
              nzDuration: 3000,
            });
          }  
        },
        error: (err) => {
          this.loading = false;
          console.error('Delete failed:', err)
          this.notification.error('Error', 'Something went wrong',
          {
            nzPlacement: 'bottomRight',
            nzDuration: 3000,
          });}
      });
}

//amenity icon 

loadingAmenityIcon = false;
amenityIconUploaded = false;

async onAmenityIconSelected(event: any): Promise<void> {
  const file: File = event.target.files[0];
  if (!file) return;

   // Check image type
   const validTypes = ['image/png', 'image/jpeg', 'image/jpg'];
   if (!validTypes.includes(file.type)) {
     this.validationErrors['media'] = 'Only PNG or JPEG images are allowed.';
     event.target.value = '';
     return;
   }
 
   // Check image dimensions
   const dimensionsValid = await this.checkImageDimensions(file, 200, 200);
   if (!dimensionsValid) {
     this.validationErrors['media'] = 'Image must be exactly 200x200 pixels.';
     event.target.value = '';
     return;
   }

  // need to  add dimension validations and typr checking here.
  delete this.validationErrors['media'];
  this.loadingAmenityIcon = true;

  try {
    const fileName = file.name;
    const dateStr = new Date().toISOString().split('T')[0];
    const timestamp = new Date().getTime();
    const path = `amenities/${dateStr}/icon/${fileName}_${timestamp}`;

    const downloadUrl = await this.firebaseStorageService.uploadImage(file, path);

    // Save directly to AmenityRequest fields
    this.createAmenity.path = path;
    this.createAmenity.url = downloadUrl;

    this.amenityIconUploaded = true;
  } catch (error) {
    console.error('Amenity icon upload error:', error);
    this.validationErrors['media'] = 'Failed to upload icon. Please try again.';
  } finally {
    this.loadingAmenityIcon = false;
  }
}


deleteAmenityIcon(): void {
  const filePath = this.createAmenity.path;
  if (!filePath) return;

  this.loadingAmenityIcon = true;

  this.firebaseStorageService.deleteImage(filePath).then(() => {
    this.createAmenity.url = '';
    this.createAmenity.path = '';
    this.amenityIconUploaded = false;
    this.loadingAmenityIcon = false;
  }).catch(err => {
    console.error('Error deleting:', err);
    this.loadingAmenityIcon = false;
  });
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



}
