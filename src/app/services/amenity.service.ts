import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ResponseObject } from '../constants/ResponseObject';
import { BASE_URL } from '../constants/Routes';
import { AmenityRequest } from '../models/AmenityRequest';

@Injectable({
  providedIn: 'root'
})
export class AmenityService {

  constructor(private http: HttpClient) { }

  getAllAmenities(pageNumber: number, pageSize: number, searchText: string): Observable<ResponseObject> {
    const params = {
      pageNumber: pageNumber.toString(),
      pageSize: pageSize.toString(),
      searchText: searchText || ''
    };
    const url = `${BASE_URL}/amenity`;
    return this.http.get<ResponseObject>(url,{params});
  }
  getAllAmenitiesWithId(): Observable<ResponseObject> {
    const url = `${BASE_URL}/amenity/id`;
    return this.http.get<ResponseObject>(url);
  }

  deleteAmenity(name: string): Observable<ResponseObject> {
    const url = `${BASE_URL}/amenity/${name}`;
    return this.http.delete<ResponseObject>(url);
  }

  fetchAmenityByName(name: string): Observable<ResponseObject> {
    const url = `${BASE_URL}/amenity/${name}`;
    return this.http.get<ResponseObject>(url);
  }
  updateAmenity(name: string, amenity: any): Observable<ResponseObject> {
    const url = `${BASE_URL}/amenity/${name}`;
    return this.http.put<ResponseObject>(url, amenity);
  }
  createAmenity(amenity: AmenityRequest): Observable<ResponseObject> {
    const url = `${BASE_URL}/amenity`;
    return this.http.post<ResponseObject>(url, amenity);
  }
  
  getAmenitiesByBusinessUuid(uuid: string): Observable<ResponseObject> {
    const url = `${BASE_URL}/amenity/load/${uuid}`;
    return this.http.get<ResponseObject>(url);
  }
  
}
