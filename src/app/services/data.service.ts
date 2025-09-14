import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { BusinessNamesAndUuid } from '../models/BusinessResponse';

@Injectable({
  providedIn: 'root'
})
export class DataService {

  constructor(){
    let uuid=localStorage.getItem("business");
    if(uuid){
      this.businessUuid=uuid
    }

    // localStorage.removeItem("businessUuid")
  }

  
  businessUuid!:string;
  isSelectingBranch: boolean=false;

  businessUuidSubjet$=new BehaviorSubject<any>(null);


  setBusinessUuid(uuid: string): void {
    this.isSelectingBranch=true;
    this.businessUuid = uuid;
    this.isSelectingBranch=false;
  }

  getCurrentBusinessUuid(): string {
    return this.businessUuid;
  }

  // private businessUuidSubject = new BehaviorSubject<string | null>(null);
  // businessUuid$ = this.businessUuidSubject.asObservable();

  // setBusinessUuid(uuid: string): void {
  //   console.log("New uuid: ", uuid);
  //   this.businessUuidSubject.next(uuid);
  // }

  // getCurrentBusinessUuid(): string {
  //   return this.businessUuidSubject.value;
  // }

}