import { Injectable } from '@angular/core';
import { BASE_URL } from '../constants/Routes';
import { HttpClient, HttpParams } from '@angular/common/http';
import { ResponseObject } from '../constants/ResponseObject';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PaymentService {

  private baseUrl = `${BASE_URL}/payment`;

  constructor(private http: HttpClient) { }

  getMonthlyRevenue(): Observable<ResponseObject> {
    return this.http.get<ResponseObject>(`${this.baseUrl}/monthly-revenue`);
  }

  getCategoryRevenue(): Observable<ResponseObject> {
    return this.http.get<ResponseObject>(`${this.baseUrl}/category-revenue`);
  }

  getRevenueStats(range: string, startDate?: string, endDate?: string): Observable<ResponseObject> {
    let params = new HttpParams().set('range', range);
    if (startDate) params = params.set('startDate', startDate);
    if (endDate) params = params.set('endDate', endDate);

    return this.http.get<ResponseObject>(`${BASE_URL}/payment/revenue-stats`, { params });
  }

  getRevenueCounts(): Observable<ResponseObject> {
    return this.http.get<ResponseObject>(`${BASE_URL}/payment/revenue-counts`);
  }

  getRevenueByCategory(range: string, startDate?: string, endDate?: string): Observable<ResponseObject> {
    let params = new HttpParams().set('range', range);
    if (startDate) params = params.set('startDate', startDate);
    if (endDate) params = params.set('endDate', endDate);
    return this.http.get<ResponseObject>(`${BASE_URL}/payment/category-revenue-stats`, { params });
  }

  getBusinessCampaignInvoices(businessUuid: string, 
                                pageNumber:number,
                                pageSize:number,
                                searchText: string,
                                startDate?: string,
                                endDate?: string,
                                filterIsFeatured?: number | null
                                ): Observable<ResponseObject>
                                {
                                  let params=new HttpParams()
                                  .set('pageNumber', pageNumber.toString())
                                  .set('pageSize', pageSize.toString())

                                  if (searchText && searchText.trim() !== '') {
                                    params = params.set('searchText', searchText.trim());
                                  }

                                  if (startDate && endDate) {
                                    params = params.set('startDate', startDate);
                                    params = params.set('endDate', endDate);
                                  }

                                  if(filterIsFeatured !== null && filterIsFeatured !== undefined){
                                    params=params.set('isFeatured', filterIsFeatured.toString());
                                  }

                                  return this.http.get<ResponseObject>(`${this.baseUrl}/${businessUuid}`, {params});
                                }
  
}
