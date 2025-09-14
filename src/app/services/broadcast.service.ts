import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BASE_URL } from '../constants/Routes';
import { Observable } from 'rxjs/internal/Observable';
import { ResponseObject } from '../constants/ResponseObject';
import { BroadcastEmailTemplate } from '../models/BroadcastEmailTemplate';
import { BroadcastPushTemplate } from '../models/BroadcastPushTemplate';
import { BroadcastSmsTemplate } from '../models/BroadcastSmsTemplate';

@Injectable({
  providedIn: 'root'
})
export class BroadcastService {

  constructor(private http : HttpClient) { }
  BASE_URL = `${BASE_URL}/broadcast`;


    // Create Broadcast
  createBroadcast(data: any): Observable<ResponseObject> {
    return this.http.post<ResponseObject>(`${this.BASE_URL}`, data);
  }

  // 1. Save Email Template
  saveEmailTemplate(template: BroadcastEmailTemplate): Observable<ResponseObject> {
    return this.http.post<ResponseObject>(`${this.BASE_URL}/email`, template);
  }

  // 2. Get All Email Templates
  getAllEmailTemplates(itemPerPage: number, currentPage: number): Observable<ResponseObject> {
    return this.http.get<ResponseObject>(`${this.BASE_URL}/email?itemPerPage=${itemPerPage}&currentPage=${currentPage}`);
  }

  // 3. Delete Single Email Template by ID
  deleteEmailTemplate(templateId: number): Observable<ResponseObject> {
    return this.http.delete<ResponseObject>(`${this.BASE_URL}/email/${templateId}`);
  }

  savePushTemplate(template: BroadcastPushTemplate): Observable<ResponseObject> {
    return this.http.post<ResponseObject>(`${this.BASE_URL}/push`, template);
  }

  getAllPushTemplates(itemPerPage: number, currentPage: number): Observable<ResponseObject> {
    return this.http.get<ResponseObject>(`${this.BASE_URL}/push?itemPerPage=${itemPerPage}&currentPage=${currentPage}`);
  }

  deletePushTemplate(templateId: number): Observable<ResponseObject> {
    return this.http.delete<ResponseObject>(`${this.BASE_URL}/push/${templateId}`);
  }

  saveSmsTemplate(template: BroadcastSmsTemplate): Observable<ResponseObject> {
    return this.http.post<ResponseObject>(`${this.BASE_URL}/sms`, template);
  }

  getAllSmsTemplates(itemPerPage: number, currentPage: number): Observable<ResponseObject> {
    return this.http.get<ResponseObject>(
      `${this.BASE_URL}/sms?itemPerPage=${itemPerPage}&currentPage=${currentPage}`
    );
  }

  deleteSmsTemplate(templateId: number): Observable<ResponseObject> {
    return this.http.delete<ResponseObject>(`${this.BASE_URL}/sms/${templateId}`);
  }
  

  
}
