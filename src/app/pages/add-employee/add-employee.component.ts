import { Component, inject } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { EmployeeService } from '../../services/employee.service';

@Component({
  selector: 'app-add-employee',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './add-employee.component.html'
})

export class AddEmployeeComponent {
  private readonly fb = inject(FormBuilder);
  private readonly employeeService = inject(EmployeeService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly groups = this.employeeService.groups;
  groupSearch = '';
  formSubmitted = false;
  readonly maxDateTime = this.toLocalDateTimeValue(new Date());
  readonly returnQuery = this.route.snapshot.queryParams;

  readonly form = this.fb.nonNullable.group({
    username: ['', Validators.required],
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    birthDate: ['', [Validators.required, (control: AbstractControl) => {
      const value = control.value as string;
      return value && new Date(value).getTime() > Date.now() ? { futureDate: true } : null;
    }]],
    basicSalary: [null as number | null, [Validators.required, Validators.min(0)]],
    status: ['', Validators.required],
    group: ['', Validators.required],
    description: ['', Validators.required]
  });

  get filteredGroups(): string[] {
    const term = this.groupSearch.trim().toLowerCase();
    return this.groups.filter(group => group.toLowerCase().includes(term));
  }

  onGroupSearch(event: Event): void { 
    const value = (event.target as HTMLInputElement).value;
    this.groupSearch = value;

    // Jika pengguna mengubah pencarian,
    // kosongkan pilihan sebelumnya jika tidak lagi cocok.
    const selectedGroup = this.form.controls.group.value;

    if (
      selectedGroup &&
      !selectedGroup.toLowerCase().includes(value.trim().toLowerCase())
    ) {
      this.form.controls.group.setValue('');
    }
  }

  onGroupSelect(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;

    this.form.controls.group.setValue(value);
    this.groupSearch = value;
  }

  showError(field: string): boolean {
    const control = this.form.get(field);
    return !!control && control.invalid && (control.touched || this.formSubmitted);
  }

  save(): void {
    this.formSubmitted = true;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.getRawValue();
    this.employeeService.addEmployee({
      username: value.username.trim(),
      firstName: value.firstName.trim(),
      lastName: value.lastName.trim(),
      email: value.email.trim(),
      birthDate: value.birthDate,
      basicSalary: Number(value.basicSalary),
      status: value.status,
      group: value.group,
      description: value.description
    });
    void this.router.navigate(['/employees'], {
      //  queryParams: this.returnQuery 
      queryParams: {
        firstName: this.returnQuery['firstName'] ?? '',
        email: this.returnQuery['email'] ?? '',
        sort: '',
        direction: 'asc',
        page: 1,
        pageSize: this.returnQuery['pageSize'] ?? 10
      }
    });
  }

  private toLocalDateTimeValue(date: Date): string {
    const offset = date.getTimezoneOffset() * 60000;
    return new Date(date.getTime() - offset).toISOString().slice(0, 16);
  }
}
