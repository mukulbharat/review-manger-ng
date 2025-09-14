import { Injectable } from '@angular/core';
import { BASE_URL } from '../constants/Routes';
import { Observable } from 'rxjs';
import { ResponseObject } from '../constants/ResponseObject';
import { HttpClient, HttpParams } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { AlertService } from './alert.service';

@Injectable({
  providedIn: 'root'
})
export class UserService {

  private baseUrl = `${BASE_URL}/user`;

  constructor(private http:HttpClient, private alertService:AlertService) { }

  getAllUsers(pageNumber:number, pageSize:number, statusIds:number[], userSearch:string, genders:string[], minAge:number | null, maxAge:number | null,states:string[], cities:string[], 
    startDate: Date | null,
    endDate: Date | null,
    source: string[],
    refCode: string[]
    ):Observable<ResponseObject>
  {

    let params=new HttpParams()
    .set('pageNumber', pageNumber.toString())
    .set('pageSize', pageSize.toString())

    if (statusIds) {
      // statusIds.forEach(statusId => {
        params = params.append('statusIds', statusIds.toString());
      // });
    }
    if (userSearch && userSearch.trim() !== '') {
      params = params.set('userSearch', userSearch.trim());
    }

    if(genders){
      params=params.append('genders',genders.toString());
    }

    if (minAge !== null && minAge !== undefined) {
      params = params.set('minAge', minAge.toString());
    }
  
    if (maxAge !== null && maxAge !== undefined) {
      params = params.set('maxAge', maxAge.toString());
    }
    if(states){
      params=params.append('states', states.toString());
    }
    if(cities){
      params=params.append('cities', cities.toString());
    }

    if(startDate && endDate){
      // params=params.append('startDate', startDate.toString());
      // params=params.append('endDate', endDate.toString());
      const formattedStartDate = startDate.toISOString().split('T')[0]; // "2025-07-01"
      const formattedEndDate = endDate.toISOString().split('T')[0];     // "2025-07-12"

      params = params.append('startDate', formattedStartDate);
      params = params.append('endDate', formattedEndDate);
    }

    if(source){
      params=params.append('source',source.toString());
    }

    if(refCode){
      params=params.append('refCode',refCode.toString());
    }

    return this.http.get<ResponseObject>(this.baseUrl,{ params })
    .pipe(
      map(response =>{
        if(response.status){
          return response;
        }else{
          throw new Error('Failed to get users');
        }
      })
    );

  }

  getMonthlyStats(year?: number): Observable<ResponseObject> {
    let params = new HttpParams();
    if (year) {
      params = params.set('year', year.toString());
    }
    return this.http.get<ResponseObject>(`${this.baseUrl}/user-source-monthly`, { params });
  }

  getWeeklyStats(year?: number, month?: number): Observable<ResponseObject> {
    let params = new HttpParams();
    if (year) {
      params = params.set('year', year.toString());
    }
    if (month) {
      params = params.set('month', month.toString());
    }
    return this.http.get<ResponseObject>(`${this.baseUrl}/user-source-weekly`, { params });
  }

  getDailyStats(year?: number, month?: number): Observable<ResponseObject> {
    let params = new HttpParams();
    if (year) {
      params = params.set('year', year.toString());
    }
    if (month) {
      params = params.set('month', month.toString());
    }
    return this.http.get<ResponseObject>(`${this.baseUrl}/user-source-daily`, { params });
  }

  getGenderWiseCounts():Observable<ResponseObject> {
    return this.http.get<ResponseObject>(`${this.baseUrl}/gender-wise-count`)
  }

  getAgeWiseCounts():Observable<ResponseObject> {
    return this.http.get<ResponseObject>(`${this.baseUrl}/age-group-count`)
  }

  downloadUserData(){
    this.http.post(`${BASE_URL}/export-users`, {} ,{responseType: 'blob'})
    .subscribe((blob: Blob) => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'user_data.xlsx';
      a.click();
      window.URL.revokeObjectURL(url);
    },
      (err) => {
        console.error('Error downloading file', err);
        this.alertService.showAlert('error', 'Error downloading user data');
      });
  }

  exportUsers(payload: any): Observable<Blob> {
    return this.http.post(`${BASE_URL}/export-users`, payload, { responseType: 'blob' });
  }


  getUserAnalytics(range: string, startDate?: string, endDate?: string) {
    let params: any = { range };
    if (range === 'custom' && startDate && endDate) {
      params.startDate = startDate;
      params.endDate = endDate;
    }
    return this.http.get<ResponseObject>(`${BASE_URL}/user/user-analytics`, { params });
  }

  getPreferenceUserCounts(): Observable<ResponseObject> {
    return this.http.get<ResponseObject>(`${BASE_URL}/preference/user-counts`);
  }

  getActiveUserStats(): Observable<ResponseObject> {
    return this.http.get<ResponseObject>(`${BASE_URL}/user-visit/active-users`
    );
  }
  
  
}
