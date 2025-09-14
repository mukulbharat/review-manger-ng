import { Component, OnInit } from '@angular/core';
import { Routes } from 'src/app/constants/Routes';
import { AccessModule } from 'src/app/models/AccessModel';
import { AuthService } from 'src/app/services/auth.service';

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css']
})
export class SidebarComponent implements OnInit {

  readonly Routes=Routes;
  isAdmin: boolean = false;
  isBusiness: boolean = false;
  
  accessModules: AccessModule[] = [];

  constructor(private  authService : AuthService) { }

  ngOnInit(): void {
    this.isAdmin = this.authService.isAdmin();
    this.isBusiness = this.authService.isBusiness();
    this.accessModules = this.authService.getAllowedRoutes();
    // Create array of allowed descriptions
    const allowed = this.accessModules.map(a => a.description);

    // Mark booleans
    this.canDashboard = allowed.includes(this.ADMIN_DASHBOARD);
    this.canBusinessListing = allowed.includes(this.BUSINESS_LISTING);
    this.canAddBusiness = allowed.includes(this.ADD_CATEGORY);
    this.canAddCategory = allowed.includes(this.ADD_CATEGORY);
    this.canAddAmenities = allowed.includes(this.ADD_AMENITIES);
    this.canCampaignAnalytics = allowed.includes(this.CAMPAIGN_ANALYTICS);
    this.canCampaignListing = allowed.includes(this.CAMPAIGN_LISTING);
    this.canUser = allowed.includes(this.USER);
    this.canReviews = allowed.includes(this.REVIEWS);
    this.canReports = allowed.includes(this.REPORTS);
    this.canRewards = allowed.includes(this.REWARDS);
    

  }

   // route path constants
    ADMIN_DASHBOARD = 'dashboard';
    BUSINESS_LISTING = 'business-listing';
    ADD_CATEGORY = 'add-category';    
    ADD_AMENITIES = 'add-amenities';
    CAMPAIGN_ANALYTICS = 'campaign';
    CAMPAIGN_LISTING = 'business-campaign';
    USER = 'all-users';
    REVIEWS = 'review-listing';
    REPORTS = 'reports';
    REWARDS = 'rewards';

   // booleans for access
  canDashboard = false;
  canBusinessListing = false;
  canAddBusiness = false;
  canAddCategory = false;
  canAddAmenities = false;
  canCampaignAnalytics = false;
  canCampaignListing = false;
  canUser = false;
  canReviews = false;
  canReports = false;
  canRewards = false;


}
