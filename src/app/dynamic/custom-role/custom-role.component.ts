import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { NgForm } from '@angular/forms';
import { ResponseObject } from 'src/app/constants/ResponseObject';
import { BASE_URL } from 'src/app/constants/Routes';
import { RoleData } from 'src/app/models/CustomRole';

@Component({
  selector: 'app-custom-role',
  templateUrl: './custom-role.component.html',
  styleUrls: ['./custom-role.component.css']
})
export class CustomRoleComponent implements OnInit {
  
  createRole(form: NgForm) {
      const url = `${BASE_URL}/role`;
      this.http.post<ResponseObject>(url,this.roleData).subscribe({
        next: (response)=>{
          if (response.status) {
            this.roleData = response.data;
            this.fetchInitialRoleTemplate();
          }
          else {
            console.error('Failed to create role');
          }
        },
        error: (err) => {
          console.error('Error creating role', err);
        },

      })
}

  roleData : RoleData = {
    name: '',
    description: '',
    modules: []
  };

  constructor(private http: HttpClient) { }

  ngOnInit(): void {
    this.fetchInitialRoleTemplate();
    
  }

  fetchInitialRoleTemplate() {
    const url = `${BASE_URL}/role/all`;
    this.http.get<ResponseObject>(url).subscribe({
      next: (response) => {
        if (response.status) {
          this.roleData = response.data; 
        }
        else {
          console.error('Failed to fetch role template');
        }       
      },
      error: (err) => {
        console.error('Error fetching role template', err);
      },
    });
  }

}
