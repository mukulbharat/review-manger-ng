import { Component } from '@angular/core';
import { AlertMessage, AlertService } from './services/alert.service';
import { FirebaseAuthService } from './services/-firebase-auth.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'Review-Management';
  alert: AlertMessage | null=null;
  // private alertSubscription: Subscription | null = null;

  constructor(private alertService: AlertService, private authService: FirebaseAuthService){}

 
    alertSubscription = this.alertService.alert$.subscribe(alert => {
    this.alert = alert;
  });

  hideAlert() {
    this.alertService.hideAlert();
  }
  
}
