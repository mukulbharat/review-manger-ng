import { Injectable } from '@angular/core';
import { ResponseObject } from '../constants/ResponseObject';
import { BehaviorSubject, Observable } from 'rxjs';
import { BASE_URL } from '../constants/Routes';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BusinessNamesAndUuid } from '../models/BusinessResponse';
import { map } from 'rxjs/operators';
import { PaginationParams } from '../models/PaginationParams';

@Injectable({
  providedIn: 'root'
})
export class BusinessService {

  private baseUrl = `${BASE_URL}/business`;
  private exportUrl = `${BASE_URL}/export`;
  private userBusinessVisit =`${BASE_URL}/visits`;

  constructor(private http : HttpClient) { }

  loadBusinessProfile(uuid: string): Observable<ResponseObject> {
    const url = `${BASE_URL}/business/profile/${uuid}`;
    // const url = `${BASE_URL}/business/${uuid}`;
   return this.http.get<ResponseObject>(url);

  }

  getBusinessesByUserUuid(userUuid: string): Observable<BusinessNamesAndUuid[]>{
    return this.http.get<ResponseObject>(`${this.baseUrl}/get-businesses?userUuid=${userUuid}`)
    .pipe(
      map(response=>{
        if(response.status){
          return response.data;
        }
      })
    );
  }

  /**
   * Export Business Details 
   */

  sendOtpToAdmin(): Observable<ResponseObject>{
    return this.http.get<ResponseObject>(`${this.exportUrl}/authenticate`)  
  }

  verifyOtpFromAdmin(otp: string): Observable<ResponseObject> {
    return this.http.get<ResponseObject>(`${this.exportUrl}/verify/${otp}`);
  }

  exportBusinessData(filters: any): Observable<ResponseObject> {
    return this.http.post<ResponseObject>(`${this.exportUrl}`, filters);
  }

  private incompleteFieldsSubject = new BehaviorSubject<string[]>([]);
  public incompleteFields$ = this.incompleteFieldsSubject.asObservable();
  
  checkBusinessProfileCompletion(uuid: string): Observable<ResponseObject> {
  return this.http
    .get<ResponseObject>(`${this.baseUrl}/${uuid}/profile-complete`)
    .pipe(
      map((res: ResponseObject) => {
        // Assuming ResponseObject has: status, message, object, totalItems
        return res;
      })
    );
}

 // Method to set incomplete fields
  setIncompleteFields(fields: string[]): void {
    this.incompleteFieldsSubject.next(fields);
  }

  // Method to get incomplete fields synchronously
  getIncompleteFields(): string[] {
    return this.incompleteFieldsSubject.getValue();
  }

getBusinesses(params: PaginationParams): Observable<any> {
  let httpParams = new HttpParams()
    .set('pageNumber', params.pageNumber.toString())
    .set('pageSize', params.pageSize.toString())
    .set('searchText', params.searchText || '')
    .set('category', params.category || '')
    .set('subCategory', params.subCategory || '');

  if (params.sortType) {
    httpParams = httpParams.set('sortType', params.sortType); // pass to backend
  }

  return this.http.get<any>(BASE_URL, { params: httpParams });
}

/**
   * Search businesses within the same subcategory
   * @param ownerBusinessUuid string
   * @param searchText string (optional)
   */
searchBusinessesWithInSameSubCategory(searchText?: string): Observable<ResponseObject> {
  let params = new HttpParams()
  // .set('ownerBusinessUuid', ownerBusinessUuid);
  if (searchText) {
    params = params.set('searchText', searchText);
  }

  return this.http.get<ResponseObject>(`${this.baseUrl}/search/subcategory`, { params });
}

/**
 * Compare businesses
 * @param baseBusinessUuid string
 * @param compareBusinessUuids string[]
 */
compareBusinesses(compareBusinessUuids: string[]): Observable<ResponseObject> {
  let params = new HttpParams()
  // .set('baseBusinessUuid', baseBusinessUuid);
  compareBusinessUuids.forEach(uuid => {
    params = params.append('compareBusinessUuids', uuid); 
  });
  return this.http.get<ResponseObject>(`${this.baseUrl}/compare`, { params });
}

getGenderWiseCounts(businessUuid: string, source: string|null, visitType: string|null, startDate?: string, endDate?: string) {
  let params: any = {};
  if(businessUuid) params.businessUuid=businessUuid;
  if (source && source !== 'all') params.source = source;
  if (visitType && visitType !== 'all') params.visitTypeId = visitType;
  if (startDate) params.startDate = startDate;
  if (endDate) params.endDate = endDate;

  return this.http.get<any>(`${this.baseUrl}/genderwise`, { params });
}

getAgeWiseCounts(businessUuid: string, source: string|null, visitType: string|null, startDate?: string, endDate?: string) {
  let params: any = {};
  if (source && source !== 'all') params.source = source;
  if (visitType && visitType !== 'all') params.visitTypeId = visitType;
  if (startDate) params.startDate = startDate;
  if (endDate) params.endDate = endDate;

  return this.http.get<any>(`${this.baseUrl}/${businessUuid}/age-wise`, { params });
}

getLocationWiseCounts(businessUuid: string, source: string|null, visitType: string|null, startDate?: string, endDate?: string){
  let params: any = {};
  if(businessUuid) params.businessUuid=businessUuid;
  if (source && source !== 'all') params.source = source;
  if (visitType && visitType !== 'all') params.visitTypeId = visitType;
  if (startDate) params.startDate = startDate;
  if (endDate) params.endDate = endDate;

  return this.http.get<any>(`${this.baseUrl}/locationwise`, { params });
}

getNewVsRepeatedCustomers(businessUuid: string, year: string): Observable<ResponseObject> {
    const params = new HttpParams()
      .set('businessUuid', businessUuid)
      .set('year', year);

    return this.http.get<ResponseObject>(
      `${this.userBusinessVisit}/monthly-customer-stats`,
      { params }
    );
  }

  businessSpendingSummary(businessUuid: string): Observable<ResponseObject> {
    return this.http.get<ResponseObject>(`${this.baseUrl}/${businessUuid}/summary`);
  }
}
