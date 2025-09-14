import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, RouterStateSnapshot, UrlTree , Router} from '@angular/router';
import { Observable } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { Routes } from '../constants/Routes';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  constructor(private auth: AuthService, private router: Router) { }
  
  canActivate(): boolean {
    if (!this.auth.isLoggedIn()) {
    // console.log('AuthGuard: User is not logged in');
      this.router.navigate([Routes.AUTH_LOGIN]);
      return false;
    }
    // console.log('AuthGuard: User is logged in');
    return true;
  }
  
}
