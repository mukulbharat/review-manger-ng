import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DynamicComponent } from './dynamic.component';
import { DashboardComponent } from './dashboard/dashboard.component';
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
import { RoleGuard } from '../guards/role.guard';
import { ReviewListingComponent } from './review-listing/review-listing.component';
import { AuthGuard } from '../guards/auth.guard';
import { CustomRoleComponent } from './custom-role/custom-role.component';
import { AddTagsComponent } from './add-tags/add-tags.component';
import { AddAmenitiesComponent } from './add-amenities/add-amenities.component';
import { BusinessProfileComponent } from './business-profile/business-profile.component';
import { AllUsersComponent } from './all-users/all-users.component';
import { ReportsComponent } from './reports/reports.component';
import { CampaignDetailsComponent } from './campaign-details/campaign-details.component';
import { BusinessDashboardComponent } from './business-dashboard/business-dashboard.component';
import { BusinessCampaignDashboardComponent } from './business-campaign-dashboard/business-campaign-dashboard.component';
import { BusinessCampaignListingComponent } from './business-campaign-listing/business-campaign-listing.component';
import { BusinessCreateCampaignComponent } from './business-create-campaign/business-create-campaign.component';
import { BusinessReviewListingComponent } from './business-review-listing/business-review-listing.component';
import { BroadcastListingComponent } from './broadcast-listing/broadcast-listing.component';
import { BroadcastCreateComponent } from './broadcast-create/broadcast-create.component';
import { BusinessOnboardingComponent } from './business-onboarding/business-onboarding.component';
import { RewardsComponent } from './rewards/rewards.component';
import { SettingsComponent } from './settings/settings.component';
import { CompareBusinessComponent } from './compare-business/compare-business.component';
import { SubscriptionComponent } from './subscription/subscription.component';
import { BillingComponent } from './billing/billing.component';
import { CoupansComponent } from './coupans/coupans.component';
import { PlanSummaryComponent } from './plan-summary/plan-summary.component';
import { PaymentSuccessComponent } from './payment-success/payment-success.component';
import { BusinessBillingComponent } from './business-billing/business-billing.component';
import { BusinessDashboardNewComponent } from './business-dashboard-new/business-dashboard-new.component';
import { AdminDashboardNewComponent } from './admin-dashboard-new/admin-dashboard-new.component';

// canActivate: [RoleGuard]
const routes: Routes = [

  { path: '', component: DashboardComponent , canActivate: [AuthGuard, RoleGuard] },
  { path: 'dashboard', component: DashboardComponent, canActivate: [AuthGuard,RoleGuard] },
  { path: 'dashboard-new', component: AdminDashboardNewComponent, canActivate: [AuthGuard] },
  { path: 'add-business', component: AddBusinessComponent, canActivate: [AuthGuard, RoleGuard] },
  { path: 'add-business/:uuid', component: AddBusinessComponent , canActivate: [AuthGuard, RoleGuard] },
  { path: 'business-listing', component: BusinessListingComponent, canActivate: [AuthGuard, RoleGuard] },
  { path: 'add-category', component: AddCategoryComponent, canActivate: [AuthGuard, RoleGuard] },
  { path: 'business/profile/:uuid', component: BusinessProfileComponent, canActivate: [AuthGuard, RoleGuard] },
  { path: 'role', component: CustomRoleComponent , canActivate: [AuthGuard, RoleGuard] },
  { path: 'add-sub-category', component: AddSubCategoryComponent,canActivate: [AuthGuard] },
  { path: 'business/profile', component: BusinessProfileComponent,canActivate: [AuthGuard,RoleGuard] },
  { path: 'campaign', component: CampaignComponent, canActivate: [AuthGuard, RoleGuard] },
  { path: 'review-listing', component: ReviewListingComponent, canActivate: [AuthGuard, RoleGuard] },
  { path: 'add-tags', component: AddTagsComponent, canActivate: [AuthGuard, RoleGuard] },
  { path: 'add-amenities', component: AddAmenitiesComponent, canActivate: [AuthGuard, RoleGuard] },
  { path: 'all-users', component: AllUsersComponent, canActivate: [AuthGuard, RoleGuard] },
  { path: 'reports', component: ReportsComponent, canActivate: [AuthGuard, RoleGuard] },
  { path: 'campaign-details', component: CampaignDetailsComponent , canActivate: [AuthGuard] }, //  need to update ROLE GUARD
  { path: 'business-dashboard', component: BusinessDashboardComponent,canActivate: [AuthGuard,RoleGuard] },
  { path: 'business-dashboard-new', component: BusinessDashboardNewComponent,canActivate: [AuthGuard] },
  // { path: 'business-campaign-dashboard', component: BusinessCampaignDashboardComponent },
  { path: 'business-campaign', component: BusinessCampaignListingComponent,canActivate: [AuthGuard,RoleGuard] },
  { path: 'business-create-campaign', component: BusinessCreateCampaignComponent , canActivate: [AuthGuard,RoleGuard]},
  { path: 'business-review', component: BusinessReviewListingComponent, canActivate: [AuthGuard,RoleGuard] },
  // { path: 'broadcast-listing', component: BroadcastListingComponent },
  // { path: 'create-broadcast', component: BroadcastCreateComponent },
  // { path: 'business-onboarding', component: BusinessOnboardingComponent },
  { path: 'business/create-campaign/:id', component: BusinessCreateCampaignComponent , canActivate: [AuthGuard,RoleGuard]},
  { path: 'rewards', component: RewardsComponent , canActivate: [AuthGuard,RoleGuard]},
  { path: 'compare', component: CompareBusinessComponent , canActivate: [AuthGuard]},
  { path: 'settings', component: SettingsComponent , canActivate: [AuthGuard,RoleGuard]},
  { path: 'billing', component: BillingComponent , canActivate: [AuthGuard,RoleGuard]},
  { path: 'subscription', component: SubscriptionComponent , canActivate: [AuthGuard]},
  { path: 'coupans', component: CoupansComponent , canActivate: [AuthGuard]},
  { path: 'plan-summary/:planType/:uuid', component: PlanSummaryComponent , canActivate: [AuthGuard]},
  { path: 'success', component: PaymentSuccessComponent , canActivate: [AuthGuard]},
  { path: 'business-billing', component: BusinessBillingComponent , canActivate: [AuthGuard]},// Role to be created in DB
  { path: '**', redirectTo: '/unauthorized'}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DynamicRoutingModule { }
