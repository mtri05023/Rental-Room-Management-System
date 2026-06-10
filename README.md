# Website Quan Ly Nha Tro

Project quan ly nha tro/phong tro bang Next.js App Router, TypeScript, Tailwind CSS, Prisma ORM va MySQL local qua XAMPP/phpMyAdmin. Project khong dung SQLite.

## Chuc nang chinh

- Public: xem danh sach nha tro, danh sach phong, chi tiet phong, loc theo khu vuc/trang thai/gia/suc chua va gui yeu cau xem phong.
- Public chi hien phong `AVAILABLE` va `MAINTENANCE`; phong `RENTED` bi an khoi trang chu, `/rooms`, chi tiet nha tro va chi tiet phong.
- Chi phong `AVAILABLE` moi cho gui yeu cau dat lich xem phong.
- Admin: dang nhap, dashboard, quan ly nha tro, phong, anh phong, tien ich, yeu cau dat phong, khach thue, hop dong, thu tien tro, doanh thu.
- Doanh thu: thong ke theo thang/nam/nha tro/trang thai va xuat file Excel `.xlsx`.

## Cong nghe

- Next.js App Router
- TypeScript
- Tailwind CSS
- Prisma ORM
- MySQL qua XAMPP/phpMyAdmin
- bcryptjs cho hash password admin
- exceljs cho xuat bao cao doanh thu

## Cau hinh local voi XAMPP/MySQL

Tao database MySQL ten:

```text
nha_tro_db
```

File `.env`:

```env
DATABASE_URL="mysql://root:@localhost:3306/nha_tro_db"
ADMIN_SESSION_SECRET="change-this-secret"
```

Voi XAMPP mac dinh, user MySQL thuong la `root` va password de trong.

## Cai dat va chay

```bash
npm install
npx prisma generate
npx prisma migrate dev
npx prisma db seed
npm run dev
```

Mo website:

```text
http://localhost:3000
```

Build production:

```bash
npm run build
```

Neu database da duoc import thu cong bang SQL va Prisma bao `Drift detected`, hay sao luu du lieu truoc. Tren database dev co the dung:

```bash
npx prisma migrate reset
npx prisma db seed
```

Lenh reset se xoa du lieu trong database hien tai.

## Tai khoan admin mau

Seed tao admin mau:

```text
Email: admin@nha-tro.local
Password: 123456
```

Dang nhap tai:

```text
http://localhost:3000/admin/login
```

Sau khi dang nhap thanh cong, he thong luu session bang cookie `admin_session` va chuyen ve `/admin`. Toan bo route `/admin` va `/api/admin/*` duoc bao ve; chua login se redirect ve `/admin/login` hoac tra `401`.

## Quan ly phong

Vao `/admin/rooms` de xem, them, sua, xoa phong va doi trang thai:

- `AVAILABLE`: con trong, hien public va cho dat lich.
- `RENTED`: da thue, an khoi public.
- `MAINTENANCE`: bao tri, hien public de xem thong tin nhung khong cho dat lich.

Anh phong quan ly tai `/admin/rooms/[roomId]/images`: them URL anh, xoa anh, chon anh chinh va sap xep bang `sortOrder`.

## Thu tien tro

- `/admin/tenants`: quan ly khach thue.
- `/admin/contracts`: tao hop dong, chon phong va khach thue, nhap ngay bat dau, tien thue thang, tien coc va trang thai.
- Khi hop dong `ACTIVE`, phong duoc chuyen sang `RENTED`.
- `/admin/rent-payments`: tao va cap nhat khoan thu tien tro theo thang.

Trang thai thanh toan duoc tinh theo `paidAmount`:

- `UNPAID`: chua thu.
- `PARTIAL`: thu mot phan.
- `PAID`: da thu du.

## Doanh thu va xuat Excel

Vao `/admin/revenue`, chon thang/nam/nha tro/trang thai neu can, sau do bam `Xuat Excel doanh thu thang`.

API export:

```text
GET /api/admin/revenue/export?month=6&year=2026
```

File tai ve co ten dang:

```text
doanh-thu-thang-MM-YYYY.xlsx
```

## API public

```text
GET  /api/houses
GET  /api/houses/[houseId]
GET  /api/rooms
GET  /api/rooms/[roomId]
GET  /api/areas
GET  /api/amenities
POST /api/booking-requests
```

`POST /api/booking-requests` chi chap nhan phong `AVAILABLE`.

## API admin

Tat ca API sau can dang nhap admin:

```text
/api/admin/dashboard
/api/admin/houses
/api/admin/rooms
/api/admin/amenities
/api/admin/booking-requests
/api/admin/tenants
/api/admin/contracts
/api/admin/rent-payments
/api/admin/revenue
/api/admin/revenue/export
/api/admin/room-images
```

## Model database chinh

- `User`: tai khoan admin, password hash bang bcryptjs.
- `BoardingHouse`: nha tro.
- `Room`: phong tro.
- `RoomImage`: anh phong.
- `Amenity` va `RoomAmenity`: tien ich phong.
- `BookingRequest`: yeu cau xem phong/dat phong.
- `Tenant`: khach thue.
- `RentalContract`: hop dong thue phong.
- `RentPayment`: khoan thu tien tro theo thang.

## Kiem thu nhanh

- Login admin: vao `/admin/login`, dang nhap bang `admin@nha-tro.local` / `123456`, kiem tra redirect ve `/admin`.
- Public an phong da thue: vao `/rooms`, chon bo loc trang thai, khong co option `RENTED`; goi `/api/rooms?status=RENTED` se bi tu choi.
- Chi tiet phong da thue: truy cap `/rooms/[roomId]` cua phong `RENTED` se bao `Phong nay hien khong kha dung`.
- Thu tien tro: vao `/admin/rent-payments`, tao/cap nhat `paidAmount`, trang thai se doi theo so tien da thu.
- Xuat Excel: vao `/admin/revenue` va bam nut xuat Excel, hoac goi `/api/admin/revenue/export?month=6&year=2026` sau khi dang nhap.
