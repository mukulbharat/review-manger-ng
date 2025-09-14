import { HttpClient} from '@angular/common/http';
import { Component, OnInit, TemplateRef } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { BASE_URL, Routes } from 'src/app/constants/Routes';
import { ResponseObject } from 'src/app/constants/ResponseObject';
import { CategoryObject } from 'src/app/models/CategoryObject';
import { CategoryService } from 'src/app/services/category.service';
import { SubCategoryObject } from 'src/app/models/SubCategoryObject';
import { MediaService } from 'src/app/services/media.service';
import { AlertService } from 'src/app/services/alert.service';
import { SubCategoryService } from 'src/app/services/sub-category.service';
import { NzModalService } from 'ng-zorro-antd/modal';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { AccessModule } from 'src/app/models/AccessModel';
import { AuthService } from 'src/app/services/auth.service';
import { ActivatedRoute } from '@angular/router';



@Component({
  selector: 'app-add-category',
  templateUrl: './add-category.component.html',
  styleUrls: ['./add-category.component.css']
})
export class AddCategoryComponent implements OnInit {

  selectedFile!: File;
  categoryName: string='';
  description: string='';
  errorMessage: string='';
  isUploading=false;
  searchText: string='';
  categories!: CategoryObject[];      
  category: CategoryObject= new CategoryObject();
  filteredCategories!: CategoryObject[];    
  subCategories!: SubCategoryObject[];
  subCategory: SubCategoryObject=new SubCategoryObject();
  filteredSubCategories!: SubCategoryObject[];
  categoryId!: number;
  subCategoryId!: number;
  forUpdate: boolean=false;
  showCategoryForm: boolean=true;
  // isSearchOn: boolean=false;
  wordCountExceeded: boolean = false;
  pageNumber:number =1;
  pageSize:number =7;
  totalItems:number =0;
  isVisible = false; 
  savingData:boolean=false;
  selectedCategoryIds: number[]=[];
  selectedSubCategoryIds: number[]=[];
  // isChecked: boolean=false
  loading=false;
  previewUrl!:string;
  iconLoading=false;
  
  
  readonly Routes=Routes;
  canWriteFlag = false; // for disablinf drag feature on read access
  constructor(private mediaService: MediaService,
              private http: HttpClient,
              private categoryService: CategoryService,
              private alertService: AlertService,
              private modalService: NzModalService,
              private modaalService: NgbModal,
              private subCategoryService: SubCategoryService,private auth : AuthService, private route: ActivatedRoute) { }

  ngOnInit(): void {

    const currentPath: string = this.route.snapshot.routeConfig?.path || '';
    this.auth.getAccessModuleForCurrentRoute(currentPath).subscribe(module => {
    this.access = module;
    });
    this.canWriteFlag = this.canWrite();
    this.loadCategories();
    this.loadSubCategories();
  }


  access: AccessModule | null = null; //for access control
  canRead(): boolean {
    return !!this.access?.rx;
  }
  canWrite(): boolean {
    return !!this.access?.wx;
  }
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
  
      this.selectedFile = file;
      this.iconLoading = true;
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
  
  

   isCategoryObject(obj: any): obj is CategoryObject {
    return obj && typeof obj === 'object' && 'name' in obj && !('parentCategoryId' in obj);
  }
  
   isSubCategoryObject(obj: any): obj is SubCategoryObject {
    return obj && typeof obj === 'object' && 'parentCategoryId' in obj;
  }

  selectedItem!:any;
  showModal(data: CategoryObject | SubCategoryObject,modalContent: TemplateRef<any>): void {
    this.selectedItem=data;
    this.isVisible = true;
    this.modaalService.open(modalContent, { centered: true });
  }

  handleOk(): void {
      if(this.isCategoryObject( this.selectedItem)){
        this.category= this.selectedItem;
        // this.deleteCategory(this.category)
        this.deleteCategory(this.category.id);
    }
    else if(this.isSubCategoryObject( this.selectedItem)){
        this.subCategory= this.selectedItem;
        this.deleteSubCategory(this.subCategory.id);
    }
  }

  handleCancel(): void {
    this.modaalService.dismissAll();;
  }

  isCategoryChecked(id:number,checked:boolean){
    if(checked){
    this.selectedCategoryIds.push(id);
    }
    if(!checked){
      const index=this.selectedCategoryIds.indexOf(id);
      this.selectedCategoryIds.splice(index,1);
    }
  }
  
  isSubCategoryChecked(id:number, checked:boolean){
    if(checked){
      this.selectedSubCategoryIds.push(id);
    }
    if(!checked){
        const index=this.selectedSubCategoryIds.indexOf(id);

        if(index>-1){
      this.selectedSubCategoryIds.splice(index,1);
        }    
    }
    
  }
  openConfirmationModal(modalContent: TemplateRef<any>){
    this.modaalService.open(modalContent, { centered: true });

  }
  delete(){
    if(this.selectedCategoryIds.length>0 || this.selectedSubCategoryIds.length>0){
    this.categoryService.deleteBulkCategories(this.selectedCategoryIds,this.selectedSubCategoryIds).subscribe(
      (res)=>{
        if(res.status){
          this.alertService.showAlert('success','Item(s) deleted successfully');
          this.selectedCategoryIds=[];
          this.selectedSubCategoryIds=[];
          this.loadCategories();
        }
        else{
          this.alertService.showAlert('error','Deletion failed');
          this.selectedCategoryIds=[];
          this.selectedSubCategoryIds=[];
        }
      },
      (error)=>{
        this.alertService.showAlert('error','Deletion(s) failed');
      }
    )
    }else{
      this.handleOk();
    }
    this.modaalService.dismissAll();
    // this.loadCategories();
  }


  showSubCategories(category: CategoryObject,i:number){
    this.subCategories=category.subCategories;
    this.categories.forEach((cat, index) => {
      if (index !== i) {
        cat.showSubCategories = false;
      }
    });
    this.categories[i].showSubCategories=!this.categories[i].showSubCategories;
  }

  onCategoryClick(index: number) {
    this.setShowCategoryForm(true);
    this.category = { ...this.categories[index] };
    this.forUpdate=true;
    this.categoryId=this.categories[index]?.id;
  }

  selectedCategoryIndex:number=0;
  selectedSubCategoryIndex:number=0;
  onSubCategoryClick(categoryIndex: number , subCategoryIndex : number) {
    this.setShowCategoryForm(false);
    this.selectedCategoryIndex=categoryIndex;
    this.selectedSubCategoryIndex=subCategoryIndex;
    this.forUpdate=true;
    this.subCategory={...this.categories[categoryIndex].subCategories[subCategoryIndex]};
    this.categoryId=this.categories[categoryIndex].id;
  }

  

  indexShown(categoryIndex:number){
    // return (this.pageNumber-1)*categoryIndex+categoryIndex+1;
    return (this.pageNumber-1)*this.pageSize+categoryIndex+1;
  }

  onSubCategorySearchClick(subCategory:SubCategoryObject) {
    this.setShowCategoryForm(false);
    this.forUpdate=true;
    this.subCategory=subCategory;
    this.categoryId=subCategory.parentCategoryId;
  }

  onSearchChange(event: any): void{
    const keyword = event.target.value.trim();
    this.searchText=keyword;
    
    if(this.searchText.length==0){
      this.loadCategories();
    }
  else{
    this.searchDataByName(this.searchText);
  }

  }

   closeSearch(): void{
    // this.isSearchOn=false;
    this.searchText='';
    this.loadCategories();
   }
  

  searchDataByName(keyword: string){
    this.categoryService.searchCategoriesByName(keyword)
    .subscribe(res => {
      if (res.status) {
        this.categories = res.data.categories;
        this.filteredCategories = res.data.categories;
        this.subCategories=res.data.subCategories;
        this.totalItems=res.totalItems;
        this.filteredSubCategories = res.data.subCategories;
      }else{
        this.filteredCategories=[];
        this.filteredSubCategories=[];
      }
    },error =>{
      this.filteredCategories=[];
      this.filteredSubCategories=[];
    }
    );
  }

publish(){

  this.savingData=true;
  if (!this.category.name || !this.category.description) {
    this.savingData=false;
    this.alertService.showAlert('warning','Enter Category and Description both');
    return;
  }

  this.isUploading=true;

  this.validateWordCount(this.category.description);
  if (this.wordCountExceeded) {
    return; // Stop form submission
  }


  if(this.category!.id ==0)
  {
    this.createCategory(this.category);
  }else{
    this.updateCategory(this.category);
  }
}

uploadImage(){
  this.mediaService.isUploadingImage=true;
    this.mediaService.uploadFileAndGetURL(this.selectedFile, 'category')
          .subscribe({
            next:(downloadURL)=>{
              // this.category.url=downloadURL;
              this.previewUrl=downloadURL;
              this.iconLoading=false;
          },
          error: (err)=>{
            this.alertService.showAlert('error', 'Image upload failed');
            this.iconLoading=false;
          }
        })
}

  createCategory(categoryData: CategoryObject) {
    this.savingData=true;

    // if(this.selectedFile){
    //   this.mediaService.isUploadingImage = true;

    // this.mediaService.uploadFileAndGetURL(this.selectedFile, 'category').subscribe({
    //   next: (downloadURL) => {
    //     console.log('download url of icon', downloadURL);
    //     categoryData.url = downloadURL;
    //     this.sendCategoryData(categoryData);
    //   },
    //   error: (err) => {
    //     this.savingData = false;
    //     this.alertService.showAlert('error', 'Image upload failed');
    //     console.error('Firebase upload error:', err);
    //   }
    // });
    if(this.previewUrl){
      categoryData.url=this.previewUrl;
      this.sendCategoryData(categoryData)
    } else{
      this.sendCategoryData(categoryData);
    }
    // this.categoryService.createCategory(categoryData)
    //   .subscribe(
    //     (res) => {
    //       this.savingData=false;
    //       if (res.status) {
    //         console.log("category saved", res.message);
    //         this.errorMessage = '';
    //         this.alertService.showAlert('success', 'Category created successfully');
    //         this.loadCategories();
    //         this.resetForm();
    //       } else {
    //         this.errorMessage = res.message;
    //         this.alertService.showAlert('error', this.errorMessage);
    //         console.log('Category creation failed:', res.message);
    //       }
    //     },
    //     err => {
    //       this.savingData=false;
    //       this.errorMessage = err.error?.message || 'Error';
    //       this.alertService.showAlert('error', this.errorMessage);
    //       console.error('Error Saving Category', err);
    //     }
    //   );
  }

  updateCategory(categoryData: CategoryObject)
  {
    // if(this.selectedFile){
    //   this.mediaService.isUploadingImage = true;

    // this.mediaService.uploadFileAndGetURL(this.selectedFile, 'category').subscribe({
    //   next: (downloadURL) => {
    //     categoryData.url = downloadURL;
    //     this.sendCategoryData(categoryData);
    //   },
    //   error: (err) => {
    //     this.savingData = false;
    //     this.alertService.showAlert('error', 'Image upload failed');
    //     console.error('Firebase upload error:', err);
    //   }
    // });
    if(this.previewUrl){
      categoryData.url=this.previewUrl;
    } else{
      this.sendCategoryData(categoryData);
    }
    // this.categoryService.updateCategories(categoryData)
    //   .subscribe(
    //     (res)=>{
    //       this.savingData=false;
    //       if(res.status){
    //       console.log(res.data);
    //       console.log("Update Done",res.message);
    //       this.errorMessage='';
    //       this.alertService.showAlert('success','Category updated successfully');
    //       this.loadCategories();
    //       this.resetForm();
    //       }else{ 
    //         this.errorMessage=res.message;
    //         this.alertService.showAlert('error',this.errorMessage);
    //         console.log(res.data);
    //         console.log('Category updation failed:',res.message);
    //       }
    //     },
    //     err=>{
    //       this.savingData=false;
    //       this.errorMessage= err.error?.message || 'Error';
    //       this.alertService.showAlert('error',this.errorMessage);
    //       console.error('Error updating category', err);
    //     }
    //   );
  }


    resetForm() {
      this.isUploading = false;
      if(this.showCategoryForm){
        this.category=new CategoryObject();
        this.previewUrl='';
      }else{
        this.subCategory=new SubCategoryObject();
        this.categoryId=0;
      }
    }

    

    // deleteCategory(categoryData: CategoryObject) {
      deleteCategory(id: number) {
      // if (!categoryData.id) {
        if (!id) {
        this.alertService.showAlert('error','Invalid category');
        this.modaalService.dismissAll();;
        return;
      }
  
      this.categoryService.deleteCategory(id).subscribe({
        next: (response) => {
          this.modaalService.dismissAll();

          if (response.status) {
            // this.alertService.showAlert('success', response.message);
            this.alertService.showAlert('success', 'Item(s) deleted successfully.');
            // Reload categories or remove from list
            this.loadCategories(); // or filter out deleted category
            this.resetForm();
          } else {
            console.error('Failed:', response.message);
            this.alertService.showAlert('error', response.message);
          }
        },
        error: (err) => {
          this.modaalService.dismissAll();;
          this.alertService.showAlert('error', 'Something went wrong while deleting category');
        }
      });
    }

    // deleteSubCategory(subCategoryData: SubCategoryObject){
      deleteSubCategory(id:number){
    if(!id){
      this.modaalService.dismissAll();;
      this.alertService.showAlert('error','Invalid Sub-Category');
      return;
    }
    this.subCategoryService.deleteSubCategory(id)
    .subscribe({
      next: (response)=>{
        this.modaalService.dismissAll();;
        if(response.status){
          this.alertService.showAlert('success', 'Item(s) deleted successfully.');
          this.pageNumber=1;
          this.loadCategories();
          this.resetForm();
        }
        else{
          console.error('Failed:', response.message);
          this.alertService.showAlert('error',response.message);
        }
      },
      error: (err) => {
        this.modaalService.dismissAll();;
        console.error('API error:', err);
        this.alertService.showAlert('error', 'Something went wrong while deleting Sub-Category');
      }
    });

    }

    

    loadCategories(){
      this.loading=true;
      const pageIndex=this.pageNumber-1;
      this.categoryService.getAllPaginatedCategoriesWithSubCategories(pageIndex,this.pageSize).subscribe(
        (res)=>{
          if(res.status){
            this.loading=false;
            this.categories=res.data;
            this.totalItems=res.totalItems;
          }
          else{
            this.loading=false;
            this.categories=[];
          }
        },
        (error)=>{
          this.loading=false;
        }
      );
    }

    onPageChange(page: number){      
      this.pageNumber = page;
      this.loadCategories();
    }



    //todo:use service layer
    loadSubCategories() {
      this.http.get<ResponseObject>(`${BASE_URL}/sub-category`)
        .subscribe(res => {
          if(res.status){
          this.subCategories = res.data;
          this.filteredSubCategories = res.data; // Initially show all
          }else{
            console.error('Failed to load subcategories:', res.message);
          }
        });
      }
    

validateWordCount(value: string): void {
  const wordCount = value ? value.trim().split(/\s+/).length : 0;
  this.wordCountExceeded = wordCount > 1000;
}


  setShowCategoryForm(status:boolean=true){
    this.showCategoryForm=status;
  }

  receiveSubcategory(data:any){
    if(data.id==0){
      this.loadCategories();
    }else{
    this.categories[this.selectedCategoryIndex].subCategories[this.selectedSubCategoryIndex]=data;
    }
  }

  dropCategory(event: CdkDragDrop<any[]>) {
    moveItemInArray(this.categories, event.previousIndex, event.currentIndex);
    this.updateCategoryPriorities();
  }

  updateCategoryPriorities(): void {
    const reorderedPayload = this.categories.map((cat, index) => ({
      id: cat.id,
      priority: index + 1
    }));

    this.categoryService.updateCategoryPriorities(reorderedPayload).subscribe({
      next: () => {
        this.alertService.showAlert('success','Category priorities updated successfully');
      },
      error: () => {
        this.alertService.showAlert('error','Failed to update priorities');
      }
    });
  }

  sendCategoryData(categoryData: CategoryObject){
    if(categoryData.id==0){
    this.categoryService.createCategory(categoryData)
      .subscribe(
        (res) => {
          this.savingData=false;
          if (res.status) {
            this.errorMessage = '';
            this.alertService.showAlert('success', 'Category created successfully');
            this.loadCategories();
            this.resetForm();
          } else {
            this.errorMessage = res.message;
            this.alertService.showAlert('error', this.errorMessage);
          }
        },
        err => {
          this.savingData=false;
          this.errorMessage = err.error?.message || 'Error';
          this.alertService.showAlert('error', this.errorMessage);
          console.error('Error Saving Category', err);
        }
      );
  }else{
    this.categoryService.updateCategories(categoryData)
      .subscribe(
        (res)=>{
          this.savingData=false;
          if(res.status){
          this.errorMessage='';
          this.alertService.showAlert('success','Category updated successfully');
          this.loadCategories();
          this.resetForm();
          }else{ 
            this.errorMessage=res.message;
            this.alertService.showAlert('error',this.errorMessage);
          }
        },
        err=>{
          this.savingData=false;
          this.errorMessage= err.error?.message || 'Error';
          this.alertService.showAlert('error',this.errorMessage);
          console.error('Error updating category', err);
        }
      );
  }
  }

  removeImage() {
    this.previewUrl = '';
    this.category.url = ''; // Optional: remove from form too
  }
  
}
