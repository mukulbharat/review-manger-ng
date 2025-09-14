import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BusinessCreateCampaignComponent } from './business-create-campaign.component';

describe('BusinessCreateCampaignComponent', () => {
  let component: BusinessCreateCampaignComponent;
  let fixture: ComponentFixture<BusinessCreateCampaignComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BusinessCreateCampaignComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BusinessCreateCampaignComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
