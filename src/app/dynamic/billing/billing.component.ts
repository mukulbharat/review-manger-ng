import { Component, OnInit } from '@angular/core';
import { SubscriptionService } from 'src/app/services/subscription.service';

@Component({
  selector: 'app-billing',
  templateUrl: './billing.component.html',
  styleUrls: ['./billing.component.css']
})
export class BillingComponent implements OnInit {


  filterFlag: boolean = false;
  constructor(private subscriptionService: SubscriptionService) { }

  ngOnInit(): void {
    this.loadInvoices();
  }

  loadInvoices() {
    this.loading = true;
    this.subscriptionService.getInvoices(this.pageNumber, this.pageSize).subscribe({
      next: (res) => {
        if (res.status) {
          this.invoices = res.data.invoiceList;
          this.totalInvoices = res.data.totalInvoices;
        }
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }
  onPageChange(page: number) {
    this.pageNumber = page;
    this.loadInvoices();
  }
  filterOpen() {
    this.filterFlag = !this.filterFlag;
  }
  filterClose() {
    this.filterFlag = false;

  }

  invoices: any[] = [];
  totalInvoices: number = 0;
  pageNumber: number = 1;   // matches backend default
  pageSize: number = 10;    // matches backend default
  loading: boolean = false; // for loader
}
