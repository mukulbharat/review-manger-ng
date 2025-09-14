import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BusinessCampaignListingComponent } from './business-campaign-listing.component';

describe('BusinessCampaignListingComponent', () => {
  let component: BusinessCampaignListingComponent;
  let fixture: ComponentFixture<BusinessCampaignListingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BusinessCampaignListingComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BusinessCampaignListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
