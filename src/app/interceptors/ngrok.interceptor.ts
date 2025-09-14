import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpErrorResponse
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { DataService } from '../services/data.service';
import { AuthService } from '../services/auth.service';
import { catchError, switchMap } from 'rxjs/operators';

@Injectable()
export class NgrokInterceptor implements HttpInterceptor {

  constructor(private dataService:DataService,private  authService : AuthService) {}

  isAdmin: boolean = false;
  isBusiness: boolean = false;
  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<any>> {

    if (request.url.includes('/refresh-access-token')) {
      return next.handle(request); // Don't intercept token refresh call
    }
    const token = localStorage.getItem('token');
    request = this.prepareRequest(request, token);
  
    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status === 400 || error.status === 401 || error.status === 0)  {
          const refreshToken = localStorage.getItem('refresh-token');
          if (!refreshToken) {
            return throwError(() => error);
          }

          // Call tokenService to get new tokens
          return this.authService.refreshAccessToken(refreshToken).pipe(
            switchMap((res: any) => {
              if (res?.status && res.data?.id_token && res.data?.refresh_token) {
                // Save the new tokens
                localStorage.setItem('token', res.data.id_token);
                localStorage.setItem('refresh-token', res.data.refresh_token);
                this.authService.initializeFromToken(); // Update auth service with new token
                // Retry original request with new token
                const retryRequest = this.prepareRequest(request, res.data.id_token);
                return next.handle(retryRequest);
              } else {
                // console.error('Failed to refresh token', res);
                return throwError(() => new Error('Token refresh failed'));
              }
            }),
            catchError(() => {
              // console.error('Error during token refresh', error);
              return throwError(() => error);
            })
          );
        }
        // console.info('HTTP Error from :', error);
        return throwError(() => error);
      }
      )
    );
  }
 
  private prepareRequest(request: HttpRequest<any>, token: string | null): HttpRequest<any> {
    let headersConfig: { [name: string]: string | string[] } = {
      'ngrok-skip-browser-warning': 'true'
    };
  
    if (token) {
      headersConfig['Authorization'] = `Bearer ${token}`;
    }
  
    let params = request.params;
  
    const isBusiness = this.authService.isBusiness();
  
    if (this.dataService?.getCurrentBusinessUuid && this.dataService.getCurrentBusinessUuid() && isBusiness) {
      params = params.set('businessUuid', this.dataService.getCurrentBusinessUuid());
    }
  
    return request.clone({
      setHeaders: headersConfig,
      params: params
    });
  }
  
}
  
