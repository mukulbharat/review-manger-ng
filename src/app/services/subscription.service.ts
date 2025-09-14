import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ResponseObject } from '../constants/ResponseObject';
import { Observable } from 'rxjs';
import { BASE_URL } from '../constants/Routes';
import { SubscriptionInvoice } from '../models/SubscriptionModel';

@Injectable({
  providedIn: 'root'
})
export class SubscriptionService {

  constructor(private http: HttpClient) { }

  getActivePlan(businessUuid: string): Observable<ResponseObject> {
    return this.http.get<ResponseObject>(`${BASE_URL}/subscription/active/${businessUuid}`);
  }

  // subscription.service.ts
getInvoices(page: number, size: number) {
  return this.http.get<ResponseObject>(
    `${BASE_URL}/subscription/invoices/all?page=${page}&size=${size}`
  );
}

getOrCreateSubscriptionPlan(planType: string, uuid: string): Observable<ResponseObject> {
  return this.http.get<ResponseObject>(`${BASE_URL}/subscription/${planType}/${uuid}`);
}

createInvoice(payload: SubscriptionInvoice, uuid: string , planType:string): Observable<ResponseObject> {
  return this.http.post<ResponseObject>(`${BASE_URL}/subscription/invoice/${planType}/${uuid}`, payload);
}

getBusinessCounts(): Observable<ResponseObject> {
  return this.http.get<ResponseObject>(`${BASE_URL}/subscription/businesscounts`);
}

getBusinessStatus(): Observable<ResponseObject> {
  return this.http.get<ResponseObject>(`${BASE_URL}/subscription/business/status`
  );
}

getBusinessPlanCounts(range: string, startDate?: string, endDate?: string): Observable<any> {
  let params: any = { range };
  if (startDate) params.startDate = startDate;
  if (endDate) params.endDate = endDate;

  return this.http.get<any>(`${BASE_URL}/subscription/plan-counts`, { params });
}

getBusinessOnboardingStats(): Observable<ResponseObject> {
  return this.http.get<ResponseObject>(`${BASE_URL}/subscription/business-onboarding-stats`);
}

getCategoryWiseSubscribedBusinessCounts(): Observable<ResponseObject> {
  return this.http.get<ResponseObject>(`${BASE_URL}/subscription/categories/business-count`);
}

getSubCategoryStats(categoryId: number): Observable<ResponseObject> {
  return this.http.get<any>(`${BASE_URL}/subscription/subcategories/${categoryId}`);
}

getLatestSubscribedBusinesses(limit: number, offset: number) {
  return this.http.get<ResponseObject>(`${BASE_URL}/subscription/businesses?limit=${limit}&offset=${offset}`);
}

getInactiveBusinessCounts(range: string, startDate?: string, endDate?: string) {
  let params: any = { range };
  if (startDate && endDate) {
    params.startDate = startDate;
    params.endDate = endDate;
  }
  return this.http.get<ResponseObject>(`${BASE_URL}/subscription/inactive`, { params });
}

getBusinessSubscriptionInvoices(businessUuid: string, 
                                pageNumber:number,
                                pageSize:number,
                                searchText: string,
                                startDate?: string,
                                endDate?: string,
                                filterPlan?: string[]
                                ): Observable<ResponseObject>
                                {
                                  const body: any = {
                                                      pageNumber,
                                                      pageSize,
                                                      searchText: searchText?.trim() || null,
                                                      startDate: startDate || null,
                                                      endDate: endDate || null,
                                                      planNames: filterPlan && filterPlan.length > 0 ? filterPlan : []
                                                    };

                                                    return this.http.post<ResponseObject>(
                                                      `${BASE_URL}/subscription/business-subscription/${businessUuid}`,
                                                      body
                                                    );
                                }

getConversionStats(range: string, startDate?: string, endDate?: string): Observable<any> {
  let params = new HttpParams().set('range', range);

  if (startDate) params = params.set('startDate', startDate);
  if (endDate) params = params.set('endDate', endDate);

  return this.http.get<any>(`${BASE_URL}/subscription/conversion-stats`, { params });
}

getRevenueWithCategorySummary(): Observable<ResponseObject> {
  return this.http.get<ResponseObject>( `${BASE_URL}/subscription/category-revenue/summary`);
}




}
