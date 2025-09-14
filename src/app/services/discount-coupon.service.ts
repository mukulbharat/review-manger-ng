import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BASE_URL } from '../constants/Routes';
import { Observable } from 'rxjs';
import { ResponseObject } from '../constants/ResponseObject';
import { CreateCouponRequest } from '../models/DiscountCoupons';

@Injectable({
  providedIn: 'root'
})
export class DiscountCouponService {

  private baseUrl = `${BASE_URL}/discount_coupons`;
  
    constructor(private http:HttpClient) { }

    createCoupon(request: CreateCouponRequest): Observable<ResponseObject> {
      return this.http.post<ResponseObject>(`${this.baseUrl}`, request);
    }

    getCoupons(search?: string,startDate?: string, endDate?: string, couponType?: 'PERCENTAGE' | 'FIXED', pageNumber: number = 0, pageSize: number = 10): Observable<ResponseObject> {
      let params = new HttpParams()
        .set('pageNumber', pageNumber.toString())
        .set('pageSize', pageSize.toString());

      if (search) params = params.set('search', search);
      if (startDate) params = params.set('startDate', startDate);
      if (endDate) params = params.set('endDate', endDate);
      if (couponType) params = params.set('couponType', couponType);
  
      return this.http.get<ResponseObject>(`${this.baseUrl}`, { params });
    }
}
