import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Routes } from 'src/app/constants/Routes';
import { AccessModule } from 'src/app/models/AccessModel';
import { BusinessNamesAndUuid } from 'src/app/models/BusinessResponse';
import { NotificationResponse } from 'src/app/models/NotificationResponse';
import { AlertService } from 'src/app/services/alert.service';
import { AuthService } from 'src/app/services/auth.service';
import { BusinessService } from 'src/app/services/business.service';
import { DataService } from 'src/app/services/data.service';
import { NotificationService } from 'src/app/services/notification.service';

@Component({
  selector: 'app-topbar',
  templateUrl: './topbar.component.html',
  styleUrls: ['./topbar.component.css']
})
export class TopbarComponent implements OnInit {

  access: AccessModule | null = null; //for access control
  canRead(): boolean {
    return !!this.access?.rx;
  }
  canWrite(): boolean {
    return !!this.access?.wx;
  }
  canViewNotifications(): Observable<boolean> {
    const currentPath: string = 'review-listing';
    return this.authService.getAccessModuleForCurrentRoute(currentPath).pipe(
      map((module: any) => !!module) // true if object exists, false if null
    );
  }

  readonly Routes=Routes;
  isVisible:boolean=false;
  currentUser:string='';
  isBusiness:boolean=false;
  userBusinesses: BusinessNamesAndUuid[]=[];
  selectedBusiness: string | null=null;
  isLoadingBusinesses: boolean = false;
  businessError: string = '';
  notifications!: NotificationResponse[];
  unreadCount: number = 0;

  isAdmin: boolean = false;
  constructor( private authService:AuthService,
               private router: Router,
               private businessService:BusinessService,
               private dataService:DataService,
               private notificationService:NotificationService,
               private alertService: AlertService
               ) { 

                this.currentUser=this.authService.getUser();
                this.isAdmin = this.authService.isAdmin();
                this.isBusiness=this.authService.isBusiness();
                this.updateUnreadCount();
            
                if (this.isBusiness) {
                  const userUuid = this.authService.getUserUuid();
                  // this.dataService.businessUuid
                  if (userUuid) {
                    this.fetchUserBusinesses(userUuid);
                  }
                }
                this.getAllNotifications();
               }

  ngOnInit(): void {
    // if(this.authService.isLoggedIn() && this.authService.getRole()==='2'){
    //   this.isVisible=true;
    // }
    // this.currentUser=this.authService.getUser();
    // this.isBusiness=this.authService.isBusiness();
    // console.log("🚀 ~ TopbarComponent ~ ngOnInit ~ this.isBusiness:", this.isBusiness)
    // this.updateUnreadCount();

    // if (this.isBusiness) {
    //   const userUuid = this.authService.getUserUuid();
    //   // this.dataService.businessUuid
    //   if (userUuid) {
    //     this.fetchUserBusinesses(userUuid);
    //   }
    // }
    // this.getAllNotifications();
  }


  logout(){
      this.authService.logout();
      this.router.navigate([Routes.AUTH_LOGOUT]);
  }

  fetchUserBusinesses(userUuid: string): void {
    this.isLoadingBusinesses = true;
    this.businessError = '';
    
    this.businessService.getBusinessesByUserUuid(userUuid)
      .subscribe({
        next: (businesses: BusinessNamesAndUuid[]) => {
          this.userBusinesses = businesses || [];
          this.isLoadingBusinesses = false;
          
          // Auto-select first business if only one exists
          if (this.userBusinesses.length > 0) {
            if(localStorage.getItem('business')){
              this.selectedBusiness=localStorage.getItem('business');
            }else{
              this.selectedBusiness = this.userBusinesses[0].businessUuid;
              localStorage.setItem("business", this.selectedBusiness);
            // this.dataService.businessUuid=this.userBusinesses[0].businessUuid;
            }
            this.dataService.setBusinessUuid(String(this.selectedBusiness));

            this.dataService.businessUuidSubjet$.next(true);
            
          }
          
          // If a business was previously selected, try to maintain the selection
          if (this.selectedBusiness) {
            const stillExists = this.userBusinesses.find(
              business => business.businessUuid === this.selectedBusiness
            );
            if (!stillExists) {
              this.selectedBusiness = this.userBusinesses[0].businessUuid;
            }
          }
        },
        error: (error) => {
          console.error('Error fetching user businesses:', error);
          this.businessError = 'Failed to load businesses. Please try again.';
          this.isLoadingBusinesses = false;
          this.userBusinesses = [];
        }
      });
  }

  get businessOptions() {
    return this.userBusinesses.map(b => ({
      label: b.businessName,
      value: b.businessUuid
    }));
  }
  
  selectBusiness(businessUuid: string){
    this.dataService.isSelectingBranch=true;
    this.dataService.setBusinessUuid(businessUuid);
    this.dataService.businessUuid=businessUuid;
    localStorage.setItem("business", this.dataService.businessUuid);
    this.dataService.isSelectingBranch=false;
    // this.router.navigate(['/business-review']);
    // this.router.navigate([Routes.DASHBOARD]);
    this.router.navigate([Routes.BUSINESS_DASHBOARD]);
  }

  getAllNotifications(){
    this.notificationService.getAllNotifications()
    .subscribe(
      (res)=>{
        if(res.status){
          this.notifications=res.data;
        }else{
          this.notifications=[];
        }
      }
    )
  }

  // onNotificationClick(notification: NotificationResponse): void {
  //   if (notification.category === 'REVIEW') {
  //     this.router.navigate(['/review-listing'], {
  //       queryParams: { status: 'PENDING' }
  //     });
  //   } 
  //   // else if (notification.category === 'CAMPAIGN') {
  //   //   // You can redirect to campaign-related pages here
  //   // }
  // }

  timeAgo(value: string | Date): string {
    if (!value) return '';
  
    const date = new Date(value);
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  
    if (seconds < 29) return 'Just now';
  
    const intervals: { [key: string]: number } = {
      'year': 31536000,
      'month': 2592000,
      'week': 604800,
      'day': 86400,
      'hour': 3600,
      'minute': 60,
      'second': 1
    };
  
    for (const interval in intervals) {
      const intervalSeconds = intervals[interval];
      const count = Math.floor(seconds / intervalSeconds);
      if (count > 0) {
        return `${count} ${interval}${count !== 1 ? 's' : ''} ago`;
      }
    }
  
    return '';
  }

  onNotificationClick(notification: NotificationResponse): void {
    this.notificationService.markAsRead(notification.id).subscribe(() => {
      notification.isRead = true;
      this.updateUnreadCount(); // update count
      if (notification.category === 'REVIEW') {
        this.router.navigate(['/review-listing'], {
          queryParams: { status: 'PENDING' }
        });
      }
    });
  }

  updateUnreadCount(): void {
    this.notificationService.countUnread().subscribe(count => {
      this.unreadCount = count;
    });
  }
  
  allNotification(){
    this.router.navigate(['/review-listing'], {
      queryParams: { status: 'PENDING' }
    });
  }

  showChangePasswordModal: boolean=false;
  editPassword: boolean=false;

  loggedInEmail: string | null=null;  // Fetched from auth service
  oldPassword: string = '';
  newPassword: string = '';

  showOldPassword: boolean = false;
  showNewPassword: boolean = false;


  startChangePassword(){
    this.loggedInEmail=this.authService.getUserEmail();
    this.showChangePasswordModal=!this.showChangePasswordModal;
    document.getElementById('openChangePasswordModal')?.click(); // Opens modal
  }

//   closeChangePasswordModal() {
//   this.showChangePasswordModal = false;
//   this.editPassword = false;
//   this.oldPassword = '';
//   this.newPassword = '';
// }

toggleEditPassword() {
  this.editPassword = !this.editPassword;
}

submitPasswordChange() {
  const uuid = this.authService.getUserUuid();
  if (!uuid) {
    this.alertService.showAlert('error', 'User not found');
    return;
  }

  this.authService.changePasswordForAdmin(uuid, this.oldPassword, this.newPassword)
    .subscribe({
      next: (res) => {
        if (res.status) {
          this.alertService.showAlert('success', res.message);
          document.getElementById('closeChangePasswordModal')?.click();
          this.logout();
        } else {
          this.alertService.showAlert('error', res.message);
          document.getElementById('closeChangePasswordModal')?.click();
          this.resetChangePasswordForm();
        }
      },
      error: () => {
        this.resetChangePasswordForm();
        document.getElementById('closeChangePasswordModal')?.click();
        this.alertService.showAlert('error', 'Something went wrong');
      }
    });
  }

  resetChangePasswordForm() {
  this.editPassword = false;
  this.oldPassword = '';
  this.newPassword = '';
  this.showOldPassword = false;
  this.showNewPassword = false;
}

}
