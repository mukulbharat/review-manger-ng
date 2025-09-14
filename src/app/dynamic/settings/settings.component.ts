import { HttpClient } from '@angular/common/http';
import { Component, OnInit, TemplateRef } from '@angular/core';
import { NgForm } from '@angular/forms';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { ResponseObject } from 'src/app/constants/ResponseObject';
import { BASE_URL } from 'src/app/constants/Routes';
import { RolesListResponse } from 'src/app/models/CustomRole';
import { Employee } from 'src/app/models/UserObject';


declare var bootstrap: any; //to use Bootstrap's modal functionality

@Component({
  selector: 'app-settings',
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.css']
})

export class SettingsComponent implements OnInit {

  constructor(private http: HttpClient,private notification: NzNotificationService,private modalService: NgbModal) { }

  ngOnInit(): void {
    this.fetchRoles();
    this.fetchUsers();
  }

user = {
  userName: null,
  email: null,
  phone: null,
  role: null,
};
rolesList: RolesListResponse[] = [];
errorMessage = '';
isSubmitting = false;
  // Method to fetch roles from the backend
  fetchRoles() {
    this.http.get<ResponseObject>(`${BASE_URL}/role/list`)
      .subscribe({
        next: (res) => {
          if(res.status) {
            this.rolesList = res.data;
          }
          else {
            console.error('Failed to fetch roles:', res.message);
          }
        },
        error: (err) => {
          console.error('Error fetching roles:', err);
        }
      });
  }

  // Method to create a new user with  custom role
  createUser(form: NgForm) {

    if (form.invalid) {
      // Mark all fields as touched to trigger validation messages
      Object.values(form.controls).forEach(control => control.markAsTouched());
      return;
    }
     // Convert empty phone to null
    if (!this.user.phone || this.user.phone === '') {
      this.user.phone = null;
    }
    this.errorMessage = '';
    this.isSubmitting = true;
    // Call your create user API here
    this.http
      .post<ResponseObject>(`${BASE_URL}/role/custom-user`, this.user)
      .subscribe({
        next: (res) => {
          if (!res.status) {
            this.isSubmitting = false;
            this.errorMessage = res.message || 'Failed to create user';
            return;
          }
          this.errorMessage = '';
          this.isSubmitting = false; 
          form.resetForm();
          this.closeModal(form);
        //  Close the modal programmatically
        const modalEl = document.getElementById('createUser');
        if (modalEl) {
          const modalInstance = bootstrap.Modal.getInstance(modalEl) || new bootstrap.Modal(modalEl);
          modalInstance.hide();
        }
          this.fetchUsers(); // Refresh the user list
          this.notification.success('Success', 'User created successfully', {
            nzPlacement: 'bottomRight',
            nzDuration: 3000, 
          });
        },
        error: (err) => {
          this.isSubmitting = false;
          this.errorMessage = 'An error occurred while creating the user';
          console.error('Error creating user:', err);
        },
      });
  }

  closeModal(form: NgForm) {
    // Reset the form and close the modal
    form.resetForm();
    this.isSubmitting = false;
    this.errorMessage = '';
  }

  //for quick integration of user listing
  employees: Employee[] = [];
  isLoading = false;
  errorMessageForList: string | null = null;
  totalCount:number=0;
  page = 1;
  size = 10;
  fetchUsers(): void {
    this.isLoading = true;
    this.errorMessageForList = null;
    const url  = `${BASE_URL}/role/users?page=${this.page}&size=${this.size}`;
    this.http.get<ResponseObject>(url)
      .subscribe({
        next: (response) => {
          if (response.status) {
            this.employees = response.data.employeeList;
            this.totalCount = response.data.totalCount;
          } else {
            this.employees = [];
            this.errorMessage = response.message || 'Failed to fetch users.';
          }
          this.isLoading = false;
        },
        error: () => {
          this.employees = [];
          this.errorMessage = 'Something went wrong. Please try again later.';
          this.isLoading = false;
        }
      });
  }

  onPageChange(newPage: number): void {
    this.page = newPage;
    this.fetchUsers();
  }
  getShowingRange(): string {
    if (this.totalCount === 0) return '';
    const start = (this.page - 1) * this.size + 1;
    const end = Math.min(this.page * this.size, this.totalCount);
    return `Showing ${start} - ${end} of ${this.totalCount}`;
  }
  

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString(); // converts to "dd/mm/yyyy" (local format)
  }

  selectedEmployee: any = null;
  statusModalRef!: NgbModalRef ;
  modalRef!: NgbModalRef;
  toggleValue: boolean | undefined;
  statusError:string='';
 
 
  openStatusModal(emp: Employee, modal: TemplateRef<any>, event: Event) {
    event.preventDefault(); 
    event.stopPropagation();
  
    this.selectedEmployee = emp;
    this.toggleValue = !emp.isActive; 
    this.statusModalRef = this.modalService.open(modal, { centered: true });
  }
  
  cancelStatusToggle(modal: any) {
    this.statusModalRef.close();
    this.selectedEmployee = null;
    this.toggleValue = undefined;
  }
  
  confirmStatusToggle(modal: any) {
    if (!this.selectedEmployee) return;
  
    const uuid = this.selectedEmployee.uuid;
  
    this.http.get(`${BASE_URL}/role/deactive/emp/${uuid}`).subscribe({
      next: (res: any) => {
        if (res.status) {
          this.selectedEmployee!.isActive = this.toggleValue!;
        } else {
          // revert
          this.selectedEmployee!.isActive = !this.toggleValue!;
          this.statusError = res.message || 'Failed to update status.';
        }
      },
      error: (err) => {
        console.error(err);
        // revert
        this.selectedEmployee!.isActive = !this.toggleValue!;
        this.statusError = 'Something went wrong. Please try again.';
      },
      complete: () => {
        modal.close();
        this.selectedEmployee = null;
      }
    });
  }

deleteModalRef!: NgbModalRef;
isDeleting: boolean = false;
deleteErrorMsg:string='';

openDeleteModal(emp: any, modal: TemplateRef<any>) {
  this.selectedEmployee = emp;
  this.deleteModalRef = this.modalService.open(modal, { centered: true });
}

// Cancel deletion
cancelDelete(modal: any) {
  this.deleteModalRef.close();
  this.selectedEmployee = null;
}

// Confirm deletion
confirmDelete(modal: any) {
  if (!this.selectedEmployee) return;
  this.isDeleting = true;
  const uuid = this.selectedEmployee.uuid;

  this.http.delete(`${BASE_URL}/role/delete/emp/${uuid}`)
    .subscribe({
      next: (res: any) => {
        if (res.status) {
          // remove from employees list
          this.employees = this.employees.filter(emp => emp.uuid !== uuid);
        } else {
          this.deleteErrorMsg=res.message || 'Failed to delete employee.';
        }
      },
      error: (err) => {
        this.deleteErrorMsg='Error deleting employee:';
        console.error('Error deleting employee:', err);
      },
      complete: () => {
        this.isDeleting = false;
        modal.close();
        this.selectedEmployee = null;
      }
    });
}

editModalRef!: NgbModalRef;
editErrorMsg: string = '';
isEditing: boolean = false;


openEditModal(emp: any, modal: TemplateRef<any>) {
  this.selectedEmployee = { ...emp };
  this.editErrorMsg = '';
  this.editModalRef = this.modalService.open(modal, { centered: true });
}

closeEditModal(modal: any) {
  modal.close();
  this.selectedEmployee = null;
  this.editErrorMsg = '';
  this.isEditing = false;
}

submitEditEmployee(form: NgForm) {
  if (!this.selectedEmployee || form.invalid) return;

  this.isEditing = true;
  this.editErrorMsg = '';
  const uuid = this.selectedEmployee.uuid;
  const payload = {
    name: this.selectedEmployee.name,
    role: this.selectedEmployee.role
  };

  this.http.put(`${BASE_URL}/role/update/emp/${uuid}`, payload)
    .subscribe({
      next: (res: any) => {
        if (res.status) {
          // Update employee in list
          const index = this.employees.findIndex(emp => emp.uuid === uuid);
          if (index !== -1) {
            this.employees[index].name = this.selectedEmployee.name;
            this.employees[index].role = this.selectedEmployee.role;
          }
          this.closeEditModal(this.editModalRef);
        } else {
          this.editErrorMsg = res.message || 'Failed to update employee.';
          console.error(res.message || 'Failed to update employee');
        }
      },
      error: (err) => {
        this.editErrorMsg = err?.error?.message || 'Error updating employee. Please try again.';
        console.error('Error updating employee:', err);
      },
      complete: () => {
        // this.closeEditModal(this.editModalRef)
        this.isEditing = false;
      }
    });
}



  
  

  
  

}
