import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Employee } from '../models/employee.model';

const STORAGE_KEY = 'peopledesk_employees';

@Injectable({ providedIn: 'root' })
export class EmployeeService {
  readonly groups = [
    'Engineering', 'Human Resources', 'Finance', 'Marketing', 'Sales',
    'Product', 'Customer Support', 'Operations', 'Legal', 'Design'
  ];

  private readonly employeesSubject = new BehaviorSubject<Employee[]>(this.loadEmployees());
  readonly employees$ = this.employeesSubject.asObservable();

  getEmployees(): Employee[] {
    return this.employeesSubject.value;
  }

  getEmployeeById(id: number): Employee | undefined {
    return this.getEmployees().find(employee => employee.id === id);
  }

  addEmployee(employee: Omit<Employee, 'id'>): Employee {
    const nextId = Math.max(0, ...this.getEmployees().map(item => item.id)) + 1;
    const created: Employee = { ...employee, id: nextId };
    this.updateEmployees([created, ...this.getEmployees()]);
    return created;
  }

  deleteEmployee(id: number): void {
    this.updateEmployees(this.getEmployees().filter(employee => employee.id !== id));
  }

  private updateEmployees(employees: Employee[]): void {
    this.employeesSubject.next(employees);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(employees));
  }

  private loadEmployees(): Employee[] {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed: unknown = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed as Employee[];
      } catch {
        localStorage.removeItem(STORAGE_KEY);
      }
    }
    const seeded = this.createDummyEmployees(120);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
    return seeded;
  }

  private createDummyEmployees(total: number): Employee[] {
    const firstNames = ['Andi', 'Budi', 'Citra', 'Dewi', 'Eko', 'Fitri', 'Gilang', 'Hana', 'Indra', 'Joko', 'Kirana', 'Lukman'];
    const lastNames = ['Pratama', 'Saputra', 'Lestari', 'Wijaya', 'Permata', 'Hidayat', 'Nugraha', 'Putri', 'Santoso', 'Ramadhan'];
    const statuses = ['Permanent', 'Contract', 'Probation'];
    const employees: Employee[] = [];

    for (let index = 1; index <= total; index++) {
      const firstName = firstNames[(index - 1) % firstNames.length];
      const lastName = lastNames[(index * 3) % lastNames.length];
      const group = this.groups[(index - 1) % this.groups.length];
      const date = new Date(1985 + (index % 18), index % 12, (index % 27) + 1, 9, 0);
      employees.push({
        id: index,
        username: `employee${String(index).padStart(3, '0')}`,
        firstName,
        lastName,
        email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${index}@example.com`,
        birthDate: date.toISOString().slice(0, 16),
        basicSalary: 5000000 + (index * 175000),
        status: statuses[(index - 1) % statuses.length],
        group,
        description: new Date(2024, index % 12, (index % 27) + 1, 10, 0).toISOString().slice(0, 16)
      });
    }
    return employees;
  }
}
