import { Component, OnInit } from '@angular/core';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { CouponListingAndCountDto, UserCouponResponseDto } from 'src/app/models/Rewards';
import { AlertService } from 'src/app/services/alert.service';
import { RewardsService } from 'src/app/services/rewards.service';

@Component({
  selector: 'app-rewards',
  templateUrl: './rewards.component.html',
  styleUrls: ['./rewards.component.css']
})
export class RewardsComponent implements OnInit {

  pageNumber: number=1;
  pageSize: number=10;
  searchText!: string;
  couponListing: CouponListingAndCountDto = {
    couponListingDtoList: [],
    totalCoupons: 0,
    assignedCoupons: 0,
    nonAssignedCoupons: 0,
    totalItems: 0
  };
  
  loading: boolean=true;
  searchTextChange= new Subject<string>();

  showCouponListing: boolean=true;
  totalUserCoupon!: number;
  userCouponListing: UserCouponResponseDto[]=[];

  constructor(private rewardsService: RewardsService,
              private alertService: AlertService) { }

  ngOnInit(): void {
    this.getCouponListing();
    this.searchTextChange
    .pipe(
      debounceTime(300),
      distinctUntilChanged()
    )
    .subscribe((keyword:string)=>{
      this.searchBarOnKeyword(keyword);
    });
  }

  getCouponListing(){
    this.rewardsService.getAllCoupons(this.pageNumber,this.pageSize,this.searchText).subscribe(
      (res)=>{
        if(res.status){
          this.loading=false;
          this.couponListing=res.data;
        }else{
          this.loading=false;
          this.couponListing.couponListingDtoList=[];
        }
      }
    )
  }

  searchBar(event:any, showBusiness:boolean){
    const keyword=event.target.value;
    // this.showBusiness=showBusiness;
    this.searchTextChange.next(keyword);
  }

  searchBarOnKeyword(event:any){
    this.searchText=event.trim();

    if(this.searchText.length==0)
    {
      if(this.showCouponListing){
      this.getCouponListing();
      }else{
        this.getUserCouponListing();
      }
    }
    else{
      if(this.showCouponListing){
      this.loading=true;
      this.rewardsService.getAllCoupons(this.pageNumber,this.pageSize,this.searchText).subscribe(
        (res)=>{
          if(res.status){
            this.loading=false;
            this.couponListing=res.data;
          }else{
            this.loading=false;
            this.couponListing.couponListingDtoList=[];
          }
        },error=>{
          this.loading=false;
          this.alertService.showAlert('error', 'Search failed');
          this.couponListing = new CouponListingAndCountDto();
        }
      )
    }else{
      this.loading=true;
      this.rewardsService.getUserCoupons(this.pageNumber, this.pageSize, this.searchText).subscribe(
    (res)=>{
      if(res.status){
        this.loading=false;
        this.userCouponListing=res.data;
        this.totalUserCoupon=res.totalItems;
      }else{
        this.loading=false;
        this.userCouponListing=[];
        this.totalUserCoupon=0;
      }
    },error=>{
          this.loading=false;
          this.alertService.showAlert('error', 'Search failed');
          this.userCouponListing = [];
        }
  )
    }
    }
  }

  getShowingRange(): string {
    const start = (this.pageNumber - 1) * this.pageSize + 1;
    if(this.showCouponListing){
    const end = Math.min(start + this.pageSize - 1, this.couponListing.totalItems);
    return `Showing ${start}-${end} of ${this.couponListing.totalItems}`;
  }else{
    const end = Math.min(start + this.pageSize - 1, this.totalUserCoupon);
    return `Showing ${start}-${end} of ${this.totalUserCoupon}`;
  }
  }

  onPageChange(page: number){      
    this.pageNumber = page;
    if(this.showCouponListing){
    this.getCouponListing();
    }else{
      this.getUserCouponListing();
    }
  }

  shouldShowPagination(): boolean {
    if(this.showCouponListing){
     if(this.couponListing.couponListingDtoList.length < this.pageSize && this.pageNumber==1){
      return false;
     }else{
      return true;
     }
     }else{
      if(this.totalUserCoupon<this.pageSize && this.pageNumber==1)
        return false;
      else return true;
     }
  }

showCouponsListing(){
this.showCouponListing=true;
this.pageNumber=1;
this.searchText='';
this.loading=true;
this.getCouponListing();
}

showUserCouponsListing(){
  this.showCouponListing=false;
  this.pageNumber=1;
  this.searchText='';
  this.loading=true;
  this.getUserCouponListing()
}

getUserCouponListing(){
  this.rewardsService.getUserCoupons(this.pageNumber, this.pageSize, this.searchText).subscribe(
    (res)=>{
      if(res.status){
        this.loading=false;
        this.userCouponListing=res.data;
        this.totalUserCoupon=res.totalItems;
      }else{
        this.loading=false;
        this.userCouponListing=[];
        this.totalUserCoupon=0;
      }
    }
  )
}

}
