import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BusinessDashboardNewComponent } from './business-dashboard-new.component';

describe('BusinessDashboardNewComponent', () => {
  let component: BusinessDashboardNewComponent;
  let fixture: ComponentFixture<BusinessDashboardNewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BusinessDashboardNewComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BusinessDashboardNewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
