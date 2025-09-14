import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, RouterStateSnapshot, UrlTree , Router} from '@angular/router';
import { Observable, of } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { BASE_URL, Routes } from '../constants/Routes';
import { HttpClient } from '@angular/common/http';
import { ResponseObject } from '../constants/ResponseObject';
import { catchError, map } from 'rxjs/operators';


@Injectable({
  providedIn: 'root'
})
export class RoleGuard implements CanActivate {
  constructor(private auth: AuthService, private router: Router , private http : HttpClient) {}

  canActivate(route: ActivatedRouteSnapshot): Observable<boolean> {
    const currentRoute = route.routeConfig?.path!;
    const existingModules = this.auth.getAllowedRoutes();
    if (existingModules && existingModules.length > 0) {
      // If already available, use them directly
      const allowed = existingModules.some(mod => mod.description === currentRoute);
      if (!allowed) this.router.navigate([Routes.UNAUTHORIZED]);
      return of(allowed);
    }
  
    const role = this.auth.getRole();
    const url = `${BASE_URL}/module/allowed/${role}`;
    return this.http.get<ResponseObject>(url).pipe(
      map((res) => {
        if (res.status && res.data) {
          this.auth.setAllowedRoutes(res.data);
  
          const allowed = res.data.some((mod: { description: string; }) => mod.description === currentRoute);
          if (allowed) return true;
        }
        this.router.navigate([Routes.UNAUTHORIZED]);
        return false;
      }),
      catchError((err) => {
        console.error('Failed to fetch allowed modules:', err);
        this.router.navigate([Routes.UNAUTHORIZED]);
        return of(false);
      })
    );
  }
  
  
  }
