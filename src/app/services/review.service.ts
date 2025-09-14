import { Injectable } from '@angular/core';
import { BASE_URL } from '../constants/Routes';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ResponseObject } from '../constants/ResponseObject';
import { map } from 'rxjs/operators';
import { ReviewObject } from '../models/ReviewObject';
import { AlertService } from './alert.service';
@Injectable({
  providedIn: 'root'
})
export class ReviewService {

  private baseUrl = `${BASE_URL}/review`;

  constructor(private http:HttpClient,
              private alertService:AlertService) { }

  createReview(reviewData:any):Observable<ResponseObject>{
    return this.http.post<ResponseObject>(this.baseUrl,reviewData);
  }

  // getAllReviews(pageNumber:number , pageSize:number):Observable<ResponseObject>{
  //   return this.http.get<ResponseObject>(`${this.baseUrl}?pageNumber=${pageNumber}&pageSize=${pageSize}`)
  //   .pipe(
  //     map(response=>{

  //       if(response.status){
  //         return response;
  //       }else{
  //         throw new Error('Failed to fetch Reviews');
  //       }
  //     }
  //     ));
  // }

  getAllReviews(pageNumber:number, 
                pageSize:number, 
                ratings:number[], 
                statusIds:number[],
                keyword:string,
                sortBy: string,
                category: string[],
                subCategory: string[],
                startDate: Date | null,
                endDate: Date | null
                )
                : Observable<ResponseObject>{
    let params=new HttpParams()
    .set('pageNumber', pageNumber.toString())
    .set('pageSize', pageSize.toString())
    if (ratings && ratings.length > 0) {
      ratings.forEach(rating => {
        params = params.append('ratings', rating.toString());
      });
    }
    if (statusIds && statusIds.length > 0) {
      statusIds.forEach(statusId => {
        params = params.append('statusIds', statusId.toString());
      });
    }
    if (keyword && keyword.trim() !== '') {
      params = params.set('keyword', keyword.trim());
    }
    params=params.set('sortBy', sortBy.toString());

    if(category && category.length>0){
      category.forEach(category => {
        params = params.append('category', category.toString());
      })
    }

    if(subCategory && subCategory.length>0){
      subCategory.forEach(subCategory => {
        params = params.append('subCategory', subCategory.toString());
      })
    }

    if(startDate && endDate){
      // params=params.append('startDate', startDate.toString());
      // params=params.append('endDate', endDate.toString());
      const formattedStartDate = startDate.toISOString().split('T')[0]; // "2025-07-01"
      const formattedEndDate = endDate.toISOString().split('T')[0];     // "2025-07-12"

      params = params.append('startDate', formattedStartDate);
      params = params.append('endDate', formattedEndDate);
    }


    return this.http.get<ResponseObject>(this.baseUrl,{params})
    .pipe(
      map(response=>{
        if(response.status){
          return response;
        }else{
          this.alertService.showAlert('error','Something went wrong');
          throw new Error('Failed to fetch Reviews');
        }
      })
    );
  }

  // changeStatus
  changeReviewStatus(requestDto: ReviewObject, statusId: number): Observable<ResponseObject> {
    const params = new HttpParams().set('statusId', statusId.toString());

    return this.http.patch<ResponseObject>(this.baseUrl, requestDto, { params })
    .pipe(
      map(response=>{
        if(response.status){
          return response;
        }else{
          this.alertService.showAlert('error',response.message);
          throw new Error('Failed to change review status');
        }
      })
    );
  }

  searchByKeyword(keyword:string): Observable<ResponseObject>{
    const params=new HttpParams().set('keyword', keyword.toString());
    return this.http.get<ResponseObject>(this.baseUrl,{ params })
    // .pipe(
    //   map(response=>{
    //     if(response.status){
    //       return response;
    //     }else{
    //       throw new error
    //     }
    //   })
    // )
  }
  
  searchByUser(
    // pageNumber: number,
    // pageSize: number,
    userUuid: string,
    ratings: number[],
    keyword: string): Observable<ResponseObject> {
    let params = new HttpParams()
      // .set('pageNumber', pageNumber.toString())
      // .set('pageSize', pageSize.toString())
      .set('userUuid', userUuid.toString())

    if (ratings && ratings.length > 0) {
      ratings.forEach(rating => {
        params = params.append('ratings', rating.toString());
      });
    }

    if (keyword && keyword.trim().length > 0) {
      params = params.set('keyword', keyword.trim());
    }
    return this.http.get<ResponseObject>(`${this.baseUrl}/user`, { params })
      .pipe(
        map(response => {
          if (response.status) {
            return response;
          } else {
            throw new Error('Failed to get user reviews');
          }
        })
      );
  }

  searchByBusiness(pageNumber: number,
    pageSize: number,
    businessUuid: string,
    ratings: number[],
    keyword: string,
    startDate: Date | null,
    endDate: Date | null
    ): Observable<ResponseObject>{
      let params=new HttpParams()
      .set('pageNumber', pageNumber.toString())
      .set('pageSize', pageSize.toString())
      .set('businessUuid', businessUuid.toString())

      if (ratings && ratings.length > 0) {
        ratings.forEach(rating => {
          params = params.append('ratings', rating.toString());
        });
      }

      if(keyword && keyword.trim().length>0){
        params = params.set('keyword', keyword.trim());
      }
      if(startDate && endDate){
        // params=params.append('startDate', startDate.toString());
        // params=params.append('endDate', endDate.toString());
        const formattedStartDate = startDate.toISOString().split('T')[0]; // "2025-07-01"
        const formattedEndDate = endDate.toISOString().split('T')[0];     // "2025-07-12"
  
        params = params.append('startDate', formattedStartDate);
        params = params.append('endDate', formattedEndDate);
      }
      return this.http.get<ResponseObject>(`${this.baseUrl}/business`, { params })
      .pipe(
        map(response =>{
          if(response.status){
            return response;
          }else{
            throw new Error('Failed to fetch business review');
          }
        })
      );
    }

    getBusinessReviewSummary(businessUuid: string): Observable<ResponseObject> {
      return this.http.get<ResponseObject>(`${this.baseUrl}/web/${businessUuid}`);
      // .pipe(
      //   map( response => {
      //     if(response.status){
      //       return response;
      //     }else{
      //       throw new Error('Failed to fetch review summary');
      //     }
      //   })
      // );
    }
    

    getReviewsForBusiness(
      pageNumber: number,
      pageSize: number,
      businessUuid: string,
      sortBy: string
    ): Observable<ResponseObject> {
      const params = new HttpParams()
        .set('businessUuid', businessUuid)
        .set('pageNumber', pageNumber)
        .set('pageSize', pageSize)
        .set('sortBy', sortBy);
    
      return this.http.get<ResponseObject>(`${this.baseUrl}/review-list-web`, { params })
      // .pipe(
      //   map( response =>{
      //     if(response.status){
      //     return response;
      //     }else{
      //       throw new Error('Reviews with Rating for business profile ');
      //     }
      //   })
      // );
    }

    reviewAllReply(
      pageNumber: number,
      pageSize: number,
      reviewUuid: string,
      userUuid: string
    ): Observable<ResponseObject>{
      const params = new HttpParams()
        .set('pageNumber', pageNumber)
        .set('pageSize', pageSize)
        .set('reviewUuid', reviewUuid)
        .set('userUuid', userUuid);

      return this.http.get<ResponseObject>(`${BASE_URL}/reply/all`,{params})
    }

    reviewsForUserProfile(
      uuid: string,
      pageNumber: number,
      pageSize: number
      ): Observable<ResponseObject>{
        const params= new HttpParams()
        .set('pageNumber', pageNumber)
        .set('pageSize', pageSize);

        const url = `${this.baseUrl}/user/${uuid}`;
        return this.http.get<ResponseObject>(url, {params});
      }
    
      loadReviewsCount(): Observable<ResponseObject> {
        return this.http.get<ResponseObject>(`${this.baseUrl}/count`);
      }

      getReviewDetails(reviewUuid: string, userUuid?: string): Observable<ResponseObject> {
        const params = userUuid ? { params: { userUuid } } : {};
        return this.http.get<ResponseObject>(
          `${this.baseUrl}/review-detail/${reviewUuid}`,
          params
        );
      }

      getReviewCountsPerCategory(): Observable<ResponseObject> {
        return this.http.get<ResponseObject>(`${this.baseUrl}/counts-per-category`);
      }

      getReviewCountsPerSubCategoryStats(categoryId: number): Observable<any> {
        return this.http.get<any>(`${this.baseUrl}/subcategory-stats/${categoryId}`);
      }

      getReviewStats(type: string, range: string, startDate?: string, endDate?: string): Observable<any> {
        let params: any = { type, range };
      
        if (range === 'custom' && startDate && endDate) {
          params.startDate = startDate;
          params.endDate = endDate;
        }
      
        return this.http.get<any>(`${this.baseUrl}/avg-review-user`, { params });
      }

      getBusinessDemographics(businessUuid: string): Observable<ResponseObject> {
        const params= new HttpParams()
        .set('businessUuid', businessUuid);
        return this.http.get<ResponseObject>(`${this.baseUrl}/business-demographics`,{params});
      }

      getReviewTypeTrends(businessUuid: string): Observable<ResponseObject> {
        const params= new HttpParams()
        .set('businessUuid', businessUuid);
        return this.http.get<ResponseObject>(`${this.baseUrl}/review-type-trends`,{params});
      }

      getReviewTypeComparison(businessUuid: string): Observable<ResponseObject>{
        return this.http.get<ResponseObject>(`${this.baseUrl}/${businessUuid}/review-type-comparison`);
      }

      reviewAndRatingTrends(
                            businessUuid: string,
                            range: string,
                            startDate?: string,
                            endDate?: string
                          ): Observable<ResponseObject> {
                            let params = new HttpParams()
                              .set('businessUuid', businessUuid)
                              .set('range', range);

                            if (range === 'custom' && startDate && endDate) {
                              params = params
                                .set('startDate', startDate)
                                .set('endDate', endDate);
                            }

                            return this.http.get<ResponseObject>(
                              `${this.baseUrl}/get-review-trends`,
                              { params }
                            );
 }
 getAvgRatingsBySubCategory(subCategoryId: number): Observable<ResponseObject> {
  return this.http.get<ResponseObject>(`${this.baseUrl}/subcategory/${subCategoryId}`);
}

  sourceWiseReviewCountAndAvgRating(businessUuid: string,
                            range: string,
                            startDate?: string,
                            endDate?: string
                          ): Observable<ResponseObject> {
                            let params = new HttpParams()
                              .set('businessUuid', businessUuid)
                              .set('range', range);

                            if (range === 'custom' && startDate && endDate) {
                              params = params
                                .set('startDate', startDate)
                                .set('endDate', endDate);
                            }

                            return this.http.get<ResponseObject>(
                              `${this.baseUrl}/get-source-wise-counts`,
                              { params }
                            );
                          }

   getParameterAnalysis(businessUuid: string): Observable<any> {
    const params = new HttpParams().set('businessUuid', businessUuid);
    return this.http.get<any>(`${this.baseUrl}/parameter-analysis`, { params });
  }

  getCityGenderSplit(businessUuid: string, reviewTypeId: number, city: string): Observable<any> {
    const params = new HttpParams()
      .set('businessUuid', businessUuid)
      .set('reviewTypeId', reviewTypeId.toString())
      .set('city', city);
    // return this.http.get<any>(`${this.baseUrl}/parameter-analysis/city-gender`, { params });
    return this.http.get<any>(`${this.baseUrl}/parameter-analysis/city-age-groups`, { params });
  }

  getReviewStatsForBusinessDashboard(businessUuid:string): Observable<ResponseObject>{
    return this.http.get<ResponseObject>(`${this.baseUrl}/review-stats/${businessUuid}`);
  }

}
