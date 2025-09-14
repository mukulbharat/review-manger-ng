import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompareBusinessComponent } from './compare-business.component';

describe('CompareBusinessComponent', () => {
  let component: CompareBusinessComponent;
  let fixture: ComponentFixture<CompareBusinessComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CompareBusinessComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CompareBusinessComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
