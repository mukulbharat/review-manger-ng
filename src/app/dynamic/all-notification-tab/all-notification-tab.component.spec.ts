import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AllNotificationTabComponent } from './all-notification-tab.component';

describe('AllNotificationTabComponent', () => {
  let component: AllNotificationTabComponent;
  let fixture: ComponentFixture<AllNotificationTabComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AllNotificationTabComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AllNotificationTabComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
