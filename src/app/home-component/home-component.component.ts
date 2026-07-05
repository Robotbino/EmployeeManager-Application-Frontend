import { Component } from '@angular/core';
import { NgForm } from '@angular/forms';
import { Employee } from '../employee';
import { EmployeeService } from '../employee.service';
import { HttpErrorResponse } from '@angular/common/http';
import { OnInit } from '@angular/core';
@Component({
  selector: 'app-home-component',
  standalone:false,
  templateUrl: './home-component.component.html',
  styleUrl: './home-component.component.scss'
})
export class HomeComponentComponent implements OnInit {

  public employees!: Employee[];
  public editEmployee?: Employee;
  public deleteEmployee?: Employee;
  public activeModal: 'add' | 'edit' | 'delete' | null = null;
  public failedImages = new Set<number>();

  constructor(private employeeService: EmployeeService){}

  public getInitials(name?: string): string {
    if (!name) { return '?'; }
    const parts = name.trim().split(/\s+/);
    const first = parts[0]?.charAt(0) ?? '';
    const last = parts.length > 1 ? parts[parts.length - 1].charAt(0) : '';
    return (first + last).toUpperCase();
  }


  ngOnInit(): void {
      this.getEmployees();
  }

  public getEmployees(): void {
    this.employeeService.getEmployees().subscribe(
      (response:Employee[])=>{
        this.employees = response;
        console.log(`Employees`,response)
      },
      (error:HttpErrorResponse)=>{
        alert(error.message);
      }
    )
  }

  public onAddEmployee(addForm: NgForm): void {
    this.employeeService.addEmployees(addForm.value).subscribe(
      (response: Employee) => {
        console.log(response);
        this.getEmployees();
        this.closeModal();
        addForm.reset();
      },
      (error: HttpErrorResponse) => {
        alert(error.message);
        addForm.reset();
      }
    );
  }

  public onUpdateEmloyee(employee: Employee): void {
    this.employeeService.updateEmployees(employee).subscribe(
      (response: Employee) => {
        console.log(response);
        this.getEmployees();
        this.closeModal();
      },
      (error: HttpErrorResponse) => {
        alert(error.message);
      }
    );
  }

  public onDeleteEmloyee(employeeId: number): void {
    this.employeeService.deleteEmployees(employeeId).subscribe(
      (response: void) => {
        console.log(response);
        this.getEmployees();
        this.closeModal();
      },
      (error: HttpErrorResponse) => {
        alert(error.message);
      }
    );
  }

  public searchEmployees(key: string): void {
    console.log(key);
    const results: Employee[] = [];
    for (const employee of this.employees) {
      if (employee.name.toLowerCase().indexOf(key.toLowerCase()) !== -1
      || employee.email.toLowerCase().indexOf(key.toLowerCase()) !== -1
      || employee.phone.toLowerCase().indexOf(key.toLowerCase()) !== -1
      || employee.jobTitle.toLowerCase().indexOf(key.toLowerCase()) !== -1) {
        results.push(employee);
      }
    }
    this.employees = results;
    if (results.length === 0 || !key) {
      this.getEmployees();
    }
  }


  public openModal(employee: Employee | null, mode: 'add' | 'edit' | 'delete'): void {
    if (mode === 'edit') {
      this.editEmployee = employee!;
    }
    if (mode === 'delete') {
      this.deleteEmployee = employee!;
    }
    this.activeModal = mode;
  }

  public closeModal(): void {
    this.activeModal = null;
  }

}
