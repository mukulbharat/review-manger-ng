import { Injectable, NgZone } from '@angular/core';
import { BehaviorSubject, timer, Subscription } from 'rxjs';

export interface AlertMessage {
  type: 'success' | 'info' | 'warning' | 'error';
  message: string;
  // description?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AlertService {

  private alertSubject=new BehaviorSubject<AlertMessage | null>(null);
  alert$ = this.alertSubject.asObservable();

  // message!: string;
  // type: 'Error'| 'Warning'| 'Success';
  // closeable: boolean=true;
  constructor(private zone: NgZone) { }

  private autoDismissSub: Subscription | null = null;

  showAlert(type: AlertMessage['type'], message: string, autoDismissTime: number = 10000)
  {

    this.zone.run(() =>{
    this.alertSubject.next({type,message});

    this.autoDismissSub?.unsubscribe();

    this.autoDismissSub = timer(autoDismissTime).subscribe(() => {
      this.hideAlert();
    });
  });
  }
  hideAlert()
  {
    this.zone.run(()=>{
    this.alertSubject.next(null);
    this.autoDismissSub?.unsubscribe();
    this.autoDismissSub = null;
  });
  }
}
