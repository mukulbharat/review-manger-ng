import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BusinessReviewListingComponent } from './business-review-listing.component';

describe('BusinessReviewListingComponent', () => {
  let component: BusinessReviewListingComponent;
  let fixture: ComponentFixture<BusinessReviewListingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BusinessReviewListingComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BusinessReviewListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
