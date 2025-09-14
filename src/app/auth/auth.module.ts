import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
//import { ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
//import { FormsModule } from '@angular/forms';

import { AuthRoutingModule } from './auth-routing.module';
import { AuthComponent } from './auth.component';
import { LoginComponent } from './login/login.component';
import { LogoutComponent } from './logout/logout.component';


@NgModule({
  declarations: [
    AuthComponent,
    // LoginComponent,
    // LogoutComponent
  ],
  imports: [
    CommonModule,
    AuthRoutingModule,
   // ReactiveFormsModule,
    // FormsModule,
    // HttpClientModule
  ]
})
export class AuthModule { }
