import { enableProdMode } from '@angular/core';
import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';

import { AppModule } from './app/app.module';
// import { environment } from './environments/environment';
// import lottie from 'lottie-web';
// import { defineElement } from 'lord-icon-element';


// if (environment.production) {
//   enableProdMode();
// }

//defineElement(lottie.loadAnimation);

platformBrowserDynamic().bootstrapModule(AppModule)
  .catch(err => console.error(err));
