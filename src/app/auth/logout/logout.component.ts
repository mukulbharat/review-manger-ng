import { Component, OnInit } from '@angular/core';
import { Routes } from 'src/app/constants/Routes';
@Component({
  selector: 'app-logout',
  templateUrl: './logout.component.html',
  styleUrls: ['./logout.component.css']
})
export class LogoutComponent implements OnInit {

  readonly Routes=Routes;
  constructor() { }

  ngOnInit(): void {
  }

}
