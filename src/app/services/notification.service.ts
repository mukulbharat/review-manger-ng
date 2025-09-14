import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BASE_URL } from '../constants/Routes';
import { ResponseObject } from '../constants/ResponseObject';
import { AlertService } from './alert.service';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {

  private baseUrl = `${BASE_URL}/notification`;

  constructor(private http:HttpClient,
              private alertService:AlertService) { }
  
  getAllNotifications(){
    return this.http.get<ResponseObject>(this.baseUrl)
    .pipe(
      map(response=>{
        if(response.status){
          return response;
        }else{
          this.alertService.showAlert('error','Something went wrong');
          throw new Error('Failed to fetch Reviews');
        }
      })
    );
  }

  markAsRead(id: number): Observable<any> {
    return this.http.put(`${this.baseUrl}/${id}`, {});
  }
  
  countUnread(): Observable<number> {
    return this.http.get<ResponseObject>(`${this.baseUrl}/count-unread`).pipe(
      map(res => res?.data ?? 0)
    );
  }
  

}
