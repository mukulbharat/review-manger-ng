import { ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { BASE_URL, Routes } from 'src/app/constants/Routes';
import { ReviewObject } from 'src/app/models/ReviewObject';
import { BusinessReviewSummaryDto } from 'src/app/models/ReviewType';
import { AlertService } from 'src/app/services/alert.service';
import { AuthService } from 'src/app/services/auth.service';
import { DataService } from 'src/app/services/data.service';
import { ReviewService } from 'src/app/services/review.service';
import { CustomChartConfig } from 'src/app/models/CustomChartConfig';
import { takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { TrafficService } from 'src/app/services/traffic.service';
import { MonthlyTrafficDto } from 'src/app/models/MonthlyTrafficDto';
import { BusinessService } from 'src/app/services/business.service';
import { Router } from '@angular/router';
import { ChartData, ChartOptions, ChartDataset, ChartType } from 'chart.js';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import * as Highcharts from 'highcharts';
import HC_map from 'highcharts/modules/map';
import mapDataIN from '@highcharts/map-collection/countries/in/in-all.geo.json';
import { HttpClient, HttpParams } from '@angular/common/http';
import { ResponseObject } from 'src/app/constants/ResponseObject';
import { Chart, registerables } from 'chart.js';
import { CampaignService } from 'src/app/services/campaign.service';

import {
  ApexAxisChartSeries,
  ApexChart,
  ChartComponent,
  ApexDataLabels,
  ApexPlotOptions,
  ApexResponsive,
  ApexXAxis,
  ApexYAxis,
  ApexGrid,
  ApexLegend,
  ApexFill,
  ApexStates,
  ApexStroke,
  ApexTooltip,
  ApexTitleSubtitle,
  ApexMarkers,
} from "ng-apexcharts";

export type chartOptionsApex = {
  series?: ApexAxisChartSeries;
  chart?: ApexChart;
  dataLabels?: ApexDataLabels;
  plotOptions?: ApexPlotOptions;
  responsive?: ApexResponsive[];
  xaxis?: ApexXAxis;
  yaxis?: ApexYAxis | ApexYAxis[];
  legend?: ApexLegend;
  fill?: ApexFill;
  states?: ApexStates;
  stroke?: ApexStroke;
  grid?: ApexGrid;
  tooltip?: ApexTooltip;
  title?: ApexTitleSubtitle;
  markers?: ApexMarkers;

};


// 

HC_map(Highcharts);
Chart.register(...registerables, ChartDataLabels);




@Component({
  selector: 'app-business-dashboard-new',
  templateUrl: './business-dashboard-new.component.html',
  styleUrls: ['./business-dashboard-new.component.css']
})
export class BusinessDashboardNewComponent implements OnInit {


  businessUuid!: string;
  reviewSummary: BusinessReviewSummaryDto = new BusinessReviewSummaryDto();
  reviews!: ReviewObject[];
  loading = false;
  // monthlyRevenueChart!: CustomChartConfig;
  profileData: MonthlyTrafficDto[] = [];
  mainCampaignData: MonthlyTrafficDto[] = [];
  featuredCampaignData: MonthlyTrafficDto[] = [];
  selectedYear!: string; // Can be dynamically bound
  public monthlyProfileTrafficChart: CustomChartConfig | null = null;
  showProfileVisits: boolean = false;
  isMainCampaign: boolean = false;  // default when campaign tab opens
  chartOptionsLocation: any;
  chartConstructor: string = 'mapChart';
  mapDataIN: any = mapDataIN;
  Highcharts: typeof Highcharts = Highcharts;

  stateMapping: { [key: string]: string } = {
    "Andaman and Nicobar Islands": "in-an",
    "Andhra Pradesh": "in-ap",
    "Arunachal Pradesh": "in-ar",
    "Assam": "in-as",
    "Bihar": "in-br",
    "Chandigarh": "in-ch",
    "Chhattisgarh": "in-ct",
    "Dadra and Nagar Haveli and Daman and Diu": "in-dn",
    "Delhi": "in-dl",
    "Goa": "in-ga",
    "Gujarat": "in-gj",
    "Haryana": "in-hr",
    "Himachal Pradesh": "in-hp",
    "Jammu and Kashmir": "in-jk",
    "Jharkhand": "in-jh",
    "Karnataka": "in-ka",
    "Kerala": "in-kl",
    "Ladakh": "in-la",
    "Lakshadweep": "in-ld",
    "Madhya Pradesh": "in-mp",
    "Maharashtra": "in-mh",
    "Manipur": "in-mn",
    "Meghalaya": "in-ml",
    "Mizoram": "in-mz",
    "Nagaland": "in-nl",
    "Odisha": "in-or",
    "Puducherry": "in-py",
    "Punjab": "in-pb",
    "Rajasthan": "in-rj",
    "Sikkim": "in-sk",
    "Tamil Nadu": "in-tn",
    "Telangana": "in-tg",
    "Tripura": "in-tr",
    "Uttar Pradesh": "in-up",
    "Uttarakhand": "in-ut",
    "West Bengal": "in-wb",
  };

  readonly Routes = Routes;
  barChartLabels: unknown[] | undefined;
  constructor(
    private reviewsService: ReviewService,
    private alertService: AlertService,
    private authService: AuthService,
    private dataService: DataService,
    private trafficService: TrafficService,
    private businessService: BusinessService,
    private router: Router,
    private http: HttpClient,
    private cdr: ChangeDetectorRef,
    private campaignService: CampaignService
  ) {
    /**
   * APEX CHART Method
   */
    // Traffic Chart
    this.chartInit();

    // Campiagn Chart
    this.campaignChartInit();

    // Parameterwise gender and age 
    this.paramChartInit();
    this.locationparamChartInit();

    // Growth Perfromance Chart
    this.growthChartInit();

    // Competitor Analysis
    this.competitorChartInit();

    // Traffic Gender Age wise
    this.genderAgeChartInit()

    // Review Analysis
    this.reviewAnalysisChartInit();

  }

  private destroy$ = new Subject<void>();
  ngOnInit(): void {
    this.businessUuid = this.dataService.getCurrentBusinessUuid();
    this.selectedYear = new Date().getFullYear().toString();
    this.chartOptionsLocation = this.createLocationMap([]);

    if (this.businessUuid) {
      this.getReviewSummary();
      this.loadBusinessReviews();
      this.checkBusinessProfileCompletion();
      this.loadGenderData();
      this.loadAgeData();
      this.loadLocationWiseAnalytics();
      this.loadReviewTypeTrends();
      this.loadReviewTypeComparisons();
      this.loadBusinessSpendingSummary();
      this.loadCampaignCount();
      this.loadReviewStats();
    } else {
      this.dataService.businessUuidSubjet$.pipe(takeUntil(this.destroy$)).subscribe((resp) => {
        // console.log("task loading")
        if (resp) {
          this.businessUuid = this.dataService.getCurrentBusinessUuid();
          this.getReviewSummary();
          this.loadBusinessReviews();
        }
      })
    }
    // this.fetchMonthlyProfileTraffic();
    this.loadParameterAnalysis();
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1); // 1st of current month
    this.selectedDates = [firstDay, today];
    // this.loadGenderData();
    // this.loadAgeData();
    // this.loadLocationWiseAnalytics();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  getReviewSummary() {
    this.reviewsService.getBusinessReviewSummary(this.businessUuid).subscribe(res => {
      if (res.status) {
        this.reviewSummary = res.data;
      } else {
        console.error('Failed to fetch review summary:', res.message);
      }
    });
  }

  get starRatingStats(): { star: number, count: number, percentage: number }[] {
    const counts = this.reviewSummary?.starRatingCounts ?? [];
    const total = this.reviewSummary?.totalReviews ?? 0;

    return [...counts]
      .map((count, i) => ({
        star: i + 1,
        count,
        percentage: total > 0 ? Math.round((count / total) * 100) : 0
      }))
      .reverse(); // To make it from 5 → 1
  }

  roundDown(rating: number): number {
    return Math.floor(rating);
  }

  hasHalfStar(rating: number): boolean {
    const fraction = rating % 1;
    return fraction >= 0.25 && fraction < 0.75;
  }

  roundUp(rating: number): number {
    return Math.ceil(rating);
  }

  // emptyStars(rating: number): number {
  //   const full = Math.floor(rating);
  //   const hasHalf = this.hasHalfStar(rating) ? 1 : 0;
  //   return 5 - full - hasHalf;
  // }

  loadBusinessReviews() {
    this.loading = true;
    // const pageIndex=this.pageNumber-1;
    this.reviewsService.searchByBusiness(0, 8, this.businessUuid, [], '', null, null)
      .subscribe(
        (res) => {
          if (res.status) {
            this.loading = false;
            this.reviews = res.data;
            // this.totalItems=res.totalItems;
          } else {
            this.loading = false;
            this.reviews = [];
          }
        }, error => {
          this.loading = false;
          this.alertService.showAlert('error', 'Search failed');
          this.reviews = [];
        }
      )
  }


  fetchMonthlyProfileTraffic(): void {
    this.showProfileVisits = true;
    this.showNewVsRepeated = false;
    this.showReviewRatingTrend = false;
    this.showParameterWiseAnalysis = false;
    this.isLoading = true;
    this.trafficService.getBusinessProfileVists(this.businessUuid, this.selectedYear).subscribe((response: any) => {
      if (response.status && response.data) {
        this.prepareChart(response.data);
        this.isLoading = false;
      }
    });
  }

  onCampaignTabClick(): void {
    this.showProfileVisits = false;
    this.isMainCampaign = true;
    this.showNewVsRepeated = false;
    this.showReviewRatingTrend = false;
    this.showParameterWiseAnalysis = false;
    this.fetchMonthlyMainCampaignTraffic();
  }

  fetchMonthlyMainCampaignTraffic(): void {
    this.isMainCampaign = true;
    this.trafficService.getMainBusinessCampaignTraffic(this.businessUuid, this.selectedYear)
      .subscribe((response: any) => {
        if (response.status && response.data) {
          this.prepareChart(response.data);
        }
      });
  }

  fetchMonthlyFeaturedCampaignTraffic(): void {
    this.isMainCampaign = false;
    this.trafficService.getFeaturedBusinessCampaignTraffic(this.businessUuid, this.selectedYear)
      .subscribe((response: any) => {
        if (response.status && response.data) {
          this.prepareChart(response.data);
        }
      });
  }


  prepareChart(data: any[]): void {
    const labels = data.map((item: any) => {
      const [year, month] = item.monthYear.split('-');
      return new Date(parseInt(year), parseInt(month) - 1).toLocaleString('default', { month: 'short' });
    });

    const webData = data.map((item: any) => item.web);
    const androidData = data.map((item: any) => item.android);
    const iosData = data.map((item: any) => item.ios)

    this.monthlyProfileTrafficChart = {
      data: {
        labels: labels,
        datasets: [
          {
            label: 'Web Traffic',
            data: webData,
            backgroundColor: '#3E5F44',
            hoverBackgroundColor: '#3E5F44'
          },
          {
            label: 'Android Traffic',
            data: androidData,
            backgroundColor: '#93DA97',
            hoverBackgroundColor: '#93DA97'
          },
          {
            label: 'iOS Traffic',
            data: iosData,
            backgroundColor: '#E8FFD7',
            hoverBackgroundColor: '#E8FFD7'
          }
        ]
      },
      type: 'bar',
      options: {
        responsive: true,
        plugins: {
          datalabels: {
            display: false
          },
          legend: { display: true }
        },
        scales: {
          y: {
            beginAtZero: true,
            title: { display: true, text: 'Traffic Count' }
          },
          x: {
            title: { display: true, text: 'Month' }
          }
        }
      },
      plugins: []
    };
  }

  profileCompleted: boolean = false;
  incompleteFields: string[] = [];

  checkBusinessProfileCompletion() {
    this.businessService.checkBusinessProfileCompletion(this.businessUuid)
      .subscribe({
        next: (res) => {
          this.profileCompleted = res.data.complete; // now this is a boolean
          if (!this.profileCompleted) {
            this.incompleteFields = res.data.incompleteFields;
            // Store the incomplete fields in the service
            this.businessService.setIncompleteFields(this.incompleteFields);
          }
        },
        error: (err) => {
          console.error('Error checking profile completion', err);
          this.profileCompleted = false;
        }
      });
  }

  onEditButtonClick() {
    if (this.businessUuid) {
      this.router.navigate(['/add-business', this.businessUuid]);
    }
  }

  // source: string = 'all';
  // visitType: string = 'all';
  source: string | null = null;
  visitType: string | null = null;
  selectedDates: Date[] = [];

  // Gender-wise Chart
  genderChartData: ChartData<'pie', number[], string | string[]> = {
    labels: [],
    datasets: [{ data: [], backgroundColor: ['#4b38b3', '#f06548', '#ffbe0b '] }]
  };
  genderChartOptions: ChartOptions<'pie'> = {
    responsive: true,
    plugins: {
      datalabels: {
        formatter: (value: number, ctx: any) => {
          const total = ctx.chart.data.datasets[0].data.reduce((a: number, b: number) => a + b, 0);
          return ((value / total) * 100).toFixed(1) + '%';
        },
        color: '#fff'
      },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            const label = context.label || '';
            const value = context.parsed;
            const total = context.chart.data.datasets[0].data.reduce((a: number, b: number) => a + b, 0);
            const percentage = ((value / total) * 100).toFixed(1);
            return `${label}: ${value} (${percentage}%)`;
          }
        }
      }
    }
  };
  genderChartPlugins = [ChartDataLabels];

  totalGenderCount!: number;
  loadGenderData() {
    const [startDate, endDate] = this.getDateFilters();
    this.businessService.getGenderWiseCounts(this.businessUuid, this.source, this.visitType, startDate, endDate)
      .subscribe(res => {
        if (res.status) {
          const counts = res.data.map((item: any) => item.count);
          // this.genderChartData = {
          //   labels: res.data.map((item: any) => item.gender || 'Unknown'),
          //   datasets: [{ data: res.data.map((item: any) => item.count) }]
          // };
          //   this.genderChartData = {
          //   labels: res.data.map((item: any) => item.gender || 'Unknown'),
          //   datasets: [{
          //     data: res.data.map((item: any) => item.count),
          //     backgroundColor: ['#3E5F44', '#5E936C', '#93DA97'], // keep your custom colors
          //     hoverBackgroundColor: ['#2E4833', '#497255', '#6FB276'], // hover colors
          //     borderColor: ['#ffffff', '#ffffff', '#ffffff'], // white border
          //     hoverBorderColor: ['#cccccc', '#cccccc', '#cccccc'], // light gray on hover
          //     borderWidth: 2
          //   }]
          // };
          const filteredData = res.data.filter((item: any) => item.count > 0);

          this.genderChartData = {
            labels: filteredData.map((item: any) => item.gender || 'Unknown'),
            datasets: [{
              data: filteredData.map((item: any) => item.count),
              backgroundColor: ['#4b38b3', '#f06548', '#ffbe0b'],
              hoverBackgroundColor: ['#4b38b3', '#f06548', '#ffbe0b'],
              borderColor: ['#ffffff', '#ffffff', '#ffffff'],
              hoverBorderColor: ['#cccccc', '#cccccc', '#cccccc'],
              borderWidth: 2
            }]
          };
          this.totalGenderCount = counts.reduce((sum: number, value: number) => sum + value, 0);
          this.genderChartOptions = {
            plugins: {
              legend: {
                display: false
              }
            }
          };
        }
      });
  }

  // Age-wise Chart
  ageChartData: ChartData<'pie', number[], string | string[]> = {
    labels: [],
    datasets: [{ data: [], backgroundColor: ['#4b38b3', '#f06548', '#ffbe0b', '#299cdb'] }]
  };
  ageChartOptions: ChartOptions<'pie'> = {
    responsive: true,
    plugins: {
      legend: {
        display: false
      },
      datalabels: {
        formatter: (value: number, ctx: any) => {
          const total = ctx.chart.data.datasets[0].data.reduce((a: number, b: number) => a + b, 0);
          return ((value / total) * 100).toFixed(1) + '%';
        },
        color: '#fff'
      }
    }
  };
  ageChartPlugins = [ChartDataLabels];

  totalAgeCount!: number;
  loadAgeData() {
    const [startDate, endDate] = this.getDateFilters();
    this.businessService.getAgeWiseCounts(this.businessUuid, this.source, this.visitType, startDate, endDate)
      .subscribe(res => {
        if (res.status) {
          const counts = res.data.map((item: any) => item.count);
          // this.ageChartData = {
          //   labels: res.data.map((item: any) => item.ageGroup),
          //   datasets: [{ data: res.data.map((item: any) => item.count) }]
          // };
          // this.ageChartData = {
          //   labels: res.data.map((item: any) => item.ageGroup),
          //   datasets: [{
          //     data: res.data.map((item: any) => item.count),
          //     backgroundColor: ['#3E5F44', '#5E936C', '#93DA97', '#E8FFD7'], // your custom colors
          //     hoverBackgroundColor: ['#2E4833', '#497255', '#6FB276'], // hover colors
          //     borderColor: ['#ffffff', '#ffffff', '#ffffff'], // white border
          //     hoverBorderColor: ['#cccccc', '#cccccc', '#cccccc'], // light gray on hover
          //     borderWidth: 2
          //   }]
          // };
          const filteredData = res.data.filter((item: any) => item.count > 0);

          this.ageChartData = {
            labels: filteredData.map((item: any) => item.ageGroup),
            datasets: [{
              data: filteredData.map((item: any) => item.count),
              backgroundColor: ['#4b38b3', '#f06548', '#ffbe0b'],
              hoverBackgroundColor: ['#4b38b3', '#f06548', '#ffbe0b'],
              borderColor: ['#ffffff', '#ffffff', '#ffffff'],
              hoverBorderColor: ['#cccccc', '#cccccc', '#cccccc'],
              borderWidth: 2
            }]
          };
          this.totalAgeCount = counts.reduce((sum: number, value: number) => sum + value, 0);
        }
      });
  }

  private getDateFilters(): [string?, string?] {
    const startDate = this.selectedDates?.[0] ? this.selectedDates[0].toISOString().split('T')[0] : undefined;
    const endDate = this.selectedDates?.[1] ? this.selectedDates[1].toISOString().split('T')[0] : undefined;
    return [startDate, endDate];
  }

  applyFilters() {
    this.loadGenderData();
    this.loadAgeData();
    this.loadLocationWiseAnalytics()
  }

  totalLocationCount: number = 0;
  loadLocationWiseAnalytics(): void {
    const [startDate, endDate] = this.getDateFilters();
    this.businessService.getLocationWiseCounts(this.businessUuid, this.source, this.visitType, startDate, endDate)
      .subscribe(
        response => {
          if (response.status && response.data) {
            this.totalLocationCount = response.data.reduce((sum: number, item: any) => sum + item.count, 0);

            const transformedData = this.transformLocationData(response.data, this.totalLocationCount);
            this.chartOptionsLocation = this.createLocationMap(transformedData);
          } else {
            this.totalLocationCount = 0;
            // Render a map with zero counts if the data is empty
            this.chartOptionsLocation = this.createLocationMap([]);
          }
        },
        error => {
          console.error('Error fetching location-wise data:', error);
          this.totalLocationCount = 0;
          this.chartOptionsLocation = this.createLocationMap([]);
        }
      );
  }

  transformLocationData(data: any[], totalCount: number): { 'hc-key': string; value: number; name: string; cities?: any[] }[] {
    const transformedResult: { [key: string]: { value: number; name: string; cities?: any[]; rawCount: number } } = {};

    // Initialize all states with a count of 0
    Object.entries(this.stateMapping).forEach(([name, hcKey]) => {
      transformedResult[hcKey] = {
        value: 0,
        name: name,
        cities: [],
        rawCount: 0 // Store the raw count for the tooltip
      };
    });

    // Merge backend data into the base map and calculate percentage
    data.forEach(item => {
      const stateName = item.state;
      const stateKey = this.stateMapping[stateName];
      if (stateKey) {
        const percentage = totalCount > 0 ? (item.count / totalCount) * 100 : 0;
        transformedResult[stateKey] = {
          value: percentage, // Set the value to the percentage
          name: stateName,
          cities: item.cities,
          rawCount: item.count // Store raw count separately
        };
      }
    });

    // Convert the result map to an array for Highcharts
    return Object.values(transformedResult).map(item => ({
      'hc-key': this.stateMapping[item.name],
      value: item.value,
      name: item.name,
      cities: item.cities,
      rawCount: item.rawCount // Return the raw count as well
    }));
  }

  createLocationMap(data: any[]): any {
    return {
      chart: {
        map: mapDataIN,
      },
      title: {
        text: '',
      },
      mapNavigation: {
        enabled: true,
        buttonOptions: {
          verticalAlign: 'bottom',
        },
      },
      colorAxis: {
        min: 0,
        stops: [
          [0, '#ffffff'],
          [0.5, '#299cdb'],
          [1, '#4b38b3'],
        ],
      },
      tooltip: {
        formatter: function (this: Highcharts.TooltipFormatterContextObject): string {
          const point = this.point as any;
          const stateName = point.name;
          const percentage = point.value; // Now this is the percentage
          const rawCount = point.rawCount; // This is the raw count

          // Display tooltip only for states with users
          if (rawCount > 0) {
            let tooltip = `<b>${stateName}</b>: ${percentage.toFixed(1)}% <br/>(Total Users: ${rawCount})`;
            const cities = point.cities;
            if (cities && cities.length > 0) {
              tooltip += '<br/>Cities:<br/>';
              cities.forEach((city: any) => {
                tooltip += `&bull; ${city.city}: ${city.count}<br/>`;
              });
            }
            return tooltip;
          } else {
            return `<b>${stateName}</b>: 0.0%`;
          }
        },
      },
      series: [
        {
          type: 'map',
          mapData: mapDataIN,
          joinBy: 'hc-key',
          data: data,
          name: 'User Percentage',
          states: {
            hover: {
              color: '#4b38b3',
            },
          },
          dataLabels: {
            enabled: true,
            formatter: function (this: any): string {
              // Display percentage only for states with non-zero percentage
              return this.point.value > 0 ? `${this.point.value.toFixed(1)}%` : '';
            },
          },
        },
      ],
    };
  }

  reviewTypeInsights: any[] = [];
  loadingDashboardInsight: boolean = false;
  // component.ts
  colors = ['bg-green-500', 'bg-blue-500', 'bg-indigo-500', 'bg-yellow-500'];
  loadDashboardInsights() {
    this.loadingDashboardInsight = true;
    this.reviewsService.getBusinessDemographics(this.businessUuid).subscribe(
      response => {
        if (response.status) {
          // console.log("Gettig the insoghts", response.data);
          this.reviewTypeInsights = response.data.reviewTypes;
          this.loadingDashboardInsight = false;
        } else {
          this.alertService.showAlert('error', 'Error to fetch insights');
        }
      }
    )
  }

  stats: any[] = []; // holds monthly data
  showNewVsRepeated: boolean = false;
  newVsRepeatedChart: CustomChartConfig | null = null;

  // loadNewVsRepeatedCustomers(){
  //   this.showNewVsRepeated=true;
  //   this.showProfileVisits=false;
  //   this.showReviewRatingTrend=false;

  // this.businessService.getNewVsRepeatedCustomers(this.businessUuid, this.selectedYear)
  //       .subscribe((res) => {
  //         if (res.status) {
  //           this.stats = res.data;
  //           console.log('Monthly stats:', this.stats);
  //           // prepare bar chart dataset here
  //            this.prepareNewVsRepeatedChart(this.stats);
  //         }
  //       });
  //   }

  //   prepareNewVsRepeatedChart(data: any[]): void {
  //   // Convert months like 2025-01 → Jan
  //   const labels = Array.from(new Set(data.map((item: any) => {
  //     const [year, month] = item.month.split('-');
  //     return new Date(parseInt(year), parseInt(month) - 1).toLocaleString('default', { month: 'short' });
  //   })));

  //   // Group by month → source
  //   const webNew = labels.map((_, i) => {
  //     const monthKey = `${this.selectedYear}-${String(i+1).padStart(2,'0')}`;
  //     const item = data.find((d: any) => d.month === monthKey && d.source === 'web');
  //     return item ? item.newCustomers : 0;
  //   });
  //   const webRepeated = labels.map((_, i) => {
  //     const monthKey = `${this.selectedYear}-${String(i+1).padStart(2,'0')}`;
  //     const item = data.find((d: any) => d.month === monthKey && d.source === 'web');
  //     return item ? item.repeatedCustomers : 0;
  //   });

  //   const androidNew = labels.map((_, i) => {
  //     const monthKey = `${this.selectedYear}-${String(i+1).padStart(2,'0')}`;
  //     const item = data.find((d: any) => d.month === monthKey && d.source === 'android');
  //     return item ? item.newCustomers : 0;
  //   });
  //   const androidRepeated = labels.map((_, i) => {
  //     const monthKey = `${this.selectedYear}-${String(i+1).padStart(2,'0')}`;
  //     const item = data.find((d: any) => d.month === monthKey && d.source === 'android');
  //     return item ? item.repeatedCustomers : 0;
  //   });

  //   const iosNew = labels.map((_, i) => {
  //     const monthKey = `${this.selectedYear}-${String(i+1).padStart(2,'0')}`;
  //     const item = data.find((d: any) => d.month === monthKey && d.source === 'ios');
  //     return item ? item.newCustomers : 0;
  //   });
  //   const iosRepeated = labels.map((_, i) => {
  //     const monthKey = `${this.selectedYear}-${String(i+1).padStart(2,'0')}`;
  //     const item = data.find((d: any) => d.month === monthKey && d.source === 'ios');
  //     return item ? item.repeatedCustomers : 0;
  //   });

  //   this.newVsRepeatedChart = {
  //     type: 'bar',
  //     data: {
  //       labels: labels,
  //       datasets: [
  //         {
  //           label: 'Web - New',
  //           data: webNew,
  //           backgroundColor: 'rgba(62,149,205,0.6)',
  //           stack: 'Web'
  //         },
  //         {
  //           label: 'Web - Repeated',
  //           data: webRepeated,
  //           backgroundColor: 'rgba(62,149,205,0.9)',
  //           stack: 'Web'
  //         },
  //         {
  //           label: 'Android - New',
  //           data: androidNew,
  //           backgroundColor: 'rgba(255,159,64,0.6)',
  //           stack: 'Android'
  //         },
  //         {
  //           label: 'Android - Repeated',
  //           data: androidRepeated,
  //           backgroundColor: 'rgba(255,159,64,0.9)',
  //           stack: 'Android'
  //         },
  //         {
  //           label: 'iOS - New',
  //           data: iosNew,
  //           backgroundColor: 'rgba(153,102,255,0.6)',
  //           stack: 'iOS'
  //         },
  //         {
  //           label: 'iOS - Repeated',
  //           data: iosRepeated,
  //           backgroundColor: 'rgba(153,102,255,0.9)',
  //           stack: 'iOS'
  //         }
  //       ]
  //     },
  //     options: {
  //       responsive: true,
  //       plugins: {
  //         datalabels: {
  //     display: false
  //   },
  //         legend: { display: true }
  //       },
  //       scales: {
  //         x: {
  //           stacked: true,
  //           title: { display: true, text: 'Month' }
  //         },
  //         y: {
  //           stacked: true,
  //           beginAtZero: true,
  //           title: { display: true, text: 'Customers' }
  //         }
  //       }
  //     },
  //     plugins: []
  //   };
  // }

  chartData: any;
  chartOptions: any;
  listOfReviewType: any[] = [];
  showChart: boolean = true; // default to chart
  loadReviewTypeTrends() {
    this.reviewsService.getReviewTypeTrends(this.businessUuid).subscribe({
      next: (res: ResponseObject) => {
        if (res.status && res.data) {
          this.listOfReviewType = res.data || [];
          this.prepareChartData();
          this.analyzeReviewTypes();
        } else {
          this.listOfReviewType = [];
          this.chartData = null;
        }
      },
      error: (err) => {
        console.error("Error fetching review type trends", err);
        this.listOfReviewType = [];
        this.chartData = null;
      }
    });
  }

  ChartDataLabels = ChartDataLabels;
  prepareChartData() {
    const labels = this.listOfReviewType.map(item => item.reviewTypeName);
    const data = this.listOfReviewType.map(item => item.percentageDifference);
    // const colors = this.listOfReviewType.map(item =>
    //   item.percentageDifference >= 0 ? 'rgba(40, 167, 69, 0.7)' : 'rgba(220, 53, 69, 0.7)'
    // );
    const colors = this.listOfReviewType.map(item =>
      item.percentageDifference >= 0 ? '#45cb85' : '#f06548'
    );

    this.chartData = {
      labels,
      datasets: [
        {
          label: 'Growth %',
          data,
          backgroundColor: colors,
          borderColor: colors.map(c => c.replace('0.7', '1')),
          hoverBackgroundColor: colors,   // 👈 set hover color same as bar
          hoverBorderColor: colors,       // 👈 set hover border same as bar
          borderWidth: 1
        }
      ]
    };

    this.chartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        datalabels: {
          color: '#fff', // white text inside bar
          anchor: 'center',
          align: 'center',
          formatter: (value: any) => `${value}%`
        },
        tooltip: {
          callbacks: {
            label: (context: any) => {
              const index = context.dataIndex;
              const item = this.listOfReviewType[index];
              return `Last Month Avg: ${item.lastMonthAverage}`;
            }
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          // display: false,
          grid: { drawBorder: true },
          ticks: {
            callback: function (value: any) {
              return value + '%';
            }
          }
        },
        x: {
          display: false,
          grid: { drawBorder: true }
        }
      }
    };
  }




  // toggleView(type: 'improving' | 'declining') {
  //   this.showImproving = type === 'improving';
  // }

  toggleView(type: 'chart' | 'list') {
    this.showChart = type === 'chart';
  }

  reviewTypeComparisons: any[] = [];
  overallPercentageDifference: number = 0;

  comparisonChartData: any;
  comparisonChartOptions: any;
  showComparisonChart: boolean = true; // default to chart

  loadReviewTypeComparisons() {
    this.reviewsService.getReviewTypeComparison(this.businessUuid).subscribe({
      next: (res) => {
        if (res.status) {
          // store the review type comparison list
          this.reviewTypeComparisons = res.data.reviewTypeComparisons || [];

          // store the overall percentage difference (from backend)
          this.overallPercentageDifference = res.data.overallPercentageDifference ?? 0;

          this.prepareComparisonChart();
        } else {
          console.warn("Failed to fetch comparison:", res.message);
          this.reviewTypeComparisons = [];
          this.comparisonChartData = null;
        }
      },
      error: (err) => {
        console.error("Error fetching review type comparisons:", err);
        this.reviewTypeComparisons = [];
        this.comparisonChartData = null;
      }
    });
  }

  // prepareComparisonChart() {
  //   const labels = this.reviewTypeComparisons.map(item => item.reviewTypeName);
  //   const data = this.reviewTypeComparisons.map(item => item.percentageDifference);
  //   const colors = this.reviewTypeComparisons.map(item =>
  //     item.percentageDifference >= 0 ? 'rgba(40, 167, 69, 0.7)' : 'rgba(220, 53, 69, 0.7)'
  //   );

  //   this.comparisonChartData = {
  //     labels,
  //     datasets: [
  //       {
  //         label: 'Growth %',
  //         data,
  //         backgroundColor: colors,
  //         borderColor: colors.map(c => c.replace('0.7', '1')),
  //         borderWidth: 1
  //       }
  //     ]
  //   };

  //   this.comparisonChartOptions = {
  //     responsive: true,
  //     maintainAspectRatio: false,
  //     plugins: {
  //       legend: { display: false },
  //       datalabels: {
  //         color: '#fff',
  //         anchor: 'center',
  //         align: 'center',
  //         formatter: (value: any) => `${value}%`
  //       },
  //       tooltip: {
  //         callbacks: {
  //           label: (context: any) => {
  //             const index = context.dataIndex;
  //             const item = this.reviewTypeComparisons[index];
  //             return [
  //               `Industry Rating: ${item.subCategoryAverage}`,
  //               `My Rating: ${item.businessAverage}`,
  //               `Growth: ${item.percentageDifference}%`
  //             ];
  //           }
  //         }
  //       }
  //     },
  //     scales: {
  //       y: {
  //         beginAtZero: true,
  //         ticks: {
  //           callback: (value: any) => value + '%'
  //         }
  //         //  min: -100,           // lower bound
  //         // max: 100,            // upper bound
  //         // ticks: {
  //         //   stepSize: 25,      // interval of 25
  //         //   callback: (value: any) => value + '%'
  //         // },
  //         // grid: {
  //         //   drawBorder: true,
  //         //   color: (ctx: any) => 
  //         //     ctx.tick.value === 0 ? '#000' : 'rgba(0,0,0,0.1)' // make 0 line bold
  //         // }
  //       }
  //     }
  //   };
  // }

  prepareComparisonChart() {
    const labels = this.reviewTypeComparisons.map(item => item.reviewTypeName);
    const subCategoryData = this.reviewTypeComparisons.map(item => item.subCategoryAverage);
    const businessData = this.reviewTypeComparisons.map(item => item.businessAverage);
    const percentageDiff = this.reviewTypeComparisons.map(item => item.percentageDifference);

    this.comparisonChartData = {
      labels,
      datasets: [
        {
          label: 'Industry Rating',
          data: subCategoryData,
          backgroundColor: 'rgba(69, 203, 133)',
          borderColor: 'rgba(69, 203, 133)',
          borderWidth: 1,
          hoverBackgroundColor: 'rgba(69, 203, 133)',
          hoverBorderColor: 'rgba(69, 203, 133)',
        },
        {
          label: 'My Rating',
          data: businessData,
          backgroundColor: 'rgba(75, 56, 179)',
          borderColor: 'rgba(75, 56, 179)',
          borderWidth: 1,
          hoverBackgroundColor: 'rgba(75, 56, 179)',
          hoverBorderColor: 'rgba(75, 56, 179)',
          datalabels: {
            anchor: 'end',
            align: 'end',
            offset: 15, // push label higher above bar (increase if still collides)
            color: (ctx: any) => {
              const index = ctx.dataIndex;
              return percentageDiff[index] >= 0 ? 'green' : 'red';
            },
            font: {
              weight: 'bold'
            },
            formatter: (_value: number, context: any) => {
              const index = context.dataIndex;
              const diff = percentageDiff[index];
              return diff > 0 ? `+${diff}%` : `${diff}%`; // add + for positive
            }
          }
        }
      ]
    };

    this.comparisonChartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false, position: 'top' },
        datalabels: {
          anchor: 'center',
          align: 'center',
          color: '#fff',
          formatter: (value: number) => value.toFixed(1) // rating inside bar
        },
        tooltip: {
          callbacks: {
            label: (context: any) => {
              const datasetLabel = context.dataset.label || '';
              const value = context.parsed.y;
              const index = context.dataIndex;
              if (datasetLabel === 'My Rating') {
                return [
                  `${datasetLabel}: ${value}`,
                  `Growth: ${percentageDiff[index]}%`
                ];
              }
              return `${datasetLabel}: ${value}`;
            }
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          max: 5,
          ticks: { stepSize: 1 },
          title: { display: false, text: 'Rating' }
        },
        x: {
          ticks: { display: false, stepSize: 1 },
          title: { display: false, text: 'Review Types' }
        }
      }
    };
  }


  ranges = [
    // { label: 'Weekly', value: 'weekly' },
    { label: 'Monthly', value: 'monthly' },
    { label: 'Quarterly', value: 'quarterly' },
    { label: 'Yearly', value: 'yearly' },
    { label: 'Custom', value: 'custom' }
  ];
  reviewTrendChartData: any;
  reviewTrendChartOptions: any;
  isTrendLoading = false;
  selectedTrendRange: string = 'yearly';
  selectedTrendDateRange: any;
  showReviewRatingTrend: boolean = false;

  fetchReviewTrends(range: string = 'yearly', startDate?: Date, endDate?: Date) {
    let startStr = startDate ? startDate.toISOString().split('T')[0] : '';
    let endStr = endDate ? endDate.toISOString().split('T')[0] : '';
    this.isTrendLoading = true;
    this.showNewVsRepeated = false;
    this.showProfileVisits = false;
    this.showReviewRatingTrend = true;
    this.showParameterWiseAnalysis = false;
    this.isLoading = true;

    this.reviewsService.reviewAndRatingTrends(
      this.businessUuid,
      range,
      startStr,
      endStr
    ).subscribe({
      next: (res) => {
        const data = res.data?.data || [];
        this.prepareTrendChart(data);
        this.isTrendLoading = false;
        this.isLoading = false;
      },
      error: () => (this.isTrendLoading = false,

        this.isLoading = false
      )
    });
  }

  prepareTrendChart(data: any[]) {
    const labels = data.map(d => d.week || d.month || d.date);
    const reviewCounts = data.map(d => d.totalReviews);
    const avgRatings = data.map(d => d.avgRating);

    this.reviewTrendChartData = {
      labels,
      datasets: [
        {
          type: 'line' as const,
          label: 'Total Reviews',
          data: reviewCounts,
          borderColor: '#3E5F44',
          backgroundColor: '#3E5F44',
          yAxisID: 'y1'
        },
        {
          type: 'line' as const,
          label: 'Average Rating',
          data: avgRatings,
          borderColor: '#93DA97',
          backgroundColor: '#93DA97',
          fill: false,
          yAxisID: 'y2'
        }
      ]
    };

    this.reviewTrendChartOptions = {
      responsive: true,
      plugins: { legend: { position: 'top' } },
      scales: {
        y1: {
          type: 'linear',
          position: 'left',
          title: { display: true, text: 'Total Reviews' }
        },
        y2: {
          type: 'linear',
          position: 'right',
          min: 0,
          max: 5,
          title: { display: true, text: 'Avg Rating' },
          grid: { drawOnChartArea: false }
        }
      }
    };
  }

  onTrendFilterChange() {

    if (this.showReviewRatingTrend) {
      if (this.selectedTrendRange !== 'custom') {
        this.selectedTrendDateRange = null;
      }
      this.fetchReviewTrends(this.selectedTrendRange);
    }
    // if (this.selectedTrendRange !== 'custom') {
    //   this.selectedTrendDateRange=null;
    // if(this.showReviewRatingTrend){
    // this.fetchReviewTrends(this.selectedTrendRange);
    // }
    if (this.showNewVsRepeated) {
      if (this.selectedTrendRangeNewVsRepeated !== 'custom') {
        this.selectedTrendDateRangeNewVsRepeated = null;
      }
      this.fetchSourceWiseReviewCountAndAvgRating(this.selectedTrendRangeNewVsRepeated);
    }
    // }
  }

  onTrendDateRangeChange() {
    if (this.showReviewRatingTrend) {
      if (this.selectedTrendRange === 'custom' && this.selectedTrendDateRange?.length === 2) {
        const [start, end] = this.selectedTrendDateRange;
        this.fetchReviewTrends('custom', start, end);
      }
    }
    // if (this.selectedTrendRange === 'custom' && this.selectedTrendDateRange?.length === 2) {
    // const [start, end] = this.selectedTrendDateRange;
    // if(this.showReviewRatingTrend){
    // this.fetchReviewTrends('custom', start, end);
    // }
    if (this.showNewVsRepeated) {
      if (this.selectedTrendRangeNewVsRepeated === 'custom' && this.selectedTrendDateRangeNewVsRepeated?.length === 2) {
        const [start, end] = this.selectedTrendDateRangeNewVsRepeated;
        this.fetchSourceWiseReviewCountAndAvgRating('custom', start, end);
      }
    }
    // }
  }

  // stats: any[] = []; // holds monthly source-wise data
  // showNewVsRepeated: boolean=false;
  selectedTrendRangeNewVsRepeated: string = 'yearly';
  selectedTrendDateRangeNewVsRepeated: any;
  sourceWiseChart: CustomChartConfig | null = null;

  fetchSourceWiseReviewCountAndAvgRating(range: string = 'yearly', startDate?: Date, endDate?: Date) {
    let startStr = startDate ? startDate.toISOString().split('T')[0] : '';
    let endStr = endDate ? endDate.toISOString().split('T')[0] : '';

    this.showNewVsRepeated = true;
    this.showProfileVisits = false;
    this.showReviewRatingTrend = false;
    this.showParameterWiseAnalysis = false;
    this.isLoading = true;

    this.reviewsService.sourceWiseReviewCountAndAvgRating(
      this.businessUuid,
      range,
      startStr,
      endStr
    ).subscribe((res) => {
      if (res.status) {
        this.stats = res.data?.data || [];
        this.prepareSourceWiseChart(this.stats);
        this.isLoading = false;
      }
    });
  }

  // prepareSourceWiseChart(data: any[]): void {
  //   // X-axis labels: month/week/date depending on backend
  //   const labels = data.map((item: any) => item.date || item.week || item.month);

  //   // Collect all unique sources (web, android, ios, etc.)
  //   const allSources = Array.from(
  //     new Set(data.flatMap((d: any) => Object.keys(d.sources || {})))
  //   );

  //   // Build datasets dynamically
  //   const datasets = allSources.map((source, idx) => ({
  //     label: `${source} Reviews`,
  //     data: data.map((d: any) => d.sources[source]?.totalReviews || 0),
  //     backgroundColor: this.getSourceColor(idx),
  //     hoverBackgroundColor: this.getSourceHoverColor(idx),
  //     stack: source
  //   }));

  //   this.sourceWiseChart = {
  //     type: 'bar',
  //     data: {
  //       labels,
  //       datasets
  //     },
  //     options: {
  //       responsive: true,
  //       plugins: {
  //         datalabels: { display: false },
  //         legend: { display: true }
  //       },
  //       scales: {
  //         x: {
  //           stacked: true,
  //           title: { display: true, text: 'Time Range' }
  //         },
  //         y: {
  //           stacked: true,
  //           beginAtZero: true,
  //           title: { display: true, text: 'Review Count' }
  //         }
  //       }
  //     },
  //     plugins: []
  //   };
  // }

  prepareSourceWiseChart(data: any[]): void {
    const labels = data.map((item: any) => item.date || item.week || item.month);

    const allSources = Array.from(
      new Set(data.flatMap((d: any) => Object.keys(d.sources || {})))
    );

    // Review count bars
    const reviewDatasets = allSources.map((source, idx) => ({
      label: `${source} Reviews`,
      data: data.map((d: any) => d.sources[source]?.totalReviews || 0),
      backgroundColor: this.getSourceColor(idx),
      yAxisID: 'y', // left axis (count)
      stack: `${source}-reviews`
    }));

    // Avg rating bars (scaled to 5 max)
    const ratingDatasets = allSources.map((source, idx) => ({
      label: `${source} Avg Rating`,
      data: data.map((d: any) => d.sources[source]?.avgRating || 0),
      backgroundColor: this.getSourceHoverColor(idx),
      yAxisID: 'y1', // right axis (rating 0–5)
      stack: `${source}-ratings`
    }));

    this.sourceWiseChart = {
      type: 'bar',
      data: {
        labels,
        datasets: [...reviewDatasets, ...ratingDatasets]
      },
      options: {
        responsive: true,
        plugins: {
          datalabels: {
            display: false
          },
          legend: { display: true }
        },
        scales: {
          x: {
            stacked: false,
            title: { display: true, text: 'Time Range' }
          },
          y: {
            beginAtZero: true,
            title: { display: true, text: 'Review Count' }
          },
          y1: {
            type: 'linear',
            position: 'right',
            min: 0,
            max: 5,
            title: { display: true, text: 'Avg Rating' },
            grid: { drawOnChartArea: false }
          }
        }
      },
      plugins: []
    };
  }

  // Helpers for consistent colors
  private getSourceColor(index: number): string {
    const colors = [
      'rgba(62,149,205,0.6)',   // blue
      'rgba(255,159,64,0.6)',   // orange
      'rgba(153,102,255,0.6)',  // purple
      'rgba(75,192,192,0.6)',   // teal
      'rgba(255,205,86,0.6)'    // yellow
    ];
    return colors[index % colors.length];
  }

  private getSourceHoverColor(index: number): string {
    const colors = [
      'rgba(62,149,205,0.9)',
      'rgba(255,159,64,0.9)',
      'rgba(153,102,255,0.9)',
      'rgba(75,192,192,0.9)',
      'rgba(255,205,86,0.9)'
    ];
    return colors[index % colors.length];
  }

  // --- Parameter Analysis ---
  showParameterWiseAnalysis: boolean = true;
  isLoading: boolean = false;

  reviewTypeParameterInsights: any[] = [];
  selectedReviewTypeId!: number;
  parameterAnalysis: any = null;
  viewMode: 'gender' | 'age' | 'location' | 'cityDrilldown' = 'gender';
  // cityGenderChart: ChartData<'pie', number[], string | string[]> | null = null;
  parameterGenderChartData: ChartData<'pie'> | undefined;

  // Chart configs
  parameterGenderChartOptions: ChartOptions<'pie'> = {
    responsive: true,
    plugins: {
      // legend: { position: 'top' },
      legend: { display: false },
      tooltip: { enabled: true }
    }
  };
  parameterGenderChartPlugins = [];
  parameterAgeChartPlugins = [];

  // Load all review types + analysis
  loadParameterAnalysis() {
    this.showProfileVisits = false;
    this.showNewVsRepeated = false;
    this.showReviewRatingTrend = false;
    this.showParameterWiseAnalysis = true;
    this.isLoading = true;

    this.reviewsService.getParameterAnalysis(this.businessUuid).subscribe(res => {
      if (res.status) {
        this.reviewTypeParameterInsights = res.data.reviewTypes || [];
        this.isLoading = false;
        if (this.reviewTypeParameterInsights.length > 0) {
          this.selectReviewType(this.reviewTypeParameterInsights[0].reviewTypeId);
        }
      } else {
        this.reviewTypeParameterInsights = [];
        this.parameterAnalysis = null;
        this.isLoading = false;
      }
    });
  }

  cityChartData: ChartData<'pie'> | undefined;
  cityChartOptions: ChartOptions<'pie'> = {
    responsive: true,
    plugins: {
      legend: { position: 'top' },
      tooltip: {
        callbacks: {
          label: (context) => {
            const label = context.label || '';
            const value = context.parsed || 0;
            // Show count and avg rating together
            const city = this.parameterAnalysis?.cities?.find((c: any) => c.city === label);
            return `${label}: ${value} reviews (Avg: ${city?.avgRating?.toFixed(1) || 0})`;
          }
        }
      }
      // ,
      // datalabels: {
      //   color: '#ffffff',   // text color inside chart
      //   font: {
      //     weight: 'normal',
      //     size: 12
      //   },
      //   formatter: (value: number) => value // show count inside slice
      // }
    }

  };


  maleAgeChartData: ChartData<'pie'> | undefined;
  femaleAgeChartData: ChartData<'pie'> | undefined;

  selectReviewType(typeId: number) {
    this.selectedReviewTypeId = typeId;
    this.parameterAnalysis = this.reviewTypeParameterInsights.find(rt => rt.reviewTypeId === typeId);
    this.viewMode = 'gender';

    // ✅ Gender chart config moved to .ts
    if (this.parameterAnalysis?.genderSplit) {
      // this.parameterGenderChartData = {
      //   labels: ['Male', 'Female'],
      //   datasets: [{
      //     data: [
      //       this.parameterAnalysis.genderSplit.male?.count || 0,
      //       this.parameterAnalysis.genderSplit.female?.count || 0
      //     ],
      //     backgroundColor: ['#5E936C', '#E8FFD7'],
      //     borderColor: '#fff',
      //     borderWidth: 2,
      //     hoverBackgroundColor: ['#4a7857', '#cdeec7'],
      //     hoverBorderColor: '#fff'
      //   }]
      // };
      const rawData = [
        { label: 'Male', value: this.parameterAnalysis.genderSplit.male?.count || 0, color: '#544fc5', hover: '#544fc5' },
        { label: 'Female', value: this.parameterAnalysis.genderSplit.female?.count || 0, color: '#f45b5b', hover: '#f45b5b' }
      ];

      // ✅ filter out counts <= 0
      const filteredData = rawData.filter(item => item.value > 0);

      this.parameterGenderChartData = {
        labels: filteredData.map(item => item.label),
        datasets: [{
          data: filteredData.map(item => item.value),
          backgroundColor: filteredData.map(item => item.color),
          hoverBackgroundColor: filteredData.map(item => item.hover),
          borderColor: '#fff',
          hoverBorderColor: '#fff',
          borderWidth: 2
        }]
      };

    }

    if (this.parameterAnalysis?.ageGroups) {
      this.maleAgeChartData = {
        labels: this.parameterAnalysis.ageGroups.male
          .filter((a: any) => a.count > 0)
          .map((a: any) => a.ageGroup),
        datasets: [{
          data: this.parameterAnalysis.ageGroups.male
            .filter((a: any) => a.count > 0)
            .map((a: any) => a.count),
          backgroundColor: ['#3E5F44', '#5E936C', '#93DA97', '#E8FFD7'],
          borderColor: ['#3E5F44', '#5E936C', '#93DA97', '#E8FFD7'],
          hoverBackgroundColor: ['#3E5F44', '#5E936C', '#93DA97', '#E8FFD7'],
          hoverBorderColor: ['#3E5F44', '#5E936C', '#93DA97', '#E8FFD7']

        }]
      };

      this.femaleAgeChartData = {
        labels: this.parameterAnalysis.ageGroups.female
          .filter((a: any) => a.count > 0)
          .map((a: any) => a.ageGroup),
        datasets: [{
          data: this.parameterAnalysis.ageGroups.female
            .filter((a: any) => a.count > 0)
            .map((a: any) => a.count),
          backgroundColor: ['#3E5F44', '#5E936C', '#93DA97', '#E8FFD7'],
          borderColor: ['#3E5F44', '#5E936C', '#93DA97', '#E8FFD7'],
          hoverBackgroundColor: ['#3E5F44', '#5E936C', '#93DA97', '#E8FFD7'],
          hoverBorderColor: ['#3E5F44', '#5E936C', '#93DA97', '#E8FFD7']
        }]
      };
    }

    // ✅ Build cities pie chart
    if (this.parameterAnalysis?.cities) {
      this.cityChartData = {
        labels: this.parameterAnalysis.cities.map((c: any) => c.city),
        datasets: [{
          data: this.parameterAnalysis.cities.map((c: any) => c.count),
          backgroundColor: ['#3E5F44', '#5E936C', '#93DA97', '#E8FFD7', '#FFD580', '#FF8C42'], // expand as needed
          borderColor: ['#fff'],
          borderWidth: 2,
          hoverBackgroundColor: ['#3E5F44', '#5E936C', '#93DA97', '#E8FFD7'],
          hoverBorderColor: ['#3E5F44', '#5E936C', '#93DA97', '#E8FFD7']
        }]
      };
    }
  }

  cityMaleAgeChartData: ChartData<'pie'> | undefined;
  cityFemaleAgeChartData: ChartData<'pie'> | undefined;

  loadCityGenderSplit(city: string) {
    this.reviewsService.getCityGenderSplit(this.businessUuid, this.selectedReviewTypeId, city)
      .subscribe(res => {
        if (res.status) {
          const maleAgeGroups = res.data.ageGroups?.male || [];
          const femaleAgeGroups = res.data.ageGroups?.female || [];

          // Build male chart
          this.cityMaleAgeChartData = {
            labels: maleAgeGroups
              .filter((a: any) => a.count > 0)
              .map((a: any) => a.ageGroup),
            datasets: [{
              data: maleAgeGroups
                .filter((a: any) => a.count > 0)
                .map((a: any) => a.count),
              backgroundColor: ['#3E5F44', '#5E936C', '#93DA97', '#E8FFD7'],
              borderColor: ['#3E5F44', '#5E936C', '#93DA97', '#E8FFD7'],
              hoverBackgroundColor: ['#3E5F44', '#5E936C', '#93DA97', '#E8FFD7'],
              hoverBorderColor: ['#3E5F44', '#5E936C', '#93DA97', '#E8FFD7']
            }]
          };

          // Build female chart
          this.cityFemaleAgeChartData = {
            labels: femaleAgeGroups
              .filter((a: any) => a.count > 0)
              .map((a: any) => a.ageGroup),
            datasets: [{
              data: femaleAgeGroups
                .filter((a: any) => a.count > 0)
                .map((a: any) => a.count),
              backgroundColor: ['#3E5F44', '#5E936C', '#93DA97', '#E8FFD7'],
              borderColor: ['#3E5F44', '#5E936C', '#93DA97', '#E8FFD7'],
              hoverBackgroundColor: ['#3E5F44', '#5E936C', '#93DA97', '#E8FFD7'],
              hoverBorderColor: ['#3E5F44', '#5E936C', '#93DA97', '#E8FFD7']
            }]
          };

          this.cdr.detectChanges();
          this.viewMode = 'cityDrilldown';

        }
      });
  }

  get cityMaleTotal(): number {
    return this.cityMaleAgeChartData?.datasets[0]?.data?.reduce((a: number, b: number) => a + (b || 0), 0) || 0;
  }

  get cityFemaleTotal(): number {
    return this.cityFemaleAgeChartData?.datasets[0]?.data?.reduce((a: number, b: number) => a + (b || 0), 0) || 0;
  }

  // businessSpendingSummary: any[]=[];
  totalAmount: number = 0;
  totalSubscriptionAmount: number = 0;
  totalCampaignAmount: number = 0;
  mainCampaignAmount: number = 0;
  featuredCampaignAmount: number = 0;
  loadBusinessSpendingSummary() {
    this.businessService.businessSpendingSummary(this.businessUuid)
      .subscribe(res => {
        if (res.status) {
          // this.businessSpendingSummary=res.data;
          this.totalAmount = res.data.totalAmount;
          this.totalSubscriptionAmount = res.data.totalSubscriptionAmount;
          this.totalCampaignAmount = res.data.totalCampaignAmount;
          this.mainCampaignAmount = res.data.mainCampaignAmount;
          this.featuredCampaignAmount = res.data.featuredCampaignAmount;
        } else {
          // this.businessSpendingSummary=[];
        }
        error: (err: any) => {
          // this.businessSpendingSummary = [];
        }
      });
  }

  campaignCount: any = [];
  loadCampaignCount() {
    this.campaignService.getBusinessDashboardCampaignCount(this.businessUuid)
      .subscribe(res => {
        if (res.status) {
          this.campaignCount = res.data;
        } else {
          this.campaignCount = [];
        }
      });
  }

  reviewStats: any = []
  reviewDifference: number = 0;
  loadReviewStats() {
    this.reviewsService.getReviewStatsForBusinessDashboard(this.businessUuid)
      .subscribe(res => {
        if (res.status) {
          this.reviewStats = res.data;
          if (!this.reviewStats.isTopBusinessSelf) {
            this.reviewDifference = this.reviewStats.businessReviewCount - this.reviewStats.topBusinessReviewCount;
          }
        } else {
          this.reviewStats = [];
          this.reviewDifference = 0;
        }
      })
  }

  highestReviewType: any = null;
  lowestReviewType: any = null;

  analyzeReviewTypes() {
    if (!this.listOfReviewType || this.listOfReviewType.length === 0) {
      this.highestReviewType = null;
      this.lowestReviewType = null;
      return;
    }

    // Sort by allTimeAverage
    const sorted = [...this.listOfReviewType].sort(
      (a, b) => b.allTimeAverage - a.allTimeAverage
    );

    // Highest and lowest
    this.highestReviewType = sorted[0];
    this.lowestReviewType = sorted[sorted.length - 1];
  }

  get performanceStatus(): string {
    if (!this.reviewSummary?.averageRating) {
      return '';
    }

    const avg = this.reviewSummary.averageRating;

    if (avg < 3.7) {
      return 'Negative';
    } else if (avg >= 3.7 && avg <= 4.2) {
      return 'Neutral';
    } else {
      return 'Positive';
    }
  }

  /**
   * Apex static chart
   */

  // Static bar chart

  chartHeight = 300;
  chartRadius = 4;
  @ViewChild("mychart") chart!: ChartComponent;
  public chartOptionsApex!: Partial<chartOptionsApex>;

  chartInit() {
    this.chartOptionsApex = {
      series: [
        {
          name: "Web",
          data: [120, 145, 230, 180, 200, 210, 170, 155, 240, 199, 220, 135],
          color: "#4b38b3"
        },
        {
          name: "Android",
          data: [140, 160, 210, 190, 175, 220, 130, 245, 200, 180, 150, 235],
          color: "#45cb85" 
        },
        {
          name: "IOS",
          data: [150, 180, 200, 170, 220, 145, 195, 210, 135, 240, 205, 155],
          color: "#ffbe0b"
        }
      ],
      chart: {
        type: "bar",
        height: this.chartHeight,
        stacked: true,
        toolbar: {
          show: true
        },
        zoom: {
          enabled: true
        }
      },
      responsive: [
        {
          breakpoint: 480,
          // options: {
          //   legend: {
          //     position: "bottom",
          //     offsetX: -10,
          //     offsetY: 0
          //   }
          // }
        }
      ],
      plotOptions: {
        bar: {
          horizontal: false,
          columnWidth: "50%",
          borderRadius: this.chartRadius,
          borderRadiusApplication: 'end',
          borderRadiusWhenStacked: 'last'
        }
      },
      states: {
        hover: {
          filter: {
            type: "none",
          }
        },
        active: {
          filter: {
            type: "none",
          }
        }
      },
      xaxis: {
        type: "category",
        categories: [

          "Jan",
          "Feb",
          "Mar",
          "Apr",
          "May",
          "Jun",
          "Jul",
          "Aug",
          "Sep",
          "Oct",
          "Nov",
          "Dec"
        ]
      },
      legend: {
        show: false,
        position: "right",
        offsetY: 40
      },
      fill: {
        opacity: 1
      }
    };
  }



  // Campaign Chart
  @ViewChild("mychartCampaign") campaignChart!: ChartComponent;
  public campaignChartOptions!: Partial<chartOptionsApex>;



  campaignChartInit() {
    this.campaignChartOptions = {
      series: [
        {
          name: "Main",
          data: [12, 28, 35, 40, 22, 18, 30, 25, 44, 37, 29, 33],
          color: "#f06548"
        },
        {
          name: "Featured",
          data: [20, 15, 32, 27, 39, 25, 18, 30, 22, 28, 35, 40],
          color: "#4b38b3"
        }
      ],
      chart: {
        height: this.chartHeight,
        type: "line",
        dropShadow: {
          enabled: true,
          color: "#000",
          top: 18,
          left: 7,
          blur: 10,
          opacity: 0.2
        },
        toolbar: {
          show: true
        }
      },
      dataLabels: {
        enabled: true
      },
      stroke: {
        curve: "smooth",
        width: 2
      },
      xaxis: {
        type: "category",
        categories: [
          "Jan",
          "Feb",
          "Mar",
          "Apr",
          "May",
          "Jun",
          "Jul",
          "Aug",
          "Sep",
          "Oct",
          "Nov",
          "Dec"
        ]
      },
      legend: {
        show: false
      },
    };

  }

  // Parameter wise gender and age wise chart
  @ViewChild("paramCharts") cparamChart!: ChartComponent;
  public paramChartOptions!: Partial<chartOptionsApex>;

  paramChartInit() {
    this.paramChartOptions = {
      series: [
        {
          name: "Female",
          data: [
            0.4, 0.65, 0.76, 0.88
          ],
          color: "#f06548"
        },
        {
          name: "Male",
          data: [
            -0.4, -0.65, -0.76, -0.88,
          ],
          color: "#4b38b3"
        }
      ],
      chart: {
        type: "bar",
        height: 250,
        width: "100%",
        stacked: true,
        toolbar: {
          show: true
        },
      },
      plotOptions: {
        bar: {
          horizontal: true,
          barHeight: "50%",
          borderRadius: this.chartRadius
        }
      },
      dataLabels: {
        enabled: true
      },
      stroke: {
        width: 1,
        colors: ["#fff"]
      },
      grid: {
        xaxis: {
          lines: {
            show: false
          }
        }
      },
      yaxis: {
        min: -5,
        max: 5,
        title: {
          text: undefined
        }
      },
      legend: {
        show: false
      },
      tooltip: {},
      xaxis: {
        categories: [
          "51+",
          "41-50",
          "31-40",
          "18-30"
        ],
        title: {
          text: ""
        },
        labels: {}
      }
    };
  }

  // Location Based Gender & Age Group Information

  @ViewChild("locationparamCharts") locationparamChart!: ChartComponent;
  public locationparamChartOptions!: Partial<chartOptionsApex>;
  locationparamChartInit() {
    this.locationparamChartOptions = {
      series: [
        {
          name: "Female",
          data: [
            0.4, 0.65, 0.76, 0.88
          ],
          color: "#ffbe0b"
        },
        {
          name: "Male",
          data: [
            -0.4, -0.65, -0.76, -0.88,
          ],
          color: "#299cdb"
        }
      ],
      chart: {
        type: "bar",
        height: 250,
        width: "100%",
        stacked: true,
        toolbar: {
          show: true
        },
      },
      plotOptions: {
        bar: {
          horizontal: true,
          barHeight: "50%",
          borderRadius: this.chartRadius
        }
      },
      dataLabels: {
        enabled: true
      },
      stroke: {
        width: 1,
        colors: ["#fff"]
      },
      grid: {
        xaxis: {
          lines: {
            show: false
          }
        }
      },
      yaxis: {
        min: -5,
        max: 5,
        title: {
          text: undefined
        }
      },
      legend: {
        show: false
      },
      tooltip: {},
      xaxis: {
        categories: [
          "51+",
          "41-50",
          "31-40",
          "18-30"
        ],
        title: {
          text: ""
        },
        labels: {}
      }
    };
  }

  // Growth & Performance Chart
  @ViewChild("mychartGrowth") growthChart!: ChartComponent;
  public growthChartOptions!: Partial<chartOptionsApex>;
  growthChartInit() {
    this.growthChartOptions = {
      series: [
        {
          name: "Current Month",
          color: "#4b38b3",
          data: [4.5, 3.5, 5, 3, 2.5, 4]
        },
        {
          name: "Last Month",
          color: "#45cb85",
          data: [4, 5, 5, 2, 4, 5]
        },
        {
          name: "Avg. Difference",
          color: "#f06548",
          data: [-1.3, -1.5, 0, 0, 0, 1]
        }
      ],
      chart: {
        type: "bar",
        height: this.chartHeight,
        width: "100%",
        toolbar: {
          show: true
        },
      },
      plotOptions: {
        bar: {
          columnWidth: "50%",
          borderRadius: this.chartRadius
        }
      },
      dataLabels: {
        enabled: true
      },
      yaxis: {
        title: {
          // text: "Growth",
        },
        labels: {

        }
      },
      legend: {
        show: false
      },
      fill: {
        opacity: 1
      },
      xaxis: {
        type: "category",
        categories: [
          "Showroom & Facility",
          "Sales Staff Knowledge",
          "Pricing & Offers",
          "Vehicles Range",
          "Purchase & Loan Process",
          "Value For Money",
        ],
        labels: {
          show: false
        }
      },

    };
  }

  // Competitor Analysis
  @ViewChild("competitorChart") competitorChart!: ChartComponent;
  public competitorChartOptions!: Partial<chartOptionsApex>;

  competitorChartInit() {
    this.competitorChartOptions = {
      series: [
        {
          name: "Industry Rating",
          data: [3.0, 3.2, 3.8, 3.5, 2.8, 3.5],
          color: "#f06548"
        },
        {
          name: "My Rating",
          data: [4.5, 3.5, 5.0, 3.0, 2.5, 4.0],
          color: "#299cdb"
        }
      ],
      chart: {
        type: "bar",
        height: this.chartHeight,
        width: "100%",
        toolbar: {
          show: true
        },
      },
      plotOptions: {
        bar: {
          horizontal: false,
          columnWidth: "50%",
          borderRadius: this.chartRadius
        }
      },
      dataLabels: {
        enabled: true,
        formatter: function (val: number) {
          return val.toFixed(1); // show 1 decimal
        }
      },
      xaxis: {
        type: "category",
        categories: [
          "Jun",
          "Jul",
          "Aug",
          "Sep",
          "Oct",
          "Nov",
        ],
        labels: {
          show: false
        }
      },
      yaxis: {
        min: 1.0,
        max: 5.0,        // ✅ keep fixed scale 1–5
        tickAmount: 4,   // ✅ ticks at 1,2,3,4,5
        title: {
          text: "Rating"
        },
        labels: {
          formatter: function (val: number) {
            return val.toFixed(1);
          }
        }
      },
      tooltip: {
        y: {
          formatter: function (val: number) {
            return val.toFixed(1); // tooltip also shows rating format
          }
        }
      },
      legend: {
        show: false,
      },
      states: {
        hover: {
          filter: {
            type: "none"
          }
        },
        active: {
          filter: {
            type: "none"
          }
        }
      }
    };
  }

  // Traffice Analysis Gender and Age wise
  @ViewChild("genderageChart") genderageChart!: ChartComponent;
  public genderageChartOptions!: Partial<chartOptionsApex>;

  genderAgeChartInit() {
    this.genderageChartOptions = {
      series: [
        {
          name: "Male",
          color: "#4b38b3",
          data: [120, 180, 90, 60]
        },
        {
          name: "Female",
          color: "#45cb85",
          data: [100, 150, 110, 80]
        }
      ],
      chart: {
        height: this.chartHeight,
        type: "line",
        dropShadow: {
          enabled: true,
          color: "#000",
          top: 18,
          left: 7,
          blur: 10,
          opacity: 0.2
        },
        toolbar: {
          show: true
        }
      },
      dataLabels: {
        enabled: true
      },
      stroke: {
        curve: "smooth",
        width: 3
      },
      title: {
        text: "Traffic Count by Age Group",
        align: "left"
      },
      grid: {
        borderColor: "#e7e7e7",
        row: {
          colors: ["#f3f3f3", "transparent"],
          opacity: 0.5
        }
      },
      markers: {
        size: 4
      },
      xaxis: {
        categories: ["18-30", "31-40", "41-50", "51+"],
        title: {
          text: ""
        }
      },
      yaxis: {
        title: {
          text: ""
        },
        min: 0
      },
      legend: {
        position: "top",
        horizontalAlign: "right",
        floating: true,
        offsetY: -25,
        offsetX: -5
      }
    };

  }

  // Review Analysis Gender and Age wise
  @ViewChild("reviewAnalysisChart") reviewAnalysisChart!: ChartComponent;
  public reviewAnalysisChartOptions!: Partial<chartOptionsApex>;


  reviewAnalysisChartInit() {
    this.reviewAnalysisChartOptions = {
      series: [
        {
          name: "Web",
          type: "column",
          data: [12, 25, 33, 18, 27, 40, 36, 22, 28, 35, 30, 26],
          color: "#4b38b3"
        },
        {
          name: "Android",
          type: "column",
          data: [20, 15, 28, 32, 25, 37, 29, 41, 34, 30, 27, 22],
          color: "#45cb85"
        },
        {
          name: "IOS",
          type: "column",
          data: [35, 42, 38, 47, 50, 55, 48, 60, 52, 58, 46, 40],
          color: "#ffbe0b"
        },
        {
          name: "Total Reviews",
          type: "line",
          data: [55, 42, 50, 47, 50, 55, 90, 60, 75, 68, 80, 72],
          color: "#f06548"
        },
        {
          name: "Avg. Ratings",
          type: "line",
          data: [3.0, 4.2, 5.0, 4.7, 5.0, 4.5, 2.0, 3.5, 4.0, 3.8, 4.5, 4.2],
          color: "#299cdb"
        }
      ],
      chart: {
        height: 350,
        type: "line",
        stacked: false,
        toolbar: { show: true }
      },
      plotOptions: {
        bar: {
          horizontal: false,
          columnWidth: "90%",
          borderRadius: 4
        }
      },
      dataLabels: {
        enabled: true,
        style: { fontSize: "12px", fontWeight: "medium" },
        background: { enabled: true, foreColor: "#fff", borderRadius: 1 }
      },
      stroke: {
        width: [0, 0, 0, 3, 3],
        curve: "smooth"
      },
      xaxis: {
        categories: ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
          "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
      },
      // ✅ Multiple Y-axis
      // yaxis: [
      //   {
      //     title: { text: "" }, // left side
      //   },
      //   {
      //     opposite: true,
      //     title: { text: "" }, // right side
      //     min: 0,
      //     max: 5,
      //     decimalsInFloat: 1
      //   }
      // ],
      tooltip: {
        shared: true,
        intersect: false
      },
      legend: {
        horizontalAlign: "left",
        offsetX: 40
      }
    };

  }

}
