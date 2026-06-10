CREATE DATABASE IF NOT EXISTS `nha_tro_db`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `nha_tro_db`;

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS `BookingRequest`;
DROP TABLE IF EXISTS `RoomAmenity`;
DROP TABLE IF EXISTS `RoomImage`;
DROP TABLE IF EXISTS `Room`;
DROP TABLE IF EXISTS `Amenity`;
DROP TABLE IF EXISTS `BoardingHouse`;
DROP TABLE IF EXISTS `User`;

SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE `User` (
  `id` VARCHAR(191) NOT NULL,
  `fullName` VARCHAR(191) NOT NULL,
  `email` VARCHAR(191) NOT NULL,
  `password` VARCHAR(191) NOT NULL,
  `role` ENUM('ADMIN') NOT NULL DEFAULT 'ADMIN',
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `User_email_key` (`email`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `BoardingHouse` (
  `id` VARCHAR(191) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `slug` VARCHAR(191) NOT NULL,
  `address` VARCHAR(191) NOT NULL,
  `area` VARCHAR(191) NULL,
  `description` TEXT NULL,
  `thumbnail` VARCHAR(191) NULL,
  `isActive` BOOLEAN NOT NULL DEFAULT TRUE,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `BoardingHouse_slug_key` (`slug`),
  KEY `BoardingHouse_isActive_idx` (`isActive`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `Room` (
  `id` VARCHAR(191) NOT NULL,
  `boardingHouseId` VARCHAR(191) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `slug` VARCHAR(191) NOT NULL,
  `price` DECIMAL(12, 2) NOT NULL,
  `area` DOUBLE NOT NULL,
  `capacity` INT NOT NULL,
  `status` ENUM('AVAILABLE', 'RENTED', 'MAINTENANCE') NOT NULL DEFAULT 'AVAILABLE',
  `description` TEXT NULL,
  `isActive` BOOLEAN NOT NULL DEFAULT TRUE,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `Room_slug_key` (`slug`),
  KEY `Room_boardingHouseId_idx` (`boardingHouseId`),
  KEY `Room_status_idx` (`status`),
  KEY `Room_area_idx` (`area`),
  KEY `Room_price_idx` (`price`),
  KEY `Room_isActive_idx` (`isActive`),
  CONSTRAINT `Room_boardingHouseId_fkey`
    FOREIGN KEY (`boardingHouseId`) REFERENCES `BoardingHouse` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `RoomImage` (
  `id` VARCHAR(191) NOT NULL,
  `roomId` VARCHAR(191) NOT NULL,
  `imageUrl` VARCHAR(191) NOT NULL,
  `altText` VARCHAR(191) NULL,
  `isMain` BOOLEAN NOT NULL DEFAULT FALSE,
  `sortOrder` INT NOT NULL DEFAULT 0,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `RoomImage_roomId_idx` (`roomId`),
  KEY `RoomImage_isMain_idx` (`isMain`),
  CONSTRAINT `RoomImage_roomId_fkey`
    FOREIGN KEY (`roomId`) REFERENCES `Room` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `Amenity` (
  `id` VARCHAR(191) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `icon` VARCHAR(191) NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `Amenity_name_key` (`name`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `RoomAmenity` (
  `roomId` VARCHAR(191) NOT NULL,
  `amenityId` VARCHAR(191) NOT NULL,
  PRIMARY KEY (`roomId`, `amenityId`),
  KEY `RoomAmenity_amenityId_idx` (`amenityId`),
  CONSTRAINT `RoomAmenity_roomId_fkey`
    FOREIGN KEY (`roomId`) REFERENCES `Room` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `RoomAmenity_amenityId_fkey`
    FOREIGN KEY (`amenityId`) REFERENCES `Amenity` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `BookingRequest` (
  `id` VARCHAR(191) NOT NULL,
  `roomId` VARCHAR(191) NOT NULL,
  `customerName` VARCHAR(191) NOT NULL,
  `phone` VARCHAR(191) NOT NULL,
  `email` VARCHAR(191) NULL,
  `desiredDate` DATETIME(3) NOT NULL,
  `note` TEXT NULL,
  `status` ENUM('NEW', 'CONTACTED', 'VIEWING_SCHEDULED', 'DEAL_CLOSED', 'CANCELLED') NOT NULL DEFAULT 'NEW',
  `internalNote` TEXT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `BookingRequest_roomId_idx` (`roomId`),
  KEY `BookingRequest_status_idx` (`status`),
  KEY `BookingRequest_desiredDate_idx` (`desiredDate`),
  CONSTRAINT `BookingRequest_roomId_fkey`
    FOREIGN KEY (`roomId`) REFERENCES `Room` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

INSERT INTO `User` (`id`, `fullName`, `email`, `password`, `role`) VALUES
('user_admin_001', 'Admin Nhà Trọ', 'admin@nha-tro.local', '123456', 'ADMIN');

INSERT INTO `Amenity` (`id`, `name`, `icon`) VALUES
('amenity_wifi', 'Wifi', 'wifi'),
('amenity_aircon', 'Máy lạnh', 'snowflake'),
('amenity_private_wc', 'Toilet riêng', 'bath'),
('amenity_balcony', 'Ban công', 'door-open'),
('amenity_mezzanine', 'Gác lửng', 'layers'),
('amenity_parking', 'Giữ xe', 'parking-circle'),
('amenity_camera', 'Camera an ninh', 'camera'),
('amenity_wardrobe', 'Tủ quần áo', 'archive'),
('amenity_heater', 'Máy nước nóng', 'flame');

INSERT INTO `BoardingHouse` (`id`, `name`, `slug`, `address`, `area`, `description`, `thumbnail`, `isActive`) VALUES
('house_minh_an', 'Nhà trọ Minh An', 'nha-tro-minh-an', '12 Nguyễn Văn Bảo, Gò Vấp, TP.HCM', 'Gò Vấp', 'Nhà trọ gần trường, khu vực an ninh, thuận tiện di chuyển.', '/images/placeholder-house.svg', TRUE),
('house_hoa_binh', 'Nhà trọ Hòa Bình', 'nha-tro-hoa-binh', '45 Lê Văn Việt, TP. Thủ Đức, TP.HCM', 'Thủ Đức', 'Phòng trọ yên tĩnh, gần chợ và tuyến xe buýt.', '/images/placeholder-house.svg', TRUE),
('house_tan_phu', 'Nhà trọ Tân Phú', 'nha-tro-tan-phu', '88 Tân Kỳ Tân Quý, Tân Phú, TP.HCM', 'Tân Phú', 'Khu nhà trọ sạch sẽ, phù hợp sinh viên và người đi làm.', '/images/placeholder-house.svg', TRUE);

INSERT INTO `Room` (`id`, `boardingHouseId`, `name`, `slug`, `price`, `area`, `capacity`, `status`, `description`, `isActive`) VALUES
('room_minh_an_01', 'house_minh_an', 'Phòng 01 - Gò Vấp', 'nha-tro-minh-an-phong-01', 2500000.00, 18.0, 2, 'AVAILABLE', 'Phòng có cửa sổ thoáng, giờ giấc tự do, phù hợp ở lâu dài.', TRUE),
('room_minh_an_02', 'house_minh_an', 'Phòng 02 - Gò Vấp', 'nha-tro-minh-an-phong-02', 2800000.00, 20.0, 2, 'AVAILABLE', 'Phòng sạch sẽ, có khu bếp nhỏ và toilet riêng.', TRUE),
('room_minh_an_03', 'house_minh_an', 'Phòng 03 - Gò Vấp', 'nha-tro-minh-an-phong-03', 3200000.00, 24.0, 3, 'RENTED', 'Phòng rộng, phù hợp nhóm nhỏ.', TRUE),
('room_minh_an_04', 'house_minh_an', 'Phòng 04 - Gò Vấp', 'nha-tro-minh-an-phong-04', 3500000.00, 26.0, 3, 'AVAILABLE', 'Phòng có ban công, ánh sáng tự nhiên.', TRUE),
('room_hoa_binh_01', 'house_hoa_binh', 'Phòng 01 - Thủ Đức', 'nha-tro-hoa-binh-phong-01', 2300000.00, 16.0, 1, 'AVAILABLE', 'Phòng phù hợp sinh viên, gần tuyến xe buýt.', TRUE),
('room_hoa_binh_02', 'house_hoa_binh', 'Phòng 02 - Thủ Đức', 'nha-tro-hoa-binh-phong-02', 2700000.00, 19.0, 2, 'RENTED', 'Phòng yên tĩnh, khu dân cư an ninh.', TRUE),
('room_hoa_binh_03', 'house_hoa_binh', 'Phòng 03 - Thủ Đức', 'nha-tro-hoa-binh-phong-03', 3000000.00, 22.0, 2, 'AVAILABLE', 'Phòng có máy lạnh và máy nước nóng.', TRUE),
('room_hoa_binh_04', 'house_hoa_binh', 'Phòng 04 - Thủ Đức', 'nha-tro-hoa-binh-phong-04', 3600000.00, 28.0, 4, 'MAINTENANCE', 'Phòng đang bảo trì.', FALSE),
('room_tan_phu_01', 'house_tan_phu', 'Phòng 01 - Tân Phú', 'nha-tro-tan-phu-phong-01', 2400000.00, 17.0, 1, 'AVAILABLE', 'Phòng gọn gàng, khu vực thuận tiện đi làm.', TRUE),
('room_tan_phu_02', 'house_tan_phu', 'Phòng 02 - Tân Phú', 'nha-tro-tan-phu-phong-02', 2900000.00, 21.0, 2, 'AVAILABLE', 'Phòng có gác lửng, phù hợp 2 người.', TRUE),
('room_tan_phu_03', 'house_tan_phu', 'Phòng 03 - Tân Phú', 'nha-tro-tan-phu-phong-03', 3300000.00, 25.0, 3, 'RENTED', 'Phòng rộng, có ban công.', TRUE),
('room_tan_phu_04', 'house_tan_phu', 'Phòng 04 - Tân Phú', 'nha-tro-tan-phu-phong-04', 3700000.00, 30.0, 4, 'AVAILABLE', 'Phòng lớn, phù hợp gia đình nhỏ.', TRUE);

INSERT INTO `RoomImage` (`id`, `roomId`, `imageUrl`, `altText`, `isMain`, `sortOrder`) VALUES
('img_minh_an_01_1', 'room_minh_an_01', '/images/placeholder-room.svg', 'Ảnh chính Phòng 01 - Gò Vấp', TRUE, 1),
('img_minh_an_01_2', 'room_minh_an_01', '/images/placeholder-room.svg', 'Góc phụ Phòng 01 - Gò Vấp', FALSE, 2),
('img_minh_an_02_1', 'room_minh_an_02', '/images/placeholder-room.svg', 'Ảnh chính Phòng 02 - Gò Vấp', TRUE, 1),
('img_minh_an_03_1', 'room_minh_an_03', '/images/placeholder-room.svg', 'Ảnh chính Phòng 03 - Gò Vấp', TRUE, 1),
('img_minh_an_04_1', 'room_minh_an_04', '/images/placeholder-room.svg', 'Ảnh chính Phòng 04 - Gò Vấp', TRUE, 1),
('img_hoa_binh_01_1', 'room_hoa_binh_01', '/images/placeholder-room.svg', 'Ảnh chính Phòng 01 - Thủ Đức', TRUE, 1),
('img_hoa_binh_02_1', 'room_hoa_binh_02', '/images/placeholder-room.svg', 'Ảnh chính Phòng 02 - Thủ Đức', TRUE, 1),
('img_hoa_binh_03_1', 'room_hoa_binh_03', '/images/placeholder-room.svg', 'Ảnh chính Phòng 03 - Thủ Đức', TRUE, 1),
('img_hoa_binh_04_1', 'room_hoa_binh_04', '/images/placeholder-room.svg', 'Ảnh chính Phòng 04 - Thủ Đức', TRUE, 1),
('img_tan_phu_01_1', 'room_tan_phu_01', '/images/placeholder-room.svg', 'Ảnh chính Phòng 01 - Tân Phú', TRUE, 1),
('img_tan_phu_02_1', 'room_tan_phu_02', '/images/placeholder-room.svg', 'Ảnh chính Phòng 02 - Tân Phú', TRUE, 1),
('img_tan_phu_03_1', 'room_tan_phu_03', '/images/placeholder-room.svg', 'Ảnh chính Phòng 03 - Tân Phú', TRUE, 1),
('img_tan_phu_04_1', 'room_tan_phu_04', '/images/placeholder-room.svg', 'Ảnh chính Phòng 04 - Tân Phú', TRUE, 1);

INSERT INTO `RoomAmenity` (`roomId`, `amenityId`) VALUES
('room_minh_an_01', 'amenity_wifi'), ('room_minh_an_01', 'amenity_private_wc'), ('room_minh_an_01', 'amenity_parking'),
('room_minh_an_02', 'amenity_wifi'), ('room_minh_an_02', 'amenity_aircon'), ('room_minh_an_02', 'amenity_private_wc'), ('room_minh_an_02', 'amenity_camera'),
('room_minh_an_03', 'amenity_wifi'), ('room_minh_an_03', 'amenity_balcony'), ('room_minh_an_03', 'amenity_wardrobe'),
('room_minh_an_04', 'amenity_wifi'), ('room_minh_an_04', 'amenity_aircon'), ('room_minh_an_04', 'amenity_balcony'), ('room_minh_an_04', 'amenity_heater'),
('room_hoa_binh_01', 'amenity_wifi'), ('room_hoa_binh_01', 'amenity_parking'),
('room_hoa_binh_02', 'amenity_wifi'), ('room_hoa_binh_02', 'amenity_private_wc'), ('room_hoa_binh_02', 'amenity_camera'),
('room_hoa_binh_03', 'amenity_wifi'), ('room_hoa_binh_03', 'amenity_aircon'), ('room_hoa_binh_03', 'amenity_heater'), ('room_hoa_binh_03', 'amenity_wardrobe'),
('room_hoa_binh_04', 'amenity_wifi'), ('room_hoa_binh_04', 'amenity_private_wc'), ('room_hoa_binh_04', 'amenity_camera'),
('room_tan_phu_01', 'amenity_wifi'), ('room_tan_phu_01', 'amenity_parking'),
('room_tan_phu_02', 'amenity_wifi'), ('room_tan_phu_02', 'amenity_mezzanine'), ('room_tan_phu_02', 'amenity_private_wc'),
('room_tan_phu_03', 'amenity_wifi'), ('room_tan_phu_03', 'amenity_balcony'), ('room_tan_phu_03', 'amenity_aircon'),
('room_tan_phu_04', 'amenity_wifi'), ('room_tan_phu_04', 'amenity_aircon'), ('room_tan_phu_04', 'amenity_heater'), ('room_tan_phu_04', 'amenity_parking');

INSERT INTO `BookingRequest` (`id`, `roomId`, `customerName`, `phone`, `email`, `desiredDate`, `note`, `status`, `internalNote`) VALUES
('booking_001', 'room_minh_an_01', 'Nguyễn Văn A', '0901234567', 'vana@example.com', '2026-06-15 09:00:00.000', 'Muốn xem phòng vào buổi sáng.', 'NEW', NULL),
('booking_002', 'room_hoa_binh_03', 'Trần Thị B', '0912345678', 'thib@example.com', '2026-06-16 15:00:00.000', 'Cần phòng có toilet riêng và chỗ giữ xe.', 'CONTACTED', 'Đã gọi xác nhận lịch xem phòng.'),
('booking_003', 'room_tan_phu_02', 'Lê Minh C', '0923456789', NULL, '2026-06-18 18:30:00.000', 'Đang tìm phòng cho 2 người.', 'VIEWING_SCHEDULED', 'Hẹn xem phòng sau giờ làm.');
