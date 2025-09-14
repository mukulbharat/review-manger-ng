import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BASE_URL } from '../constants/Routes';
import { ResponseObject } from '../constants/ResponseObject';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class DashboardService {

  private baseUrl = `${BASE_URL}/dashboard`;

  constructor(private http:HttpClient) { }

  getDashboardCounts(): Observable<ResponseObject>{
    return this.http.get<ResponseObject>(`${this.baseUrl}/counts`);
  }

  getMonthlyDau(year: number):Observable<ResponseObject>{
    const params = new HttpParams().set('year', year.toString());
    return this.http.get<ResponseObject>(`${BASE_URL}/user-visit/user-source/counts`,{params});
  }

  getDailyDauCounts(year: number,month: number): Observable<ResponseObject>{
    const params = new HttpParams()
    .set('year', year.toString())
    .set('month', month.toString());
    return this.http.get<ResponseObject>(`${BASE_URL}/user-visit/user-source/counts`,{params});
  }
}
