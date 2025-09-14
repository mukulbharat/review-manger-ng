import { CUSTOM_ELEMENTS_SCHEMA,NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { DynamicRoutingModule } from './dynamic-routing.module';
import { DynamicComponent } from './dynamic.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { SidebarComponent } from '../common/sidebar/sidebar.component';
import { TopbarComponent } from '../common/topbar/topbar.component';
import { AddBusinessComponent } from './add-business/add-business.component';
import { BusinessListingComponent } from './business-listing/business-listing.component';
import { AddCategoryComponent } from './add-category/add-category.component';
import { CampaignComponent } from './campaign/campaign.component';
import { AlertsTabComponent } from './alerts-tab/alerts-tab.component';
import { MessagesTabComponent } from './messages-tab/messages-tab.component';
import { PageSearchResultsComponent } from './page-search-results/page-search-results.component';
import { PagesProfileComponent } from './pages-profile/pages-profile.component';
import { AllNotificationTabComponent } from './all-notification-tab/all-notification-tab.component';
import { AddSubCategoryComponent } from './add-sub-category/add-sub-category.component';
import { FormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NzNotificationModule } from 'ng-zorro-antd/notification';
import { ReviewListingComponent } from './review-listing/review-listing.component';
import { AllUsersComponent } from './all-users/all-users.component';
import { AddAmenitiesComponent } from './add-amenities/add-amenities.component';
import { AddTagsComponent } from './add-tags/add-tags.component';
import { ReportsComponent } from './reports/reports.component';
import { BusinessProfileComponent } from './business-profile/business-profile.component';
import { CampaignDetailsComponent } from './campaign-details/campaign-details.component';
import { CustomRoleComponent } from './custom-role/custom-role.component';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { BusinessDashboardComponent } from './business-dashboard/business-dashboard.component';
import { BusinessCampaignDashboardComponent } from './business-campaign-dashboard/business-campaign-dashboard.component';
import { BusinessCampaignListingComponent } from './business-campaign-listing/business-campaign-listing.component';
import { BusinessCreateCampaignComponent } from './business-create-campaign/business-create-campaign.component';
import { BusinessReviewListingComponent } from './business-review-listing/business-review-listing.component';
import { AngularEditorModule } from '@kolkov/angular-editor';
import { BroadcastListingComponent } from './broadcast-listing/broadcast-listing.component';
import { BroadcastCreateComponent } from './broadcast-create/broadcast-create.component';
import { NzSliderModule } from 'ng-zorro-antd/slider';
import { BusinessOnboardingComponent } from './business-onboarding/business-onboarding.component';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { NgChartsModule } from 'ng2-charts';
import { HighchartsChartModule } from 'highcharts-angular';
import { NzDatePickerModule } from 'ng-zorro-antd/date-picker';
import { NzImageModule } from 'ng-zorro-antd/image';
import { NgxShimmerLoadingModule } from 'ngx-shimmer-loading';
import { RewardsComponent } from './rewards/rewards.component';
import { NzToolTipModule } from 'ng-zorro-antd/tooltip';
import { SettingsComponent } from './settings/settings.component';
import { CompareBusinessComponent } from './compare-business/compare-business.component';
import { SubscriptionComponent } from './subscription/subscription.component';
import { BillingComponent } from './billing/billing.component';
import { CoupansComponent } from './coupans/coupans.component';
import { PlanSummaryComponent } from './plan-summary/plan-summary.component';
import { PaymentSuccessComponent } from './payment-success/payment-success.component';
import { BusinessBillingComponent } from './business-billing/business-billing.component';
import { BusinessDashboardNewComponent } from './business-dashboard-new/business-dashboard-new.component';
import { NgApexchartsModule } from 'ng-apexcharts';
import { AdminDashboardNewComponent } from './admin-dashboard-new/admin-dashboard-new.component';

@NgModule({
  
  declarations: [
    DynamicComponent,
    DashboardComponent,
    SidebarComponent,
    TopbarComponent,
    AddBusinessComponent,
    BusinessListingComponent,
    AddCategoryComponent,
    CampaignComponent,
    AlertsTabComponent,
    MessagesTabComponent,
    PageSearchResultsComponent,
    PagesProfileComponent,
    AllNotificationTabComponent,
    AddSubCategoryComponent,
    ReviewListingComponent,
    AllUsersComponent,
    AddAmenitiesComponent,
    AddTagsComponent,
    ReportsComponent,
    BusinessProfileComponent,
    CampaignDetailsComponent,
    CustomRoleComponent,
    BusinessDashboardComponent,
    BusinessCampaignDashboardComponent,
    BusinessCampaignListingComponent,
    BusinessCreateCampaignComponent,
    BusinessReviewListingComponent,
    BroadcastListingComponent,
    BroadcastCreateComponent,
    BusinessOnboardingComponent,
    RewardsComponent,
    SettingsComponent,
    CompareBusinessComponent,
    SubscriptionComponent,
    BillingComponent,
    CoupansComponent,
    PlanSummaryComponent,
    PaymentSuccessComponent,
    BusinessBillingComponent,
    BusinessDashboardNewComponent,
    AdminDashboardNewComponent,

  ],
  imports: [
    CommonModule,
    DynamicRoutingModule,
    FormsModule,
    NgbModule,
    NzNotificationModule,
    NzModalModule,
    NzSelectModule,
    AngularEditorModule,
    NzSliderModule,
    DragDropModule,
    NgChartsModule,
    HighchartsChartModule,
    NzImageModule,
    NgxShimmerLoadingModule,
    NzDatePickerModule,
    NzImageModule,
    NzToolTipModule,
    NgApexchartsModule
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class DynamicModule { }





