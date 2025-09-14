import { Component, OnInit } from '@angular/core';
import { CustomChartConfig } from 'src/app/models/CustomChartConfig';
import { CampaignService } from 'src/app/services/campaign.service';

@Component({
  selector: 'app-campaign',
  templateUrl: './campaign.component.html',
  styleUrls: ['./campaign.component.css']
})
export class CampaignComponent implements OnInit {

  // campaignImpression!: CustomChartConfig;
  
    constructor(private campaignService:CampaignService,) { }
  
    ngOnInit(): void {
      this.loadCategoryCounts();
    }
  
    // public campaignImpression: CustomChartConfig = {
    //     data: [
    //       {
    //         data: [12000, 15000, 18000, 10000, 20000],
    //         label: 'Monthly Revenue',
    //         fill: true,
    //         borderColor: '#3e95cd',
    //         backgroundColor: 'rgba(62,149,205,0.2)',
    //         lineTension: 0.3
    //       }
    //     ],
    //     labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May'],
    //     options: {
    //       responsive: true,
    //       legend: { display: true },
    //       scales: {
    //         yAxes: [{ ticks: { beginAtZero: true } }],
    //         xAxes: [{}]
    //       }
    //     },
    //     type: 'line',
    //     legend: true
    //   };
      public campaignImpression: CustomChartConfig = {
        data: {
          labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May'],
          datasets: [
            {
              data: [12000, 15000, 18000, 10000, 20000],
              label: 'Monthly Revenue',
              fill: true,
              borderColor: '#3e95cd',
              backgroundColor: 'rgba(62,149,205,0.2)',
              tension: 0.3 // ✅ updated from lineTension
            }
          ]
        },
        type: 'line',
        options: {
          responsive: true,
          plugins: {
            legend: {
              display: true
            }
          },
          scales: {
            y: {
              beginAtZero: true
            },
            x: {}
          }
        },
        plugins: []
      };
    
  
      campaignCounts: CategoryCampaignCount[] = [];
      totalCampaign:number=0;
      activeCampaign:number=0;
      expiredCampaign:number=0;
      loadCategoryCounts(): void {
        this.campaignService.getCampaignCategoryCount().subscribe({
          next: (res) => {
            if (res.status) {
              this.campaignCounts = res.data.categories;
              this.totalCampaign = res.totalItems;
              this.activeCampaign = res.data.activeCount;
              this.expiredCampaign = res.data.expiredCount;
            } else {
              console.warn('Failed to fetch campaign counts:', res.message);
            }
          },
          error: (err) => {
            console.error('API error while fetching campaign counts:', err);
          },
        });
      }
  
  
  
  }
  
  interface CategoryCampaignCount {
    categoryId: number;
    categoryName: string;
    campaignCount: number;
    imageUrl?: string;
  }


interface CategoryCampaignCount {
  categoryId: number;
  categoryName: string;
  campaignCount: number;
  imageUrl?: string;
}


