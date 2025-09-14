import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ResponseObject } from '../constants/ResponseObject';
import { BASE_URL } from '../constants/Routes';

@Injectable({
  providedIn: 'root'
})
export class SubCategoryService {

  private baseUrl= `${BASE_URL}/sub-category`;

  constructor(private http: HttpClient) { }

  createCategory(subCategoryData: any): Observable<ResponseObject> {
    return this.http.post<ResponseObject>(this.baseUrl, subCategoryData);
  }

  //TODO: remove id as param, and send it in body
  updateSubCategories(subCategoryData: any){
    return this.http.put<ResponseObject>(`${this.baseUrl}`, subCategoryData)
  }

  deleteSubCategory(id: number): Observable<ResponseObject> {
    return this.http.delete<ResponseObject>(`${this.baseUrl}?id=${id}`);
  }

}
