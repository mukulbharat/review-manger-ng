import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BASE_URL } from '../constants/Routes';
import { Observable } from 'rxjs/internal/Observable';
import { ResponseObject } from '../constants/ResponseObject';
import { CampaignRequest } from '../models/CampaignRequest';
import { DataService } from './data.service';

@Injectable({
  providedIn: 'root'
})
export class CampaignService {

  constructor(private http : HttpClient) { }

  BASE_URL = `${BASE_URL}/buisness_campaign`;


  createCampaign(request: CampaignRequest): Observable<ResponseObject> {
    return this.http.post<ResponseObject>( `${this.BASE_URL}`, request);
  }
  getStates(): Observable<ResponseObject> {
    return this.http.get<ResponseObject>( `${BASE_URL}/address/state`);
  }

  getCitiesOfSelectedStates(stateIds: number[]): Observable<ResponseObject> {
    return this.http.post<ResponseObject>(`${BASE_URL}/address/state-city`, stateIds);
  }
  
  getCampaignListing(helper:any): Observable<ResponseObject> {
    let params = new HttpParams()
    .set('itemPerPage', helper.itemPerPage)
    .set('currentPage', helper.currentPage);
    return this.http.get<ResponseObject>(  `${this.BASE_URL}/campaign-listing`,{params} );
  }

  getCampaignById(id: number): Observable<ResponseObject> {
    return this.http.get<ResponseObject>(`${this.BASE_URL}/campaign/${id}`);
  }

  updateCampaign(id: number, data: CampaignRequest): Observable<ResponseObject> {
    return this.http.patch<ResponseObject>(`${this.BASE_URL}/${id}`, data);
  }

  toggleCampaignStatus(id: number): Observable<ResponseObject> {
    return this.http.put<ResponseObject>(`${this.BASE_URL}/toggle-status/${id}`, {});
  }

  SavePaymentEntry(paymentDetails: any): Observable<ResponseObject> {
    return this.http.post<ResponseObject>(`${BASE_URL}/payment/save`, paymentDetails);
  }

  getFilteredCampaigns(filterData: any): Observable<ResponseObject> {
    
    let params = new HttpParams()
      .set('itemPerPage', filterData.pageSize ?? 10)
      .set('currentPage', filterData.pageNumber ?? 1)
      // .set('businessUuid', filterData.businessUuid); // Ensure this is provided
  
    if (filterData.categoryIds) {
      params = params.append('categoryIds', filterData.categoryIds);
      // filterData.categoryIds.forEach((id: number) => {
      // });
    }
  
    if (filterData.subCategoryIds) {
      params = params.append('subCategoryIds', filterData.subCategoryIds);
      // filterData.subCategoryIds.forEach((id: number) => {
      //   params = params.append('subCategoryIds', id);
      // });
    }
  
    if (filterData.statusNames) {
      // params = params.append('statusNames', filterData.statusNames);
      filterData.statusNames.forEach((status: string) => {
        params = params.append('statusNames', status);
      });
    }
    
    if (filterData.cityIds?.length) {
      filterData.cityIds.forEach((id: number) => {
        params = params.append('cityIds', id);
      });
    }
  
    if (filterData.searchText) {
      params = params.set('searchText', filterData.searchText);
    }
  
    if (filterData.startDate) {
      params = params.set('startDate', filterData.startDate);
    }
  
    if (filterData.endDate) {
      params = params.set('endDate', filterData.endDate);
    }

    if (filterData.campaignType) {
      params = params.set('campaignType', filterData.campaignType);
    }
  
    return this.http.get<ResponseObject>(`${this.BASE_URL}/campaign-listing`, { params });
  }


  getCampaignCategoryCount(): Observable<ResponseObject> {
    return this.http.get<ResponseObject>(`${this.BASE_URL}/category-counts`);
  }

  getBusinessDashboardCampaignCount(businessUuid: string): Observable<ResponseObject>{
    return this.http.get<ResponseObject>(`${this.BASE_URL}/campaign-stats/${businessUuid}`);
  }
  

}
