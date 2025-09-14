import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { Routes } from 'src/app/constants/Routes';
import { ResponseObject } from 'src/app/constants/ResponseObject';
import { HttpClient } from '@angular/common/http';
import { CategoryService } from 'src/app/services/category.service';
import { CategoryObject } from 'src/app/models/CategoryObject';
import { SubCategoryObject } from 'src/app/models/SubCategoryObject';
import { Input} from '@angular/core';
import { MediaService } from 'src/app/services/media.service';
import { SubCategoryService } from 'src/app/services/sub-category.service';
import { AlertService } from 'src/app/services/alert.service';
import { AuthService } from 'src/app/services/auth.service';
import { ActivatedRoute } from '@angular/router';
import { AccessModule } from 'src/app/models/AccessModel';

@Component({
  selector: 'app-add-sub-category',
  templateUrl: './add-sub-category.component.html',
  styleUrls: ['./add-sub-category.component.css']
})
export class AddSubCategoryComponent implements OnInit {

  selectedFile!: File;
  subCategoryName: string='';
  description: string='';
  wordCountExceeded: boolean = false;
  parentCategory!: number;
  errorMessage: string='';
  @Input() selectedCategoryId!:number;
  @Input() forUpdate!: boolean;
  selectedParentCategory!: string;
  categories!: CategoryObject[];
  subCategories!: SubCategoryObject[];
  @Input() subCategory: SubCategoryObject=new SubCategoryObject();
  subCategoryId!: number;
  isUploading=false;
  @Output() subCategoryForParent = new EventEmitter<SubCategoryObject>();
  savingData:boolean=false;
  previewUrl!: string;


  readonly Routes=Routes;

  constructor(private mediaService: MediaService,
              private http: HttpClient,
              private categoryService: CategoryService,
              private subCategoryService: SubCategoryService,
              private alertService: AlertService,
              private auth : AuthService, private route: ActivatedRoute) { }

  ngOnInit(): void {
    const currentPath: string = this.route.snapshot.routeConfig?.path || '';
    this.auth.getAccessModuleForCurrentRoute(currentPath).subscribe(module => {
    this.access = module;
    });
    this.loadCategories();
  }

  access: AccessModule | null = null; //for access control
  canRead(): boolean {
    return !!this.access?.rx;
  }
  canWrite(): boolean {
    return !!this.access?.wx;
  }


  loadCategories(): void {
    this.categoryService.getAllCategoriesWithSubCategories().subscribe({
      next: (categories) => {
      this.categories = categories;
      },
      error: (err) => {
        this.categories=[];
      }
    });
  }
  
  publish(){
    //REMOVE THESE UNECESSARUY CHECKS

    this.savingData=true;
    if (!this.subCategory.name || !this.subCategory.description) {
      this.alertService.showAlert('warning', 'Enter Sub-Category and Description both');
      return;
    }
    this.validateWordCount(this.subCategory.description);
    if (this.wordCountExceeded) {
      return; // Stop form submission
    }

    this.subCategory.parentCategoryId=this.selectedCategoryId;

    /**
     * CHECKING CREATE AND UPDATE METHOD
     */
    if (this.subCategory.id == 0) {
      this.createSubcategory(this.subCategory);
    } else {
      this.updateSubCategory(this.subCategory);
    }


  }

  uploadImage(){
    this.mediaService.isUploadingImage=true;
    this.mediaService.uploadFileAndGetURL(this.selectedFile, 'subCategory')
          .subscribe({
            next:(downloadURL)=>{
              // this.subCategory.url=downloadURL;
              this.previewUrl=downloadURL;
          }
        })
  }
 

  createSubcategory(subCategoryData:SubCategoryObject){
    if(this.previewUrl){
      subCategoryData.url=this.previewUrl;
    }
    this.subCategoryService.createCategory(subCategoryData)
    .subscribe(
      (res) => {
        this.savingData=false;
        if(res.status){
          this.errorMessage='';
          // this.loadCategories();
          this.subCategoryForParent.emit(subCategoryData);  // Emit the data to parent
          this.alertService.showAlert('success',"Sub-Category created successfully");
          this.resetForm();
        }else{
          this.errorMessage='Sub Category creation failed';
          this.alertService.showAlert('error',this.errorMessage);
        }
      },
      err=>{
        this.savingData=false;
        this.errorMessage= err.error?.message || 'Error';
        this.alertService.showAlert('error',this.errorMessage);
      }
    );
  }

  updateSubCategory(subCategoryData:SubCategoryObject){
    if(this.previewUrl){
      subCategoryData.url=this.previewUrl;
    }
    this.subCategoryService.updateSubCategories(subCategoryData)
    .subscribe(
      (res)=>{
        this.savingData=false;
        if(res.status){
        this.errorMessage='';
        this.subCategoryForParent.emit(subCategoryData);  // Emit the data to parent
        this.alertService.showAlert('success',"Sub-Category updated successfully");
        this.resetForm();
        }else{ 
          this.errorMessage='Sub Category update failed';
          this.alertService.showAlert('error',this.errorMessage);
        }
      },
      err=>{
        this.savingData=false;
        this.errorMessage= err.error?.message || 'Error';
        this.alertService.showAlert('error',this.errorMessage);
      }
    );
  }

  resetForm() {
    this.subCategory= new SubCategoryObject();
    this.selectedCategoryId=0;
    this.isUploading = false;
    this.previewUrl = '';
  }



  // onFileSelected(event: any) {
    
  //   this.selectedFile = event.target.files[0];
  //   this.uploadImage();
  // }
  onFileSelected(event: any) {
    const file: File = event.target.files[0];
    if (!file) return;
  
    const validTypes = ['image/png', 'image/jpeg', 'image/jpg'];
    if (!validTypes.includes(file.type)) {
      this.alertService.showAlert('error', 'Only PNG or JPEG images are allowed');
      event.target.value = '';
      return;
    }
  
    this.checkImageDimensions(file, 200, 200).then((isValid) => {
      if (!isValid) {
        this.alertService.showAlert('error', 'Image must be exactly 200x200 pixels');
        event.target.value = '';
        return;
      }
  
      this.selectedFile = event.target.files[0];
      this.uploadImage();
    });
  }

  checkImageDimensions(file: File, requiredWidth: number, requiredHeight: number): Promise<boolean> {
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
  
validateWordCount(value: string): void {
  const wordCount = value ? value.trim().split(/\s+/).length : 0;
  this.wordCountExceeded = wordCount > 1000;
}
removeImage() {
  this.previewUrl = '';
  this.subCategory.url = ''; // Optional: remove from form too
}

}
