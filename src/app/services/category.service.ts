import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { CategoryObject } from '../models/CategoryObject';
import { ResponseObject } from '../constants/ResponseObject';
import { map } from 'rxjs/operators';
import { BASE_URL } from '../constants/Routes';

@Injectable({
  providedIn: 'root'
})
export class CategoryService {

  private baseUrl = `${BASE_URL}/category`;

  constructor(private http:HttpClient) { }

  //TODO: add check before sending response.data in this method itself
  getAllCategoriesWithSubCategories(): Observable<CategoryObject[]> {
    return this.http.get<ResponseObject>(`${this.baseUrl}`)
      .pipe(map(response => {
        if(response.status){
          return response.data;
        }else{
          throw new Error('Failed to fetch categories');
        }
      }
      ));  // Access 'data' not 'object'
  }

  getAllPaginatedCategoriesWithSubCategories(pageNumber:number , pageSize:number): Observable<ResponseObject> {
    return this.http.get<ResponseObject>(`${this.baseUrl}?pageNumber=${pageNumber}&pageSize=${pageSize}`);  // Access 'data' not 'object'
  }

  getCategoryById(id: number): Observable<CategoryObject[]>{
    return this.http.get<ResponseObject>(`${this.baseUrl}/{id}`)
    .pipe(map(response => {
      if(response.status){
        return response.data;
      }else{
        throw new Error('Failed to fetch Category by ID');
      }
    }
    ));
  }

  searchCategoriesByName(keyword: string) {
    return this.http.get<any>(`${this.baseUrl}?name=${keyword}`);
  }

  // searchCategoriesByName(keyword: string): Observable<any>{
  //   return this.http.get<ResponseObject>(`${this.baseUrl}?name=${keyword}`)
  //   .pipe(
  //     map(response => {
  //       if (response.status) {
  //         return response.data;
  //       } else {
  //         throw new Error('Search failed');
  //       }
  //     })
  //   );
  // }

  updateCategories(categoryData: any){
    return this.http.put<ResponseObject>(`${this.baseUrl}`, categoryData)
  }

  createCategory(categoryData: any): Observable<ResponseObject> {
    return this.http.post<ResponseObject>(this.baseUrl, categoryData);
  }

  deleteCategory(id: number): Observable<ResponseObject> {
    return this.http.delete<ResponseObject>(`${this.baseUrl}?id=${id}`);
  }
  
  deleteBulkCategories(categoryIds:number[], subCategoryIds:number[]): Observable<ResponseObject> {
    return this.http.delete<ResponseObject>(`${this.baseUrl}?categoryIds=${categoryIds}&subCategoryIds=${subCategoryIds}` );
  }
  
  updateCategoryPriorities(payload: { id: number; priority: number }[]): Observable<any> {
    return this.http.put(`${this.baseUrl}/reorder`, payload);
  }
  
}
