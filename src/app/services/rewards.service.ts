import { Injectable } from '@angular/core';
import { BASE_URL } from '../constants/Routes';
import { HttpClient, HttpParams } from '@angular/common/http';
import { AlertService } from './alert.service';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ResponseObject } from '../constants/ResponseObject';

@Injectable({
  providedIn: 'root'
})
export class RewardsService {

  private baseUrlCoupon = `${BASE_URL}/coupon`;
  private baseUrlUserCoupon = `${BASE_URL}/usercoupons`;

  constructor(
              private http:HttpClient,
              private alertService:AlertService
              ) { }

  getAllCoupons(pageNumber:number,
                pageSize:number,
                keyword: string
                ) : Observable<ResponseObject>{
                  let params=new HttpParams()
                  .set('pageNumber', pageNumber.toString())
                  .set('pageSize', pageSize.toString())
                  if (keyword && keyword.trim() !== '') {
                    params = params.set('keyword', keyword.trim());
                  }

                  return this.http.get<ResponseObject>(`${this.baseUrlCoupon}/get-list`, {params})
                  .pipe(
                    map(response=>{
                      if(response.status){
                        return response;
                      }else{
                        this.alertService.showAlert('error','Something went wrong');
                        throw new Error('Failed to fetch coupons');
                      }
                    })
                  );

                }

  getUserCoupons(pageNumber: number, pageSize: number, keyword: string): Observable<ResponseObject>{
    let params=new HttpParams()
                  .set('pageNumber', pageNumber.toString())
                  .set('pageSize', pageSize.toString())
                  if (keyword && keyword.trim() !== '') {
                    params = params.set('keyword', keyword.trim());
                  }
                  return this.http.get<ResponseObject>(`${this.baseUrlUserCoupon}`, {params});
  }
}
