export interface Employee {
  id: number;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  birthDate: string;
  basicSalary: number;
  status: string;
  group: string;
  description: string;
}

// variabel dengan tipe EmployeeSortField hanya boleh berisi salah satu dari tujuh nilai ini
export type EmployeeSortField = 'username' | 'firstName' | 'lastName' | 'email' | 'basicSalary' | 'status' | 'group';
export type SortDirection = 'asc' | 'desc';
