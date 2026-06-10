# Ghi chú luồng hoạt động website quản lý nhà trọ

Tài liệu này mô tả luồng chạy thật trong source code hiện tại. Project hiện tại là website quản lý **nhà trọ/phòng trọ**, không phải hệ thống đặt sân. Vì vậy các yêu cầu có tên như sân, slot, voucher, QR check-in, review, report, owner sẽ được ghi chú rõ ở phần cuối nếu source chưa có chức năng tương ứng.

## Vai trò trong source hiện tại

### Khách/User

Khách truy cập website công khai để xem nhà trọ, xem phòng trọ, xem ảnh phòng, xem tiện ích, tiền cọc và gửi yêu cầu xem phòng. Source hiện tại chưa có đăng nhập/đăng ký dành cho user thường.

### Owner

Source hiện tại chưa có vai trò Owner. Trong Prisma enum `UserRole` chỉ có `ADMIN`, không có `OWNER` hoặc `USER`. Các thao tác quản lý hiện nằm trong khu vực admin.

### Admin

Admin đăng nhập vào `/admin/login`, sau đó quản lý dashboard, nhà trọ, phòng trọ, ảnh phòng, tiện ích, yêu cầu xem phòng, khách thuê, hợp đồng, thanh toán tiền trọ và thống kê doanh thu.

## 1. Khách xem trang chủ

### Luồng tổng quát

Khách vào trang chủ -> frontend gọi API lấy danh sách nhà trọ và phòng còn trống -> backend truy vấn database -> trả dữ liệu -> frontend hiển thị các nhà trọ/phòng nổi bật.

### Chi tiết luồng chạy

1. User truy cập:
   `/`

2. Frontend xử lý tại:
   `src/app/page.tsx`
   `src/components/home/HomePageContent.tsx`

3. Component/function được gọi:
   `HomePageContent`
   `loadHomeData`

4. API được gọi:
   `GET /api/houses`
   `GET /api/rooms?status=AVAILABLE`

5. Backend route:
   `src/app/api/houses/route.ts`
   `src/app/api/rooms/route.ts`

6. Controller/service/repository:
   Source không tách controller riêng. Next.js route handler đóng vai trò controller.
   `getAllHouses` trong `src/services/house.service.ts`
   `getAllRooms` trong `src/services/room.service.ts`
   Prisma client trong `src/lib/prisma.ts`

7. Database:
   `BoardingHouse`
   `Room`
   `RoomImage`
   `Amenity`
   `RoomAmenity`

8. Validate/nghiệp vụ:
   `GET /api/rooms` kiểm tra query `status` có thuộc enum `RoomStatus` không.
   Trang public không trả phòng có trạng thái `RENTED` vì service được gọi với `includeRented: false`.

9. Backend trả về:
   Danh sách nhà trọ và phòng còn trống, gồm ảnh, giá, tiền cọc, tiện ích và thông tin nhà trọ.

10. UI cập nhật:
   `HomePageContent` set state `houses`, `rooms`, `loading`, `error`, sau đó render danh sách bằng `HouseCard` và `RoomCard`.

## 2. Khách xem danh sách nhà trọ

### Luồng tổng quát

Khách mở trang danh sách nhà trọ -> frontend gọi API nhà trọ -> backend đọc bảng nhà trọ -> trả dữ liệu -> UI hiển thị danh sách.

### Chi tiết luồng chạy

1. User truy cập:
   `/houses`

2. Frontend xử lý tại:
   `src/app/houses/page.tsx`
   `src/components/houses/HousesPageContent.tsx`

3. Component/function được gọi:
   `HousesPageContent`
   `loadHouses`

4. API được gọi:
   `GET /api/houses`

5. Backend route:
   `src/app/api/houses/route.ts`

6. Controller/service/repository:
   Route handler gọi `getAllHouses`
   `src/services/house.service.ts`
   Prisma client

7. Database:
   `BoardingHouse`
   `Room`

8. Backend trả về:
   Danh sách nhà trọ, kèm số lượng/phòng liên quan theo include/select trong service.

9. UI cập nhật:
   Component cập nhật state danh sách nhà trọ và render các card nhà trọ.

## 3. Khách xem chi tiết nhà trọ

### Luồng tổng quát

Khách bấm vào một nhà trọ -> frontend lấy `houseId` từ URL -> gọi API chi tiết nhà trọ -> backend truy vấn nhà trọ và danh sách phòng thuộc nhà trọ -> trả dữ liệu -> UI hiển thị thông tin nhà trọ và phòng.

### Chi tiết luồng chạy

1. User truy cập:
   `/houses/[houseId]`

2. Frontend xử lý tại:
   `src/app/houses/[houseId]/page.tsx`
   `src/components/houses/HouseDetailPageContent.tsx`

3. Component/function được gọi:
   `HouseDetailPageContent`
   `loadHouse`

4. API được gọi:
   `GET /api/houses/${houseId}`

5. Backend route:
   `src/app/api/houses/[houseId]/route.ts`

6. Controller/service/repository:
   Route handler gọi `getHouseById`
   `src/services/house.service.ts`
   Prisma client

7. Database:
   `BoardingHouse`
   `Room`
   `RoomImage`
   `Amenity`
   `RoomAmenity`

8. Validate/nghiệp vụ:
   Backend kiểm tra nhà trọ có tồn tại không. Nếu không có, trả lỗi `404`.

9. Backend trả về:
   Thông tin nhà trọ và các phòng thuộc nhà trọ.

10. UI cập nhật:
   Frontend set state `house`, hiển thị thông tin nhà trọ và render các phòng bằng `RoomCard`.

## 4. Khách xem danh sách phòng trọ và lọc phòng

### Luồng tổng quát

Khách vào trang phòng trọ -> frontend tải danh sách khu vực và phòng -> khi đổi bộ lọc, frontend gọi lại API với query mới -> backend lọc dữ liệu -> UI cập nhật danh sách phòng.

### Chi tiết luồng chạy

1. User truy cập:
   `/rooms`

2. Frontend xử lý tại:
   `src/app/rooms/page.tsx`
   `src/components/rooms/RoomsPageContent.tsx`
   `src/components/rooms/RoomFilter.tsx`

3. Component/function được gọi:
   `RoomsPageContent`
   `loadRooms`
   `loadAreas`
   `RoomFilter`

4. API được gọi:
   `GET /api/rooms`
   `GET /api/rooms?status=AVAILABLE`
   `GET /api/areas`

5. Backend route:
   `src/app/api/rooms/route.ts`
   `src/app/api/areas/route.ts`

6. Controller/service/repository:
   `getAllRooms` trong `src/services/room.service.ts`
   `getAllAreas` trong `src/services/house.service.ts`
   Prisma client

7. Database:
   `Room`
   `BoardingHouse`
   `RoomImage`
   `Amenity`
   `RoomAmenity`

8. Validate/nghiệp vụ:
   `status` phải là giá trị hợp lệ của enum `RoomStatus`.
   Trang public không hiển thị phòng `RENTED`.

9. Backend trả về:
   Danh sách phòng theo điều kiện lọc, kèm ảnh, nhà trọ và tiện ích.

10. UI cập nhật:
   `RoomsPageContent` cập nhật state `rooms`, `filters`, `areas`, `loading`, `error`; danh sách phòng được render lại sau mỗi lần lọc.

## 5. Khách xem chi tiết phòng trọ, ảnh, tiện ích và tiền cọc

### Luồng tổng quát

Khách mở chi tiết phòng -> frontend gọi API chi tiết phòng -> backend đọc phòng, ảnh, tiện ích và nhà trọ -> trả dữ liệu -> UI hiển thị ảnh chính, ảnh phụ, giá, tiền cọc, trạng thái và tiện ích.

### Chi tiết luồng chạy

1. User truy cập:
   `/rooms/[roomId]`

2. Frontend xử lý tại:
   `src/app/rooms/[roomId]/page.tsx`
   `src/components/rooms/RoomDetailPageContent.tsx`
   `src/components/rooms/RoomGallery.tsx`

3. Component/function được gọi:
   `RoomDetailPageContent`
   `loadRoom`
   `RoomGallery`

4. API được gọi:
   `GET /api/rooms/${roomId}`

5. Backend route:
   `src/app/api/rooms/[roomId]/route.ts`

6. Controller/service/repository:
   Route handler gọi `getPublicRoomById`
   `src/services/room.service.ts`
   Prisma client

7. Database:
   `Room`
   `RoomImage`
   `BoardingHouse`
   `Amenity`
   `RoomAmenity`

8. Validate/nghiệp vụ:
   Backend kiểm tra phòng có tồn tại không.
   Public API không cho xem phòng đã `RENTED`.

9. Backend trả về:
   Thông tin phòng, ảnh phòng, ảnh chính, giá thuê, tiền cọc, diện tích, sức chứa, trạng thái, nhà trọ và tiện ích.

10. UI cập nhật:
   `RoomDetailPageContent` set state `room`.
   `RoomGallery` hiển thị ảnh chính và nhiều ảnh nhỏ bên cạnh/bên dưới. Khi khách chọn ảnh nhỏ, state `activeImage` đổi và ảnh chính cập nhật.

## 6. Khách mở form gửi yêu cầu xem phòng

### Luồng tổng quát

Khách đang ở trang chi tiết phòng -> bấm nút đặt lịch/xem phòng -> frontend bật modal ở giữa màn hình -> form được render để nhập thông tin liên hệ.

### Chi tiết luồng chạy

1. User thao tác tại:
   `/rooms/[roomId]`

2. Frontend xử lý tại:
   `src/components/rooms/RoomDetailPageContent.tsx`
   `src/components/booking/BookingRequestForm.tsx`

3. Component/function được gọi:
   `openBookingForm`
   `setShowBookingForm(true)`
   `BookingRequestForm`

4. API được gọi ở bước mở form:
   Chưa gửi yêu cầu ngay. Form có thể gọi `GET /api/rooms?status=AVAILABLE` để lấy danh sách phòng còn trống.

5. Backend route:
   `src/app/api/rooms/route.ts`

6. Database:
   `Room`
   `BoardingHouse`
   `RoomImage`

7. Validate/nghiệp vụ:
   Nếu phòng không còn `AVAILABLE`, UI hiển thị cảnh báo và không cho đặt lịch theo phòng đó.

8. UI cập nhật:
   Modal form hiển thị ở giữa màn hình. Đây là state UI local, chưa ghi database.

## 7. Khách gửi yêu cầu xem phòng

### Luồng tổng quát

Khách nhập thông tin vào form -> frontend validate dữ liệu cơ bản -> gọi API tạo yêu cầu -> backend kiểm tra phòng tồn tại và còn trống -> ghi `BookingRequest` -> trả kết quả -> UI báo gửi thành công.

### Chi tiết luồng chạy

1. User thao tác tại:
   `/rooms/[roomId]`
   hoặc `/booking-request?roomId=...`

2. Frontend xử lý tại:
   `src/app/booking-request/page.tsx`
   `src/components/booking/BookingRequestPageContent.tsx`
   `src/components/booking/BookingRequestForm.tsx`

3. Component/function được gọi:
   `BookingRequestPageContent`
   `BookingRequestForm`
   `handleSubmit`

4. API được gọi:
   `POST /api/booking-requests`

5. Backend route:
   `src/app/api/booking-requests/route.ts`

6. Controller/service/repository:
   Route handler validate request body.
   Route handler gọi `getPublicRoomById` trong `src/services/room.service.ts`.
   Route handler gọi `createBookingRequest` trong `src/services/booking-request.service.ts`.
   Prisma client ghi database.

7. Database:
   Đọc `Room`
   Ghi `BookingRequest`

8. Validate/nghiệp vụ:
   Frontend kiểm tra phòng, họ tên, số điện thoại, ngày mong muốn.
   Backend kiểm tra `roomId` tồn tại.
   Backend kiểm tra phòng tồn tại.
   Backend kiểm tra phòng còn trạng thái `AVAILABLE`.
   Backend kiểm tra `customerName`, `phone`, `desiredDate` hợp lệ.

9. Backend trả về:
   Object `BookingRequest` vừa tạo, trạng thái ban đầu theo service.

10. UI cập nhật:
   Form hiển thị thông báo thành công hoặc lỗi. Nếu thành công, form reset dữ liệu nhập.

## 8. Admin đăng nhập

### Luồng tổng quát

Admin vào trang đăng nhập -> nhập email/password -> frontend gọi API login -> backend kiểm tra tài khoản admin và mật khẩu -> tạo cookie `admin_session` -> frontend chuyển vào dashboard admin.

### Chi tiết luồng chạy

1. Admin truy cập:
   `/admin/login`

2. Frontend xử lý tại:
   `src/app/admin/login/page.tsx`
   `src/components/admin/AdminLoginPageContent.tsx`

3. Component/function được gọi:
   `AdminLoginPageContent`
   `submit`

4. API được gọi:
   `POST /api/auth/login`

5. Backend route:
   `src/app/api/auth/login/route.ts`

6. Controller/service/repository:
   Route handler gọi `verifyAdminLogin`
   `src/services/auth.service.ts`
   `createAdminSessionToken` trong `src/lib/admin-auth.ts`
   Prisma client

7. Database:
   `User`

8. Validate/nghiệp vụ:
   Email/password không được rỗng.
   User phải tồn tại.
   User phải có role `ADMIN`.
   Password phải đúng theo bcrypt.

9. Backend trả về:
   Thông tin admin an toàn, không trả password.
   Response set cookie `admin_session`.

10. UI cập nhật:
   Nếu thành công, router chuyển đến `next` hoặc `/admin`, sau đó refresh.
   Nếu lỗi, UI hiển thị thông báo lỗi.

## 9. Admin đăng xuất

### Luồng tổng quát

Admin bấm đăng xuất -> frontend gọi API logout -> backend xóa cookie phiên -> frontend quay về trang login.

### Chi tiết luồng chạy

1. Admin thao tác tại:
   Các trang trong `/admin`

2. Frontend xử lý tại:
   `src/components/admin/AdminHeader.tsx`

3. API được gọi:
   `POST /api/auth/logout`

4. Backend route:
   `src/app/api/auth/logout/route.ts`

5. Database:
   Không ghi database. Backend chỉ xóa cookie `admin_session`.

6. UI cập nhật:
   Admin được chuyển về `/admin/login`.

## 10. Admin xem dashboard

### Luồng tổng quát

Admin vào dashboard -> middleware kiểm tra cookie -> frontend gọi API dashboard -> backend kiểm tra quyền admin -> truy vấn nhiều bảng -> tính thống kê -> frontend render card chỉ số, doanh thu, tiền cọc và bảng chi tiết.

### Chi tiết luồng chạy

1. Admin truy cập:
   `/admin`

2. Frontend xử lý tại:
   `src/app/admin/page.tsx`
   `src/components/admin/AdminDashboardContent.tsx`

3. Component/function được gọi:
   `AdminDashboardContent`
   `load`

4. API được gọi:
   `GET /api/admin/dashboard`

5. Backend route:
   `src/app/api/admin/dashboard/route.ts`

6. Middleware/xác thực:
   `middleware.ts` kiểm tra cookie `admin_session` khi vào `/admin`.
   Route handler gọi `ensureAdmin` trong `src/lib/admin-api.ts`.
   `ensureAdmin` gọi `requireAdminFromRequest` trong `src/lib/admin-auth.ts`.

7. Controller/service/repository:
   Route handler dùng Prisma trực tiếp và helper `formatCurrency` trong `src/lib/revenue.ts`.

8. Database:
   `BoardingHouse`
   `Room`
   `BookingRequest`
   `RentalContract`
   `RentPayment`

9. Validate/nghiệp vụ:
   Kiểm tra token admin.
   Chỉ admin hợp lệ mới được lấy thống kê.
   Tính số phòng trống, phòng đã thuê, yêu cầu chờ xử lý, hợp đồng đang hoạt động, doanh thu, còn nợ và tổng tiền cọc.

10. Backend trả về:
   Object thống kê dashboard và chi tiết theo từng nhà trọ.

11. UI cập nhật:
   Dashboard render các card số liệu, sơ đồ doanh thu, danh sách chi tiết. Khi chọn một chỉ số, state `selectedKey` đổi và panel chi tiết cập nhật.

## 11. Admin quản lý nhà trọ

### Luồng tổng quát

Admin mở màn quản lý nhà trọ -> frontend tải danh sách -> admin thêm/sửa/xóa -> frontend gọi API CRUD -> backend kiểm tra quyền và validate -> ghi hoặc đọc `BoardingHouse` -> UI tải lại bảng.

### Chi tiết luồng chạy

1. Admin truy cập:
   `/admin/houses`

2. Frontend xử lý tại:
   `src/app/admin/houses/page.tsx`
   `src/components/admin/AdminCrudContent.tsx`

3. Component/function được gọi:
   `AdminCrudContent`
   `loadRows`
   `submit`
   `remove`

4. API được gọi:
   `GET /api/admin/houses`
   `POST /api/admin/houses`
   `PUT /api/admin/houses/[houseId]`
   `DELETE /api/admin/houses/[houseId]`

5. Backend route:
   `src/app/api/admin/houses/route.ts`
   `src/app/api/admin/houses/[houseId]/route.ts`

6. Middleware/xác thực:
   `middleware.ts`
   `ensureAdmin`

7. Controller/service/repository:
   `getAllHousesForAdmin`
   `getHouseByIdForAdmin`
   `createHouse`
   `updateHouse`
   `deleteHouse`
   Các hàm nằm trong `src/services/house.service.ts`

8. Database:
   `BoardingHouse`
   `Room`

9. Validate/nghiệp vụ:
   Kiểm tra quyền admin.
   Khi thêm/sửa kiểm tra `name`, `slug`, `address` không được rỗng.
   Service/Prisma kiểm soát ràng buộc unique của `slug`.

10. Backend trả về:
   Danh sách nhà trọ hoặc object nhà trọ sau khi tạo/sửa/xóa.

11. UI cập nhật:
   `AdminCrudContent` đóng modal, reset form và gọi lại `loadRows` để cập nhật bảng.

## 12. Admin quản lý phòng trọ, chọn nhà trọ, tiện ích và ảnh

### Luồng tổng quát

Admin mở màn phòng trọ -> frontend tải phòng, nhà trọ và tiện ích -> admin thêm/sửa phòng bằng cách chọn nhà trọ từ danh sách, chọn tiện ích và upload nhiều ảnh -> backend validate, tạo slug không trùng, ghi phòng và quan hệ tiện ích -> frontend upload ảnh -> UI cập nhật bảng.

### Chi tiết luồng chạy

1. Admin truy cập:
   `/admin/rooms`

2. Frontend xử lý tại:
   `src/app/admin/rooms/page.tsx`
   `src/components/admin/AdminCrudContent.tsx`

3. Component/function được gọi:
   `AdminCrudContent`
   `loadRows`
   `loadRoomDependencies`
   `submit`
   `uploadRoomImages`

4. API được gọi:
   `GET /api/admin/rooms`
   `POST /api/admin/rooms`
   `PUT /api/admin/rooms/[roomId]`
   `DELETE /api/admin/rooms/[roomId]`
   `GET /api/admin/houses`
   `GET /api/admin/amenities`
   `POST /api/admin/room-images`

5. Backend route:
   `src/app/api/admin/rooms/route.ts`
   `src/app/api/admin/rooms/[roomId]/route.ts`
   `src/app/api/admin/room-images/route.ts`

6. Middleware/xác thực:
   `middleware.ts`
   `ensureAdmin`

7. Controller/service/repository:
   `getAllRooms`
   `getRoomById`
   `createRoom`
   `updateRoom`
   `deleteRoom`
   `getUniqueRoomSlug`
   Các hàm phòng nằm trong `src/services/room.service.ts`
   API ảnh dùng Prisma trực tiếp trong route handler.

8. Database:
   `Room`
   `BoardingHouse`
   `RoomImage`
   `Amenity`
   `RoomAmenity`

9. Validate/nghiệp vụ:
   Kiểm tra quyền admin.
   Kiểm tra nhà trọ tồn tại qua `getHouseById`.
   Kiểm tra tên phòng, giá, diện tích, sức chứa.
   Kiểm tra `status` hợp lệ theo enum `RoomStatus`.
   Khi tạo phòng, backend tạo slug không trùng bằng `getUniqueRoomSlug`, tránh lỗi unique `Room_slug_key`.
   Khi sửa phòng, backend kiểm tra slug không trùng với phòng khác.
   Ảnh upload chỉ nhận JPG, PNG, WEBP, GIF và tối đa 5MB.
   Nếu ảnh được đặt `isMain`, backend bỏ cờ ảnh chính cũ của cùng phòng.

10. Backend trả về:
   Phòng vừa tạo/sửa, danh sách phòng, hoặc ảnh phòng vừa upload.

11. UI cập nhật:
   Form phòng có select chọn nhà trọ, không nhập id thủ công.
   Form có chọn nhiều tiện ích.
   Khi chọn file ảnh, UI hiển thị preview bên cạnh.
   Sau khi lưu, modal đóng và bảng phòng được tải lại.

## 13. Admin quản lý ảnh phòng

### Luồng tổng quát

Admin vào trang ảnh của một phòng -> frontend tải chi tiết phòng và ảnh -> admin thêm ảnh bằng file hoặc URL, đặt ảnh chính, sửa/xóa ảnh -> backend cập nhật `RoomImage` -> UI cập nhật gallery quản trị.

### Chi tiết luồng chạy

1. Admin truy cập:
   `/admin/rooms/[roomId]/images`

2. Frontend xử lý tại:
   `src/app/admin/rooms/[roomId]/images/page.tsx`
   `src/components/admin/RoomImageManager.tsx`

3. Component/function được gọi:
   `RoomImageManager`
   `loadRoom`
   `submit`
   `setMainImage`
   `deleteImage`

4. API được gọi:
   `GET /api/admin/rooms/[roomId]`
   `POST /api/admin/room-images`
   `PUT /api/admin/room-images/[imageId]`
   `DELETE /api/admin/room-images/[imageId]`

5. Backend route:
   `src/app/api/admin/rooms/[roomId]/route.ts`
   `src/app/api/admin/room-images/route.ts`
   `src/app/api/admin/room-images/[imageId]/route.ts`

6. Database:
   `Room`
   `RoomImage`

7. Validate/nghiệp vụ:
   Kiểm tra quyền admin.
   Kiểm tra room tồn tại.
   Validate định dạng file và dung lượng khi upload.
   Khi đặt ảnh chính, backend clear `isMain` của ảnh khác cùng phòng.

8. Backend trả về:
   Chi tiết phòng hoặc object ảnh phòng.

9. UI cập nhật:
   Danh sách ảnh được tải lại, ảnh chính được đánh dấu và gallery trong trang public sẽ dùng dữ liệu mới.

## 14. Admin quản lý tiện ích

### Luồng tổng quát

Admin mở màn tiện ích -> frontend tải danh sách -> admin thêm/sửa/xóa -> backend validate tên tiện ích -> ghi bảng `Amenity` -> UI cập nhật bảng.

### Chi tiết luồng chạy

1. Admin truy cập:
   `/admin/amenities`

2. Frontend xử lý tại:
   `src/app/admin/amenities/page.tsx`
   `src/components/admin/AdminCrudContent.tsx`

3. Component/function được gọi:
   `AdminCrudContent`
   `loadRows`
   `submit`
   `remove`

4. API được gọi:
   `GET /api/admin/amenities`
   `POST /api/admin/amenities`
   `PUT /api/admin/amenities/[amenityId]`
   `DELETE /api/admin/amenities/[amenityId]`

5. Backend route:
   `src/app/api/admin/amenities/route.ts`
   `src/app/api/admin/amenities/[amenityId]/route.ts`

6. Controller/service/repository:
   `getAllAmenities`
   `createAmenity`
   `updateAmenity`
   `deleteAmenity`
   Các hàm nằm trong `src/services/amenity.service.ts`

7. Database:
   `Amenity`
   `RoomAmenity`

8. Validate/nghiệp vụ:
   Kiểm tra quyền admin.
   Tên tiện ích không được rỗng.

9. UI cập nhật:
   Sau khi thêm/sửa/xóa, bảng tiện ích được tải lại. Tiện ích này được dùng trong form phòng và chi tiết phòng public.

## 15. Admin xem, lọc và chốt yêu cầu xem phòng

### Luồng tổng quát

Admin mở trang yêu cầu -> frontend gọi API lấy danh sách theo trạng thái/từ khóa -> admin đổi trạng thái hoặc chốt thuê -> backend cập nhật `BookingRequest`, có thể đổi phòng sang `RENTED` -> UI cập nhật danh sách.

### Chi tiết luồng chạy

1. Admin truy cập:
   `/admin/booking-requests`

2. Frontend xử lý tại:
   `src/app/admin/booking-requests/page.tsx`
   `src/components/admin/AdminBookingRequestsContent.tsx`

3. Component/function được gọi:
   `AdminBookingRequestsContent`
   `load`
   `update`

4. API được gọi:
   `GET /api/admin/booking-requests?status=...&q=...`
   `PUT /api/admin/booking-requests`
   `GET /api/admin/booking-requests/[requestId]`
   `DELETE /api/admin/booking-requests/[requestId]`

5. Backend route:
   `src/app/api/admin/booking-requests/route.ts`
   `src/app/api/admin/booking-requests/[requestId]/route.ts`

6. Controller/service/repository:
   Route handler dùng Prisma trực tiếp.

7. Database:
   `BookingRequest`
   `Room`
   `BoardingHouse`

8. Validate/nghiệp vụ:
   Kiểm tra quyền admin.
   Validate `status` theo enum `BookingRequestStatus`.
   Khi `status` là `DEAL_CLOSED` và `markRoomRented` bật, backend cập nhật `Room.status = RENTED`.

9. Backend trả về:
   Danh sách yêu cầu hoặc yêu cầu sau khi cập nhật.

10. UI cập nhật:
   Bảng/lưới yêu cầu được tải lại. Trạng thái hiển thị đổi theo dữ liệu mới.

## 16. Admin quản lý khách thuê

### Luồng tổng quát

Admin mở trang khách thuê -> frontend tải danh sách -> admin thêm/sửa/xóa khách thuê -> backend validate thông tin liên hệ -> ghi bảng `Tenant` -> UI cập nhật bảng.

### Chi tiết luồng chạy

1. Admin truy cập:
   `/admin/tenants`

2. Frontend xử lý tại:
   `src/app/admin/tenants/page.tsx`
   `src/components/admin/AdminTenantsContent.tsx`

3. Component/function được gọi:
   `AdminTenantsContent`
   `loadRows`
   `submit`
   `remove`

4. API được gọi:
   `GET /api/admin/tenants`
   `POST /api/admin/tenants`
   `PUT /api/admin/tenants/[tenantId]`
   `DELETE /api/admin/tenants/[tenantId]`

5. Backend route:
   `src/app/api/admin/tenants/route.ts`
   `src/app/api/admin/tenants/[tenantId]/route.ts`

6. Database:
   `Tenant`
   `RentalContract`
   `RentPayment`
   `Room`
   `BoardingHouse`

7. Validate/nghiệp vụ:
   Kiểm tra quyền admin.
   Khi thêm khách thuê, `fullName` và `phone` không được rỗng.

8. Backend trả về:
   Danh sách khách thuê hoặc khách thuê vừa tạo/sửa/xóa.

9. UI cập nhật:
   Bảng khách thuê được tải lại. UI có thể hiển thị hợp đồng chính và thanh toán hiện tại dựa trên dữ liệu include từ backend.

## 17. Admin quản lý hợp đồng thuê

### Luồng tổng quát

Admin mở trang hợp đồng -> frontend tải hợp đồng -> admin tạo/sửa/xóa hợp đồng -> backend validate phòng, khách thuê, ngày bắt đầu và tiền thuê -> ghi `RentalContract` -> nếu hợp đồng active thì cập nhật phòng đã thuê -> UI cập nhật danh sách.

### Chi tiết luồng chạy

1. Admin truy cập:
   `/admin/contracts`

2. Frontend xử lý tại:
   `src/app/admin/contracts/page.tsx`
   `src/components/admin/AdminCrudContent.tsx`

3. Component/function được gọi:
   `AdminCrudContent`
   `loadRows`
   `submit`
   `remove`

4. API được gọi:
   `GET /api/admin/contracts`
   `POST /api/admin/contracts`
   `PUT /api/admin/contracts/[contractId]`
   `DELETE /api/admin/contracts/[contractId]`

5. Backend route:
   `src/app/api/admin/contracts/route.ts`
   `src/app/api/admin/contracts/[contractId]/route.ts`

6. Database:
   `RentalContract`
   `Room`
   `Tenant`

7. Validate/nghiệp vụ:
   Kiểm tra quyền admin.
   Kiểm tra `roomId`, `tenantId`, `startDate`, `monthlyRent`.
   Khi tạo hợp đồng `ACTIVE`, backend transaction tạo hợp đồng và cập nhật `Room.status = RENTED`.
   Khi sửa hợp đồng sang `ENDED` và có `makeRoomAvailable`, backend có thể cập nhật phòng về `AVAILABLE`.

8. Backend trả về:
   Hợp đồng vừa tạo/sửa hoặc kết quả xóa.

9. UI cập nhật:
   Bảng hợp đồng được tải lại sau thao tác.

## 18. Admin quản lý thu tiền trọ

### Luồng tổng quát

Admin mở trang thu tiền -> frontend tải danh sách thanh toán theo tháng/năm/trạng thái -> admin tạo hoặc cập nhật tiền đã thu -> backend tính trạng thái thanh toán -> ghi `RentPayment` -> UI cập nhật bảng công nợ.

### Chi tiết luồng chạy

1. Admin truy cập:
   `/admin/rent-payments`

2. Frontend xử lý tại:
   `src/app/admin/rent-payments/page.tsx`
   `src/components/admin/AdminCrudContent.tsx`

3. Component/function được gọi:
   `AdminCrudContent`
   `loadRows`
   `submit`
   `remove`

4. API được gọi:
   `GET /api/admin/rent-payments?month=...&year=...&status=...`
   `POST /api/admin/rent-payments`
   `PUT /api/admin/rent-payments/[paymentId]`
   `DELETE /api/admin/rent-payments/[paymentId]`

5. Backend route:
   `src/app/api/admin/rent-payments/route.ts`
   `src/app/api/admin/rent-payments/[paymentId]/route.ts`

6. Controller/service/repository:
   Route handler dùng Prisma trực tiếp.
   Helper `getPaymentStatus` trong `src/lib/revenue.ts`.

7. Database:
   `RentPayment`
   `RentalContract`
   `Tenant`
   `Room`
   `BoardingHouse`

8. Validate/nghiệp vụ:
   Kiểm tra quyền admin.
   Kiểm tra hợp đồng, tháng, năm và số tiền phải thu.
   Backend tính trạng thái `UNPAID`, `PARTIAL`, `PAID`, `OVERDUE` dựa trên số tiền đã trả và hạn thanh toán.
   Nếu có tiền đã trả, backend có thể set `paidDate`.

9. Backend trả về:
   Thanh toán vừa tạo/sửa hoặc danh sách thanh toán.

10. UI cập nhật:
   Bảng thu tiền và trạng thái công nợ được tải lại.

## 19. Admin xem thống kê doanh thu và xuất Excel

### Luồng tổng quát

Admin mở trang doanh thu -> frontend gọi API báo cáo theo tháng/năm -> backend tổng hợp thanh toán, công nợ và doanh thu theo nhà trọ -> frontend hiển thị biểu đồ/bảng -> admin có thể xuất file Excel.

### Chi tiết luồng chạy

1. Admin truy cập:
   `/admin/revenue`

2. Frontend xử lý tại:
   `src/app/admin/revenue/page.tsx`
   `src/components/admin/AdminRevenueContent.tsx`

3. Component/function được gọi:
   `AdminRevenueContent`
   `load`

4. API được gọi:
   `GET /api/admin/revenue?month=...&year=...`
   `GET /api/admin/revenue/export?month=...&year=...`

5. Backend route:
   `src/app/api/admin/revenue/route.ts`
   `src/app/api/admin/revenue/export/route.ts`

6. Controller/service/repository:
   Route handler gọi `getRevenueReport`
   Helper nằm trong `src/lib/revenue.ts`
   API export dùng `ExcelJS` để tạo workbook.

7. Database:
   `RentPayment`
   `RentalContract`
   `Tenant`
   `Room`
   `BoardingHouse`

8. Validate/nghiệp vụ:
   Kiểm tra quyền admin.
   Validate query `status` nếu có.
   Tính tổng phải thu, đã thu, còn nợ, quá hạn và doanh thu theo từng nhà trọ/phòng.

9. Backend trả về:
   Báo cáo doanh thu dạng JSON hoặc file Excel.

10. UI cập nhật:
   Trang doanh thu render card tổng hợp, bảng chi tiết và link/nút xuất Excel.

## Các thao tác được yêu cầu nhưng chưa có trong source hiện tại

### User đăng nhập

Chưa có trong source hiện tại. Source chỉ có đăng nhập admin qua:
`src/app/admin/login/page.tsx`
`src/components/admin/AdminLoginPageContent.tsx`
`src/app/api/auth/login/route.ts`

Prisma có model `User`, nhưng enum `UserRole` hiện chỉ có `ADMIN`; chưa có luồng đăng nhập cho khách/user thường.

### User đăng ký

Chưa có route/page đăng ký user thường. Không thấy API kiểu `POST /api/auth/register`.

### User xem danh sách sân

Chưa có model/API/page cho sân. Luồng tương ứng trong project hiện tại là xem danh sách phòng trọ tại `/rooms` và nhà trọ tại `/houses`.

### User xem chi tiết sân

Chưa có chi tiết sân. Luồng tương ứng trong project hiện tại là chi tiết phòng trọ tại `/rooms/[roomId]`.

### User xem giờ hoạt động / slot còn trống

Chưa có model giờ hoạt động hoặc slot. Project hiện chỉ kiểm tra phòng theo `Room.status`, ví dụ `AVAILABLE` hoặc `RENTED`.

### User đặt sân

Chưa có booking sân. Luồng tương ứng hiện tại là gửi yêu cầu xem phòng qua `POST /api/booking-requests`.

### User áp dụng voucher

Chưa có model, page hoặc API voucher. Không thấy bảng `Voucher` trong `prisma/schema.prisma`.

### User chọn thanh toán tại sân / chuyển khoản

Chưa có luồng thanh toán dành cho user public. Project chỉ có quản lý thu tiền trọ trong admin qua `RentPayment`.

### User xem lịch sử đặt sân

Chưa có tài khoản user thường, nên chưa có lịch sử đặt của user.

### User hủy booking

Chưa có chức năng user tự hủy yêu cầu/booking. Admin có thể cập nhật hoặc xóa yêu cầu xem phòng trong `/admin/booking-requests`.

### User đánh giá sân

Chưa có model/API/page review. Không thấy bảng `Review` trong Prisma schema.

### User báo cáo sân

Chưa có model/API/page report. Không thấy bảng report trong Prisma schema.

### Owner đăng nhập

Chưa có vai trò Owner. `UserRole` hiện chỉ có `ADMIN`.

### Owner xem dashboard

Chưa có dashboard owner. Dashboard hiện tại là admin tại `/admin`.

### Owner thêm sân / sửa sân

Chưa có quản lý sân và chưa có owner. Chức năng tương ứng hiện tại là admin thêm/sửa nhà trọ và phòng trọ.

### Owner xem danh sách booking

Chưa có owner booking. Chức năng tương ứng hiện tại là admin xem yêu cầu xem phòng tại `/admin/booking-requests`.

### Owner duyệt booking / từ chối booking

Chưa có owner. Admin có thể cập nhật trạng thái `BookingRequest` qua `PUT /api/admin/booking-requests`.

### Owner check-in bằng QR

Chưa có chức năng QR check-in. Không thấy route, component hoặc model liên quan QR/check-in.

### Admin quản lý user

Chưa có màn hình quản lý tài khoản user đăng nhập. Admin hiện quản lý `Tenant` tại `/admin/tenants` và tài khoản admin dùng model `User`.

### Admin duyệt sân

Chưa có model sân hoặc trạng thái duyệt sân. Admin hiện quản lý nhà trọ/phòng trọ trực tiếp.

### Admin quản lý báo cáo sân

Chưa có báo cáo sân/report.

### Admin quản lý review

Chưa có review.

## Tổng kết kiến trúc luồng xử lý

Mô hình chạy chung của project hiện tại:

Frontend Page/Component
-> gọi `fetch` tới API route
-> Backend Route Handler trong `src/app/api/.../route.ts`
-> Middleware `middleware.ts` kiểm tra `admin_session` với route admin
-> Route handler gọi `ensureAdmin` nếu là API admin
-> Service trong `src/services/...` hoặc helper trong `src/lib/...`
-> Prisma client truy vấn MySQL theo model trong `prisma/schema.prisma`
-> Backend trả JSON hoặc file Excel
-> Frontend nhận response
-> Component cập nhật state và render lại UI

Trong source hiện tại không có folder controller/repository riêng. Vì vậy:

- `src/app/api/.../route.ts` đóng vai trò route và controller.
- `src/services/...` đóng vai trò service xử lý nghiệp vụ.
- `src/lib/prisma.ts` cùng các lời gọi Prisma đóng vai trò repository/truy vấn database.
- `middleware.ts` và `src/lib/admin-auth.ts` xử lý xác thực admin bằng JWT/HMAC cookie `admin_session`.
