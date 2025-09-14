import { Component, OnInit } from '@angular/core';
import { Routes } from 'src/app/constants/Routes';
@Component({
  selector: 'app-broadcast-listing',
  templateUrl: './broadcast-listing.component.html',
  styleUrls: ['./broadcast-listing.component.css']
})
export class BroadcastListingComponent implements OnInit {
  readonly Routes=Routes;
  constructor() { }

  ngOnInit(): void {
  }


  // Show Broadcast timing
  showbroadFlag: boolean = false;
  showbroadtime() {
    this.showbroadFlag = !this.showbroadFlag;
  }


  // show broadcastlog
  showbroadlogsFlag: boolean = false;
  showbroadlogstime() {
    this.showbroadlogsFlag = !this.showbroadlogsFlag;
  }
}
