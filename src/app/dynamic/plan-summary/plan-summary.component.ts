import { Component, NgZone, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ResponseObject } from 'src/app/constants/ResponseObject';
import { PLAN_TYPES, SubscriptionInvoice } from 'src/app/models/SubscriptionModel';
import { SubscriptionService } from 'src/app/services/subscription.service';
import { environment } from 'src/environments/environment';

declare var Razorpay: any;
@Component({
  selector: 'app-plan-summary',
  templateUrl: './plan-summary.component.html',
  styleUrls: ['./plan-summary.component.css']
})
export class PlanSummaryComponent implements OnInit {

  constructor(private route: ActivatedRoute, private router: Router , private subscriptionService: SubscriptionService,private ngZone: NgZone) { }

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      this.uuid = params.get('uuid');
      this.planType = params.get('planType');
      console.log('UUID:', this.uuid);
      console.log('Plan Type:', this.planType);
      if (this.uuid && this.planType) {
        this.fetchSubscriptionPlan(this.planType, this.uuid);
      }
    });

  }

  uuid!: string | null;
  planType!: string | null;

  planSummaryData: any={
    planName: '',
    planDescription: '',
    planPrice: 0,
    planDurationInDays: 0,
    isPurchased: false,
    showFreePlan: true
  } // to store fetched plan summary data
  taxableAmount: number = 0;
  taxAmount: number = 0;

  loadingPlan: boolean = false;  // to control loader
  showErrorMessage: boolean = false; // to show error messages
  ableToProceedWithFreePlan : boolean = true; // to control free plan purchase button

  fetchSubscriptionPlan(planType: string, uuid: string): void {
    this.loadingPlan = true; //start loader
    this.showErrorMessage = false; // reset error message
    this.ableToProceedWithFreePlan = true; // reset free plan button state
    this.subscriptionService.getOrCreateSubscriptionPlan(planType, uuid)
      .subscribe({
        next: (res: ResponseObject) => {
          if (res.status) {
            this.loadingPlan = false; //stop loader
            this.planSummaryData = res.data;
            if(planType === PLAN_TYPES.FREE && !this.planSummaryData.canBuyFreePlan){
              // can not buy free plan again
              this.ableToProceedWithFreePlan = false // explicitly disable purchase button
            }
            this.calculatePayableAndTax(this.planSummaryData.planPrice);
            console.log('Subscription Data fetched ' , this.planSummaryData);

          } else {
            // handle failure
            this.loadingPlan = false; //stop loader
            this.showErrorMessage = true;
            console.log('Failed to fetch subscription data');
          }
        },
        error: (err) => {
          this.loadingPlan = false; //stop loader
          this.showErrorMessage = true;
          console.error('API error:', err);
        }
      });
  }

  calculatePayableAndTax(total: number): void {
    if (!total || total <= 0) {
      return;
    }
  
     this.taxableAmount = total / 1.18; // base amount
     this.taxAmount = total - this.taxableAmount; // GST part
    //  console.log(`Payable Amount: ${this.taxableAmount}, Tax Amount: ${this.taxAmount}`);
     this.taxableAmount = parseFloat(this.taxableAmount.toFixed(2))
     this.taxAmount = parseFloat(this.taxAmount.toFixed(2))
    //  console.log(`Payable Amount: ${this.taxableAmount}, Tax Amount: ${this.taxAmount}`);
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
  
  routeToPricing() {
    this.router.navigate(['/pricing',this.uuid]);
  }

proceedToPayment() {
  // Case 1: Free plan (no payment required)
  if (this.planSummaryData.planPrice == 0) {
    console.log("Free plan, no payment needed");
    this.savePaymentStatus({
      transactionId: 'FREE-PLAN',
      status: 'SUCCESS',
      paymentMode: 'FREE'
    });
    return;
  }

  // Case 2: Paid plan → Razorpay checkout
  const amount = this.planSummaryData.planPrice * 100; // Razorpay accepts paise
  const taxableAmount = this.taxableAmount; // you already calculated
  const taxAmount = this.taxAmount;
  console.log('Initiating payment of amount (in paise):', amount);

  const options = {
    key: environment.razorPayApiKey, // replace with your Razorpay Key ID
    amount: amount, // in paise
    currency: 'INR',
    name: 'POPREVU',
    description: `Payment for ${this.planSummaryData.planName}`,
    // image: '/assets/logo.png', // optional
    handler: (response: any) => {
      console.log('Payment successful:', response);
      console.log('Razorpay Payment ID:', response.razorpay_payment_id);
      // Call backend API to store payment status
      // this.savePaymentStatus(response.razorpay_payment_id, true);
      this.savePaymentStatus({
        transactionId: response.razorpay_payment_id,
        status: 'SUCCESS',
        paymentMode: response.method || 'RAZORPAY'
      });
    },
    notes: {
      plan: this.planSummaryData.planName,
      baseAmount: taxableAmount,
      tax: taxAmount,
      total: this.planSummaryData.planPrice,
    },
    theme: {
      color: '#3399cc'
    }
  };

  const rzp = new Razorpay(options);

  rzp.on('payment.failed', (response: any) => {
    console.error('Payment failed:', response.error);
    console.log('Razorpay Error Code:', response.error.code);
    // this.savePaymentStatus(response.error.metadata.payment_id, false);
  });

  rzp.open();
}


savePaymentStatus(paymentData: any) {
  const payload : SubscriptionInvoice= {
    planName: this.planSummaryData.planName,
    taxableAmount: this.taxableAmount,
    taxAmount: this.taxAmount,
    discountAmount: 0, // add if you have discounts
    payableAmount: this.planSummaryData.planPrice,
    transactionId: paymentData.transactionId,
    paymentMode: paymentData.paymentMode
  };

  console.log('Saving payment status with payload:', payload);
  if(this.uuid==null || this.planType==null ||
    !Object.values(PLAN_TYPES).includes(this.planType)){return}
    
  this.subscriptionService.createInvoice(payload , this.uuid , this.planType).subscribe({
    next: (res) => {
      if(res.status){
      console.log('Payment status saved successfully:', res);
       // Wrap navigation inside ngZone
       this.ngZone.run(() => {
        this.router.navigate(['/success']);
      });
      }
    },
    error: (err) => {
      console.error('Error saving payment status:', err);
    }
  });
}


}
