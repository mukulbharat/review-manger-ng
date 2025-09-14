import { NgModule,LOCALE_ID } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { AddBusinessComponent } from './dynamic/add-business/add-business.component';
import { RouterModule, Routes } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BusinessListingComponent } from './dynamic/business-listing/business-listing.component';
import { AuthModule } from './auth/auth.module';
import { DynamicModule } from './dynamic/dynamic.module';
import { LoginComponent } from './auth/login/login.component';
import { LogoutComponent } from './auth/logout/logout.component';
import { HTTP_INTERCEPTORS, HttpClient, HttpClientModule } from '@angular/common/http';
import { AuthComponent } from './auth/auth.component';
import { AddCategoryComponent } from './dynamic/add-category/add-category.component';
import { AngularFireModule } from '@angular/fire';
import { AngularFireStorageModule } from '@angular/fire/storage';
import { environment } from '../environments/environment';
import { LoaderComponent } from './common/loader/loader.component';
import { NzMessageModule } from 'ng-zorro-antd/message';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NzAlertModule } from 'ng-zorro-antd/alert';
import { UnauthorizedComponent } from './common/unauthorized/unauthorized.component';
import { TopbarComponent } from './common/topbar/topbar.component';
import { SidebarComponent } from './common/sidebar/sidebar.component';
import { NgrokInterceptor } from './interceptors/ngrok.interceptor';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { HighchartsChartModule } from 'highcharts-angular';
import { NgxShimmerLoadingModule } from 'ngx-shimmer-loading';
import { registerLocaleData } from '@angular/common';
import en from '@angular/common/locales/en';

import { NZ_I18N, en_US } from 'ng-zorro-antd/i18n';

import { AngularFireDatabaseModule } from '@angular/fire/database'; // ✅ Correct path
import { AngularFireAuthModule } from '@angular/fire/auth';

registerLocaleData(en);

@NgModule({
  declarations: [
    AppComponent,
    // AddBusinessComponent,
    // BusinessListingComponent
    LoginComponent,
    LogoutComponent,
    LoaderComponent,
    // SidebarComponent,
    // TopbarComponent,
    UnauthorizedComponent
  ],
  imports: [
    AngularFireModule.initializeApp(environment.firebaseConfig),
    AngularFireStorageModule,
    AngularFireDatabaseModule,
    AngularFireAuthModule,
    BrowserModule,
    AppRoutingModule,
    FormsModule,
    HttpClientModule,
    AuthModule,
    DynamicModule,
    NzMessageModule,
    BrowserAnimationsModule,
    NzAlertModule,
    DragDropModule,
    HighchartsChartModule,
    NgxShimmerLoadingModule
  ],
  providers: [
    {
      provide: HTTP_INTERCEPTORS,
      useClass: NgrokInterceptor,
      multi: true
    },
    { provide: NZ_I18N, useValue: en_US },       // NG-ZORRO in English
    { provide: LOCALE_ID, useValue: 'en-US' }
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
