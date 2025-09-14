import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { PaginationParams, PaginationParamsForFilter } from '../models/PaginationParams';
import { Observable } from 'rxjs';


@Injectable({
  providedIn: 'root'
})
export class PaginationService {

  constructor(private http : HttpClient) { }

  getPaginatedData<T>(
    url: string,
    { pageNumber, pageSize , searchText, category , subCategory ,sortType}: PaginationParams
  ): Observable<T> {
    let params = new HttpParams()
      .set('pageNumber', pageNumber.toString())
      .set('pageSize', pageSize.toString())
      .set('searchText', searchText || '')
      .set('category', category || '')
      .set('subCategory', subCategory || '');

      if (sortType) {
        params = params.set('ratingSort', sortType);
      }

    return this.http.get<T>(url, { params });
  }

  getPaginatedDataForFilter<T>(
    url: string,
    { pageNumber, pageSize, searchText, category, subCategory, status , state , city , sortType}: PaginationParamsForFilter
  ): Observable<T> {
    let params = new HttpParams()
      .set('pageNumber', pageNumber.toString())
      .set('pageSize', pageSize.toString())
      .set('searchText', searchText || '');
  
    // Append array parameters safely
    (category ?? []).forEach(cat => {
      params = params.append('category', cat);
    });
  
    (subCategory ?? []).forEach(sub => {
      params = params.append('subCategory', sub);
    });
  
    (status ?? []).forEach(stat => {
      params = params.append('status', stat);
    });


    (state ?? []).forEach(s => {
      params = params.append('state', s);
    });

    (city ?? []).forEach(c => {
      params = params.append('city', c);
    });

    if (sortType) {
      params = params.set('ratingSort', sortType);
    }

  
    return this.http.get<T>(url, { params });
  }
  
}
