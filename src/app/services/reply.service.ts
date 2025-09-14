import { Injectable } from '@angular/core';
import { ResponseObject } from '../constants/ResponseObject';
import { Observable } from 'rxjs';
import { BASE_URL } from '../constants/Routes';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class ReplyService {

  private baseUrl = `${BASE_URL}/reply`;

  constructor(private http:HttpClient) { }

  postReply(replyData: any):Observable<ResponseObject>{
    return this.http.post<ResponseObject>(this.baseUrl, replyData);
  }
}
