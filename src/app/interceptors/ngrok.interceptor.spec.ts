import { TestBed } from '@angular/core/testing';

import { NgrokInterceptor } from './ngrok.interceptor';

describe('NgrokInterceptor', () => {
  beforeEach(() => TestBed.configureTestingModule({
    providers: [
      NgrokInterceptor
      ]
  }));

  it('should be created', () => {
    const interceptor: NgrokInterceptor = TestBed.inject(NgrokInterceptor);
    expect(interceptor).toBeTruthy();
  });
});
