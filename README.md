# PeopleDesk — Employee Management System

Mini project Angular 20.

## Fitur

- Login fungsional dengan demo credential dan route guard.
- 120 dummy employee yang dibuat otomatis pada kunjungan pertama.
- Penyimpanan employee dan status login menggunakan LocalStorage.
- Employee list dengan pencarian First Name **AND** Email, sorting, pagination, dan pilihan jumlah baris.
- Add employee dengan validasi mandatory, email, angka, dan birth date yang tidak boleh melewati waktu saat ini.
- Group dropdown dengan search textbox dan 10 pilihan group.
- Detail employee dengan format mata uang Rupiah dan tanggal.
- Edit menampilkan notifikasi kuning (sesuai requirement dummy action); delete meminta konfirmasi dan menampilkan notifikasi merah.
- Query parameter menjaga filter, sorting, page, dan page size ketika berpindah ke Add/Detail lalu kembali ke list.
- Responsive layout untuk desktop, tablet, dan mobile.

## Environment

- Node.js 20.19.0 atau lebih baru
- npm 10 atau lebih baru
- Angular 20
- Browser modern (Chrome, Edge, Firefox, atau Safari)

## Menjalankan aplikasi

1. Pastikan Node.js dan npm sudah terpasang.
2. Extract/clone repository ini.
3. Buka terminal pada folder project.
4. Install dependency:

   ```bash
   npm install
   ```

5. Jalankan development server:

   ```bash
   npm start
   ```

6. Buka `http://localhost:4200` pada browser.

## Demo login

| Field | Value |
|---|---|
| Username | `admin` |
| Password | `admin123` |
