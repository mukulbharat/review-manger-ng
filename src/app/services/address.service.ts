import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { CityList } from '../models/AddressInfo';
import { ResponseObject } from '../constants/ResponseObject';
import { BASE_URL, Routes } from '../constants/Routes';

@Injectable({
  providedIn: 'root'
})
export class AddressService {

  constructor(private http : HttpClient) { }

  getCitiesByStateIds(stateIds: number[]): Observable<ResponseObject> {
    return this.http.post<ResponseObject>(`${BASE_URL}/address/state-city`, stateIds);
  }
}
