import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Routes } from 'src/app/constants/Routes';
import { AuthService } from 'src/app/services/auth.service';
@Component({
  selector: 'app-unauthorized',
  templateUrl: './unauthorized.component.html',
  styleUrls: ['./unauthorized.component.css']
})
export class UnauthorizedComponent implements OnInit {


  isBusiness:boolean=false;

  readonly Routes = Routes;
  constructor(private router: Router,
              private authService:AuthService) { 
                this.isBusiness=this.authService.isBusiness();
              }

  ngOnInit(): void {
  }

}
