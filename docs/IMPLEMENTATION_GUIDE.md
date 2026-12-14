# Implementation Guide

Dokumen ini menjelaskan alasan pembagian file dan alur utama aplikasi PeopleDesk.

## 1. Application bootstrap dan routing

`src/main.ts` menjalankan `bootstrapApplication(AppComponent, appConfig)`. Project menggunakan standalone component sehingga tidak membutuhkan `AppModule`.

`app.config.ts` mendaftarkan Angular Router. `app.routes.ts` mendefinisikan empat halaman:

- `/login`: halaman login.
- `/employees`: daftar employee.
- `/employees/new`: form tambah employee.
- `/employees/:id`: detail employee berdasarkan ID.

Tiga route employee memakai `authGuard`. Guard memeriksa `AuthService.isAuthenticated()`. Jika belum login, router mengarahkan pengguna ke `/login`.

## 2. Employee model

`models/employee.model.ts` mendefinisikan bentuk data employee dengan TypeScript `interface`. Dengan interface, komponen dan service menggunakan kontrak data yang sama dan kesalahan penamaan/properti lebih mudah diketahui saat development.

`birthDate` dan `description` disimpan sebagai string datetime ISO-like dari input `datetime-local`. `basicSalary` disimpan sebagai number, bukan string.

## 3. AuthService dan route guard

`AuthService.login()` membandingkan input dengan demo credential `admin` / `admin123`. Jika cocok, service menulis key `peopledesk_authenticated` ke LocalStorage.

`isAuthenticated()` membaca key tersebut. `logout()` menghapusnya. `authGuard` menggunakan service tersebut untuk mengizinkan atau menolak navigasi.

Ini hanya simulasi autentikasi untuk assessment frontend. Aplikasi production harus melakukan autentikasi di backend dan tidak boleh mengandalkan LocalStorage sebagai bukti keamanan.

## 4. EmployeeService dan dummy data

`EmployeeService` adalah tempat pengelolaan data employee, bukan masing-masing page. Saat service pertama kali dibuat:

1. Service mencoba membaca key `peopledesk_employees` dari LocalStorage.
2. Jika belum ada, service membuat 120 employee dummy.
3. Data awal disimpan ke LocalStorage.
4. Data dimasukkan ke `BehaviorSubject`.

`employees$` adalah Observable agar komponen dapat menerima perubahan data. `addEmployee()` membuat ID baru dan menambahkan data. `deleteEmployee()` menghapus berdasarkan ID. Kedua operasi memperbarui BehaviorSubject dan LocalStorage.

Keuntungan pemisahan ini: komponen tidak perlu tahu bagaimana data dibuat atau disimpan. Jika kelak backend tersedia, implementasi service dapat diganti dengan HTTP API tanpa mengubah seluruh tampilan.

## 5. Employee List: searching dengan AND

`filteredEmployees` melakukan filter seperti berikut:

```ts
return this.employees.filter(employee =>
  employee.firstName.toLowerCase().includes(firstName) &&
  employee.email.toLowerCase().includes(email)
);
```

Operator `&&` adalah bagian penting dari requirement AND. Artinya sebuah record hanya lolos jika First Name cocok **dan** Email cocok. Jika salah satu filter kosong, `includes('')` bernilai true sehingga filter kosong tidak membatasi hasil.

Urutan proses data pada halaman list:

1. `filteredEmployees`: menerapkan dua filter.
2. `sortedEmployees`: mengurutkan hasil filter berdasarkan kolom terpilih.
3. `pagedEmployees`: mengambil potongan array untuk halaman saat ini.

Dengan urutan tersebut, sorting dan pagination bekerja pada hasil pencarian, bukan pada keseluruhan data sebelum filter.

### Sorting

`sortBy(field)` mengubah kolom pengurutan. Jika kolom yang sama ditekan kembali, arah `asc` dan `desc` dibalik. Jika kolom berbeda dipilih, arah dimulai dari `asc`.

### Pagination

`totalPages` menghitung `ceil(jumlah hasil / pageSize)`. `pagedEmployees` menggunakan `slice(start, end)` untuk mengambil record yang ditampilkan. Page size dapat dipilih 5, 10, 25, atau 50.

### Query parameters

Kondisi list disimpan di URL sebagai `firstName`, `email`, `sort`, `direction`, `page`, dan `pageSize`. `currentQuery` mengumpulkan nilai-nilai tersebut. Link Add dan Detail membawa query yang sama. Tombol kembali di halaman Detail dan Cancel di halaman Add memakai query itu untuk kembali ke kondisi list sebelumnya.

Contoh URL:

```text
/employees?firstName=andi&email=andi&sort=email&direction=asc&page=2&pageSize=10
```

## 6. Add Employee: Reactive Forms

`FormBuilder` membuat satu `FormGroup` dengan sembilan kontrol sesuai atribut employee. Semua kontrol menggunakan `Validators.required`. Email juga menggunakan `Validators.email`; salary menggunakan `Validators.min(0)`; birth date menggunakan validator tambahan untuk menolak datetime di masa depan.

Ketika tombol Save ditekan:

1. `formSubmitted` diubah menjadi true agar pesan error tampil.
2. Jika form invalid, semua kontrol ditandai touched dan proses berhenti.
3. Jika valid, nilai diambil dengan `getRawValue()`.
4. Salary dikonversi ke number dan teks input di-trim.
5. Service menyimpan employee baru.
6. Router kembali ke list dengan query parameter yang sama.

`datetime-local` dipakai sebagai native datetime picker. Atribut `[max]` memberi batas pada browser dan custom validator memberi validasi tambahan di sisi Angular. Validasi frontend tetap dapat dilewati oleh pengguna yang memanipulasi browser; backend harus memvalidasi ulang jika aplikasi memakai API.

### Searchable group dropdown

`groups` menyimpan tepat 10 nama group. Textbox search memperbarui `groupSearch`. Getter `filteredGroups` hanya menampilkan option yang mengandung kata pencarian. Nilai yang disimpan tetap berasal dari `<select>` sehingga field group tetap dropdown.

## 7. Employee Detail dan formatting

Halaman detail membaca `id` dari route parameter, lalu meminta record dari `EmployeeService.getEmployeeById()`.

`CurrencyPipe` mengubah angka menjadi format Rupiah:

- List: `currency:'IDR':'symbol':'1.0-0':'id-ID'`.
- Detail: `currency:'IDR':'symbol':'1.2-2':'id-ID'` agar menampilkan dua angka desimal.

`DatePipe` mengubah datetime menjadi tampilan yang lebih mudah dibaca, misalnya `11 Dec 2026, 09:30`.

Tombol OK menavigasi ke `/employees` sambil membawa query parameters dari URL detail.

## 8. Responsive design

`styles.css` menggunakan CSS Grid dan Flexbox untuk layout. Media query pada lebar 760px mengubah filter dan form menjadi satu kolom, menyederhanakan header, dan mempertahankan tabel dalam area horizontal-scroll agar kolom tidak bertumpuk. Media query 430px melakukan penyesuaian tambahan untuk layar ponsel kecil.

## 9. Batasan yang disengaja

- Edit adalah dummy action dengan toast kuning karena soal secara eksplisit menyebut dummy button edit.
- Delete sungguhan di data lokal, dengan confirmation dialog dan toast merah.
- Tidak ada backend/API; data hanya tersimpan di browser yang digunakan.
- Login adalah simulasi dan tidak layak digunakan sebagai autentikasi production.
