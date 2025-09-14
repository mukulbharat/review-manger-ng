import { Injectable } from '@angular/core';
import { JwtHelperService } from '@auth0/angular-jwt';
import { ADMIN_ROLE_ID, BUSINESS_ROLE_ID } from '../constants/AppRoles';
import { ResponseObject } from '../constants/ResponseObject';
import { Observable, of } from 'rxjs';
import { BASE_URL } from '../constants/Routes';
import { HttpClient, HttpParams } from '@angular/common/http';
import { AccessModule } from '../models/AccessModel';
import { catchError, map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})

export class AuthService {

  private roleId: string | null = null;
  private user: string = '';
  private jwtHelper = new JwtHelperService();
  private allowedRoutes: AccessModule[] = [];
  private userUuid: string | null=null;
  private userEmail: string | null=null;

  initializeFromToken(): void {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        if (token) {
          const decoded: any = this.jwtHelper.decodeToken(token);
          this.roleId = decoded.roleId || null;

          this.user = decoded.name ;
          if(!this.user){
            this.user = this.roleId === BUSINESS_ROLE_ID ? 'User' : this.roleId === ADMIN_ROLE_ID ? 'Admin' : 'Custom User';
          }
          
          if(this.roleId === BUSINESS_ROLE_ID || this.roleId === ADMIN_ROLE_ID){ // earlier this.roleId === BUSINESS_ROLE_ID only had to change to get useruuid for changing password if some error occurs in business side try to revert
            this.userUuid = decoded.user_id || null;
            this.userEmail = decoded.email || null;

          }else{
            this.userUuid=null;
            this.userEmail=null;
          }
          
        } else {
          console.warn('Token expired');
          this.roleId = null;
          this.userUuid=null;
        }
      } catch (err) {
        console.error('Failed to decode token', err);
        this.roleId = null;
      }
    }
  }


  setRole(role: string) {
    this.roleId = role;
  }

  getRole(): string | null {
    return this.roleId;
  }

  setUser(user: string) {
    this.user = user;
  }
  getUser(): string {
    return this.user;
  }

  setAllowedRoutes(routes: AccessModule[]) {
    this.allowedRoutes = routes;
  }
  getAllowedRoutes(): AccessModule[] {
    return this.allowedRoutes;
  }
  
  isLoggedIn(): boolean {
    return !!this.roleId;
  }

  logout(): void {
    localStorage.clear();
    this.roleId = null;
  }

  constructor(private http: HttpClient) {
    this.initializeFromToken(); // Load on service creation
   }

   
  isAdmin(): boolean {
    return this.getRole() === ADMIN_ROLE_ID; // Replace with actual roleId for admin
  }

  isBusiness(): boolean {
    return this.getRole() === BUSINESS_ROLE_ID; // Replace with actual roleId for business
  }

  getUserUuid(): string | null{
    return this.userUuid;
  }

  refreshAccessToken(refreshToken: string): Observable<ResponseObject> {
    return this.http.get<ResponseObject>(`${BASE_URL}/auth/refresh-access-token`, {
      params: { refresh_token: refreshToken }
    });
  }

  getAccessModuleForCurrentRoute(routePath: string): Observable<AccessModule | null> {
    // If modules are already loaded, search immediately
    if (this.allowedRoutes && this.allowedRoutes.length > 0) {
      const found = this.allowedRoutes.find(mod => mod.description === routePath);
      return of(found || null);
    }
    const role = this.getRole();
    if (!role) {
      console.warn('No role found while trying to fetch access modules');
      return of(null);
    }
    const url = `${BASE_URL}/module/allowed/${role}`;
    return this.http.get<ResponseObject>(url).pipe(
      map(res => {
        if (res.status && res.data) {
          this.setAllowedRoutes(res.data);
          const found = res.data.find((mod: { description: string; }) => mod.description === routePath);
          return found || null;
        }
        console.warn('No access modules found in response');
        return null;
      }),
      catchError((err: any) => {
        console.error('Failed to fetch access modules:', err);
        return of(null);
      })
    );
  }

  getUserEmail(): string | null{
    return this.userEmail;
  }

  changePasswordForAdmin(uuid: string, oldPassword: string, newPassword: string) {
  const payload = {
    oldPassword: oldPassword,
    newPassword: newPassword
  };

  const params = new HttpParams().set('uuid', uuid);

  return this.http.post<ResponseObject>(
    `${BASE_URL}/auth/change-password`,
    payload,
    { params: params }
  );
}

  
}
