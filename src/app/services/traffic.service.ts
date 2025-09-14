import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BASE_URL } from '../constants/Routes';
import { Observable } from 'rxjs';
import { ResponseObject } from '../constants/ResponseObject';

@Injectable({
  providedIn: 'root'
})
export class TrafficService {

  private baseUrl=`${BASE_URL}/traffic`

  constructor(private http: HttpClient) { }

  getBusinessProfileVists(businessUuid: string, year: string): Observable<ResponseObject>{

    let params=new HttpParams()
        .set('businessUuid', businessUuid)
        .set('year', year)

    return this.http.get<ResponseObject>(`${this.baseUrl}/profile-traffic`,{params});
  }

  getMainBusinessCampaignTraffic(businessUuid:string, year:string){

    let params=new HttpParams()
        .set('businessUuid', businessUuid)
        .set('year', year)

    return this.http.get<ResponseObject>(`${this.baseUrl}/campaign-traffic/main`,{params});
  }

  getFeaturedBusinessCampaignTraffic(businessUuid:string, year:string){

    let params=new HttpParams()
        .set('businessUuid', businessUuid)
        .set('year', year)

    return this.http.get<ResponseObject>(`${this.baseUrl}/campaign-traffic/featured`,{params});
  }

}
