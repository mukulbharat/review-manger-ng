import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ActivePlan, PLAN_TYPES } from 'src/app/models/SubscriptionModel';
import { DataService } from 'src/app/services/data.service';
import { SubscriptionService } from 'src/app/services/subscription.service';

@Component({
  selector: 'app-subscription',
  templateUrl: './subscription.component.html',
  styleUrls: ['./subscription.component.css']
})
export class SubscriptionComponent implements OnInit {

  constructor(private  dataService : DataService , private subscriptionService: SubscriptionService,  private router: Router) { }

  ngOnInit(): void {
 
    this.businessUuid=this.dataService.getCurrentBusinessUuid();
    console.log("Subscription component - business uuid: ", this.businessUuid);
    this.getActivePlan();

  }

  businessUuid: string = '';
  activePlan!: ActivePlan;
  showActiveCard: boolean = true;
  hideButtons: boolean = false; // in case of error , hide buttons 
  getActivePlan() {
    this.hideButtons = false; // reset hideButtons to false before fetching
    this.subscriptionService.getActivePlan(this.businessUuid).subscribe({
      next: (response) => {
        if (response.status) {
          this.activePlan = response.data;
          if(response.data.planDetails === null || response.data.planDetails === undefined){
            this.showActiveCard = false;
            return;
          }
          this.showActiveCard = true;
        } else {
          //todo: manage the case when status is false
          console.warn(response.message);
          this.hideButtons = true;
          this.showActiveCard = false;
        }
      },
      error: (err) => {
         //todo: manage the case when status is false
         this.showActiveCard = false;
         this.hideButtons = true;
        console.error('Error fetching active plan:', err);
      }
    });
  }

  getDurationLabel(days: number): string {
    if (!days) {
      return '';
    }
  
    if (days <= 30) {
      return `${days} day${days > 1 ? 's' : ''}`;
    }
  
    const months = Math.floor(days / 30);
    return `${months} month${months > 1 ? 's' : ''}`;
  }

  planType!: string | null;
  freePlan  = PLAN_TYPES.FREE;
  quarterlyPlan = PLAN_TYPES.QUARTERLY;
  yearlyPlan = PLAN_TYPES.YEARLY;

  goToPlan(planType: string) {
    console.log('Navigating to plan:', planType, 'with UUID:', this.businessUuid);
    if (this.businessUuid) {
      this.router.navigate(['/plan-summary', planType, this.businessUuid]);
    }
  }
}
