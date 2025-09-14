import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BusinessCampaignDashboardComponent } from './business-campaign-dashboard.component';

describe('BusinessCampaignDashboardComponent', () => {
  let component: BusinessCampaignDashboardComponent;
  let fixture: ComponentFixture<BusinessCampaignDashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BusinessCampaignDashboardComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BusinessCampaignDashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
