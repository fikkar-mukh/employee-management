import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { CurrencyPipe, NgClass } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { Employee, EmployeeSortField, SortDirection } from '../../models/employee.model';
import { EmployeeService } from '../../services/employee.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-employee-list',
  standalone: true,
  imports: [RouterLink, CurrencyPipe, NgClass],
  templateUrl: './employee-list.component.html'
})

export class EmployeeListComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly employeeService = inject(EmployeeService);
  private readonly authService = inject(AuthService);
  private subscription?: Subscription;

  employees: Employee[] = [];
  firstNameFilter = '';
  emailFilter = '';
  sortField: EmployeeSortField | '' = '';
  sortDirection: SortDirection = 'asc';
  page = 1;
  pageSize = 10;
  toastMessage = '';
  toastType: 'toast-warning' | 'toast-danger' = 'toast-warning';

  ngOnInit(): void {
    console.log('ngoninit masuk')
    this.employees = this.employeeService.getEmployees();
    this.subscription = this.employeeService.employees$.subscribe(items => this.employees = items);
    this.route.queryParamMap.subscribe(params => {
      const sort = params.get('sort');
      this.firstNameFilter = params.get('firstName') ?? '';
      this.emailFilter = params.get('email') ?? '';
      this.sortField = this.isEmployeeSortField(sort) ? sort : '';
      this.sortDirection = params.get('direction') === 'desc' ? 'desc' : 'asc';
      this.pageSize = Math.max(1, Number(params.get('pageSize')) || 10);
      this.page = Math.max(1, Number(params.get('page')) || 1);

      if (this.page > this.totalPages) {
        this.page = this.totalPages;
      }
    });
  }

  private isEmployeeSortField(value: string | null): value is EmployeeSortField {
    return value === 'username' ||
      value === 'firstName' ||
      value === 'lastName' ||
      value === 'email' ||
      value === 'basicSalary' ||
      value === 'status' ||
      value === 'group';
  }

  get currentQuery(): Record<string, string | number> {
    return { 
      firstName: this.firstNameFilter, 
      email: this.emailFilter, 
      sort: this.sortField, 
      direction: this.sortDirection, 
      page: this.page, 
      pageSize: this.pageSize };
  }

  get filteredEmployees(): Employee[] {
    const firstName = this.firstNameFilter.trim().toLowerCase();
    const email = this.emailFilter.trim().toLowerCase();
    return this.employees.filter(employee =>
      employee.firstName.toLowerCase().includes(firstName) &&
      employee.email.toLowerCase().includes(email)
    );
  }

  get sortedEmployees(): Employee[] {
    const employees = [...this.filteredEmployees];
    const field = this.sortField;

    // Belum ada sorting yang dipilih
    // default berdasarkan data baru.
    if (!field) {
      return employees;
    }

    return employees.sort((a, b) => {
      const valueA = a[field];
      const valueB = b[field];

      // const comparison = valueA.localeCompare(valueB);
      const comparison =
        typeof valueA === 'number' && typeof valueB === 'number'
        ? valueA - valueB
        : String(valueA).localeCompare(String(valueB));

      return this.sortDirection === 'asc'
        ? comparison
        : -comparison;
    });
  }

  get totalPages(): number { 
    return Math.max(1, Math.ceil(this.filteredEmployees.length / this.pageSize)); 
  }
  get pagedEmployees(): Employee[] { 
    return this.sortedEmployees.slice((this.page - 1) * this.pageSize, this.page * this.pageSize); 
  }
  get showingFrom(): number { 
    return this.filteredEmployees.length === 0 ? 0 : (this.page - 1) * this.pageSize + 1; 
  }
  get showingTo(): number { 
    return Math.min(this.page * this.pageSize, this.filteredEmployees.length); 
  }

  onFirstNameInput(event: Event): void { 
    this.firstNameFilter = (event.target as HTMLInputElement).value; 
    this.applyFilters(); 
  }

  onEmailInput(event: Event): void { 
    this.emailFilter = (event.target as HTMLInputElement).value; 
    this.applyFilters(); 
  }

  clearFilters(): void { 
    this.firstNameFilter = ''; this.emailFilter = ''; 
    this.applyFilters(); 
  }

  applyFilters(): void { 
    this.page = 1; 
    this.updateQuery(); 
  }

  sortBy(field: EmployeeSortField): void {
    if (this.sortField === field) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortField = field;
      this.sortDirection = 'asc';
    }

    // this.page = 1;
    this.updateQuery();
  }

  changePageSize(event: Event): void { 
    this.pageSize = Number((event.target as HTMLSelectElement).value); this.page = 1; this.updateQuery(); 
  }

  goToPage(page: number): void { 
    this.page = Math.min(Math.max(1, page), this.totalPages); this.updateQuery(); 
  }

  deleteEmployee(employee: Employee): void {
    if (!window.confirm(`Delete ${employee.firstName} ${employee.lastName}? This action cannot be undone.`)) return;
    this.employeeService.deleteEmployee(employee.id);
    this.employees = this.employeeService.getEmployees();
    this.page = Math.min(this.page, this.totalPages);
    this.updateQuery();
    this.showToast(`${employee.firstName} ${employee.lastName} has been deleted.`, 'toast-danger');
  }

  private updateQuery(): void {
    void this.router.navigate([], { 
      relativeTo: this.route, 
      queryParams: this.currentQuery, 
      replaceUrl: true 
    });
  }

  notifyEdit(employee: Employee): void {
    this.showToast(`Edit action selected for ${employee.firstName} ${employee.lastName}. (Demo only)`, 'toast-warning');
  }

  sortIcon(field: EmployeeSortField): string { 
    return this.sortField !== field ? '↕' : this.sortDirection === 'asc' ? '↑' : '↓'; 
  }

  statusClass(status: string): string { 
    return status.toLowerCase() === 'permanent' ? 'status-green' : status.toLowerCase() === 'contract' ? 'status-blue' : 'status-orange'; 
  }

  private showToast(message: string, type: 'toast-warning' | 'toast-danger'): void {
    this.toastMessage = message;
    this.toastType = type;
    window.setTimeout(() => this.toastMessage = '', 3000);
  }

  logout(): void { 
    this.authService.logout(); void this.router.navigate(['/login']); 
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe(); 
  }

}
