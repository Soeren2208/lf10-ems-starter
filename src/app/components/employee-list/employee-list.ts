import { Component, inject, OnInit } from '@angular/core';
import { EmployeeService } from '../../services/employee.service';

@Component({
  selector: 'app-employee-list',
  templateUrl: './employee-list.html',
  styleUrl: './employee-list.css',
})
export class EmployeeList implements OnInit {
  protected readonly employeeService = inject(EmployeeService);

  ngOnInit(): void {
    this.employeeService.load();
  }
}
