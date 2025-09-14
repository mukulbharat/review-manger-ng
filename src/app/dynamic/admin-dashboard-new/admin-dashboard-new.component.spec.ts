import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminDashboardNewComponent } from './admin-dashboard-new.component';

describe('AdminDashboardNewComponent', () => {
  let component: AdminDashboardNewComponent;
  let fixture: ComponentFixture<AdminDashboardNewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdminDashboardNewComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AdminDashboardNewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
