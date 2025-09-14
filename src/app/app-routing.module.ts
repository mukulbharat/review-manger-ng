import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AddBusinessComponent } from './dynamic/add-business/add-business.component';
import { BusinessListingComponent } from './dynamic/business-listing/business-listing.component';
import { AppComponent } from './app.component';
import { UnauthorizedComponent } from './common/unauthorized/unauthorized.component';
import { AuthGuard } from './guards/auth.guard';
import { SettingsComponent } from './dynamic/settings/settings.component';


// canActivate: [AuthGuard],
const routes: Routes = [
  // {path:'', component: AppComponent},
  {
    path: 'dynamic',
    // canActivate: [AuthGuard],
    loadChildren: () => import('./dynamic/dynamic.module').then(m => m.DynamicModule)
  },
  // {path:'add-business', component: AddBusinessComponent},
  // {path:'business-listing', component: BusinessListingComponent},
  {path:'auth-login', loadChildren: () => import('./auth/auth.module').then(m => m.AuthModule) },
  {path:'', loadChildren: () => import('./auth/auth.module').then(m => m.AuthModule) },
  {path: 'unauthorized', component: UnauthorizedComponent},
  { path: '', loadChildren: () => import('./dynamic/dynamic.module').then(m => m.DynamicModule) },
  {path: '**', redirectTo: '/unauthorized'}
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
