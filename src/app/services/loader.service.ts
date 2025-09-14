import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
@Injectable({
  providedIn: 'root'
})
export class LoaderService {

  private loadingSubject= new BehaviorSubject<Boolean>(false);
  public isLoading=this.loadingSubject.asObservable();

  show(){
    this.loadingSubject.next(true);
  }

  hide(){
    this.loadingSubject.next(false);
  }

  constructor() { }
}
