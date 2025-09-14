import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { BASE_URL, Routes } from 'src/app/constants/Routes';
import { FormControl, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { ResponseObject } from 'src/app/constants/ResponseObject';
import { LoaderService } from 'src/app/services/loader.service';
import { AuthService } from 'src/app/services/auth.service';
import { AlertService } from 'src/app/services/alert.service';


@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {

  email: string = '';
  password: string = '';
  errorMessage: string='';
  returnSecureToken: boolean = true;

  loginSuccessful = false;
  showPassword: boolean = false;

  showEnterPassword: boolean = true;
  isResetMode: boolean = false;
  resetStep: number=0; // 0 = enter email, 1 = enter otp/new password

  otp: string = '';
  newPassword: string = '';
  confirmPassword: string = '';

  resendOtpTimer: number = 60;
  canResendOtp: boolean = false;
  resendInterval: any;
  showNewPassword: boolean = false;
  
  readonly Routes=Routes;

  constructor(private http : HttpClient, 
    private router: Router,
    private loaderService: LoaderService,
    private authService : AuthService,
    private alertService: AlertService
    ) { }

  ngOnInit(): void {
  }

   // sequence of nav bar (left → right)
   NAV_SEQUENCE = [
    'dashboard',
    'business-listing',
    'add-category',
    'add-amenities',
    'campaign',
    'business-campaign',
    'all-users',
    'review-listing',
    'reports',
    'rewards'
  ];
  allowedRoutes: string[] = []; // array of allowed routes
login() {
  const payload = {
    email: this.email,
    password: this.password,
    returnSecureToken: this.returnSecureToken
  };

  this.loaderService.show();
  this.http.post<ResponseObject>(`${BASE_URL}/auth/login`, payload).subscribe({
    next: (res) => {
      this,this.loaderService.hide()
      if(res.status){
      this.loginSuccessful = true;
      this.errorMessage='';
      localStorage.setItem('token', res.data.idToken);
      localStorage.setItem('refresh-token', res.data.refreshToken);
      // Let AuthService decode and store role
      this.authService.setAllowedRoutes(res.data.allowedModules);
      this.allowedRoutes = this.authService.getAllowedRoutes().map(a => a.description); //array  of routes
      this.authService.initializeFromToken();
    
       if(this.authService.isBusiness()){
        this.router.navigate([Routes.BUSINESS_DASHBOARD]);
      }else{
        for (const route of this.NAV_SEQUENCE) {
          if (this.allowedRoutes.includes(route)) {
            this.router.navigate([route]);
            break;
          }
        }
      }
      }else{
        this.loginSuccessful = false;
        this.errorMessage='Incorrect email or password';
        this.alertService.showAlert('error',this.errorMessage);
        this.password='';
      }
    },
    error: (err) => {
      this.loaderService.hide();
      this.alertService.showAlert('error','Something went wrong');
      // this.errorMessage='Unknown error occured';
      console.error('Login failed:', err);
    }
  });
}

togglePasswordVisibility(){
  this.showPassword=!this.showPassword;
}

resetPassword() {
  this.isResetMode = true;
  this.resetStep = 0;
  this.email = '';
  this.otp = '';
  this.newPassword = '';
  this.confirmPassword = '';
}

isPasswordMismatch(): boolean {
  return (
    this.newPassword !== '' &&
    this.confirmPassword !== '' &&
    this.newPassword !== this.confirmPassword
  );
}

handleResetFlow() {
  if (this.resetStep === 0) {
    this.sendResetOtp();
  } else if (this.resetStep === 1) {
    this.confirmReset();
  }
}

sendResetOtp() {
  this.loaderService.show();
  this.http.post<ResponseObject>(`${BASE_URL}/auth/request-reset-password`, { email: this.email }).subscribe({
    next: (res) => {
      this.loaderService.hide();
      if (res.status) {
        this.resetStep = 1;
        this.startOtpTimer();
        this.alertService.showAlert('success', res.message);
      } else {
        this.alertService.showAlert('error', res.message);
      }
    },
    error: (err) => {
      this.loaderService.hide();
      this.alertService.showAlert('error', 'Failed to send OTP');
    }
  });
}

startOtpTimer() {
  this.resendOtpTimer = 60;
  this.canResendOtp = false;
  if (this.resendInterval) clearInterval(this.resendInterval);
  this.resendInterval = setInterval(() => {
    this.resendOtpTimer--;
    if (this.resendOtpTimer <= 0) {
      this.canResendOtp = true;
      clearInterval(this.resendInterval);
    }
  }, 1000);
}

resendOtp() {
  if (this.canResendOtp) {
    this.sendResetOtp();
  }
}

confirmReset() {
  if (this.newPassword !== this.confirmPassword) {
    this.alertService.showAlert('error', 'Passwords do not match');
    return;
  }
  this.loaderService.show();
  const payload = {
    email: this.email,
    otp: this.otp,
    newPassword: this.newPassword
  };
  this.http.post<ResponseObject>(`${BASE_URL}/auth/confirm-reset-password`, payload).subscribe({
    next: (res) => {
      this.loaderService.hide();
      if (res.status) {
        this.alertService.showAlert('success', res.message);
        this.isResetMode = false;
        this.resetStep = 0;
      } else {
        this.alertService.showAlert('error', res.message);
      }
    },
    error: (err) => {
      this.loaderService.hide();
      this.alertService.showAlert('error', 'Failed to reset password');
    }
  });
}

cancelReset() {
  this.isResetMode = false;
  this.resetStep = 0;
}

toggleNewPasswordVisibility(){
  this.showNewPassword=!this.showNewPassword;
}

}
