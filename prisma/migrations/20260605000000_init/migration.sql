CREATE TABLE `User` (
  `id` VARCHAR(191) NOT NULL,
  `fullName` VARCHAR(191) NOT NULL,
  `email` VARCHAR(191) NOT NULL,
  `password` VARCHAR(191) NOT NULL,
  `role` ENUM('ADMIN') NOT NULL DEFAULT 'ADMIN',
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  UNIQUE INDEX `User_email_key`(`email`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `BoardingHouse` (
  `id` VARCHAR(191) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `slug` VARCHAR(191) NOT NULL,
  `address` VARCHAR(191) NOT NULL,
  `area` VARCHAR(191) NULL,
  `description` VARCHAR(191) NULL,
  `thumbnail` VARCHAR(191) NULL,
  `isActive` BOOLEAN NOT NULL DEFAULT true,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  UNIQUE INDEX `BoardingHouse_slug_key`(`slug`),
  INDEX `BoardingHouse_isActive_idx`(`isActive`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `Room` (
  `id` VARCHAR(191) NOT NULL,
  `boardingHouseId` VARCHAR(191) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `slug` VARCHAR(191) NOT NULL,
  `price` DECIMAL(12, 2) NOT NULL,
  `area` DOUBLE NOT NULL,
  `capacity` INTEGER NOT NULL,
  `status` ENUM('AVAILABLE', 'RENTED', 'MAINTENANCE') NOT NULL DEFAULT 'AVAILABLE',
  `description` VARCHAR(191) NULL,
  `isActive` BOOLEAN NOT NULL DEFAULT true,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  UNIQUE INDEX `Room_slug_key`(`slug`),
  INDEX `Room_boardingHouseId_idx`(`boardingHouseId`),
  INDEX `Room_status_idx`(`status`),
  INDEX `Room_area_idx`(`area`),
  INDEX `Room_price_idx`(`price`),
  INDEX `Room_isActive_idx`(`isActive`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `RoomImage` (
  `id` VARCHAR(191) NOT NULL,
  `roomId` VARCHAR(191) NOT NULL,
  `imageUrl` VARCHAR(191) NOT NULL,
  `altText` VARCHAR(191) NULL,
  `isMain` BOOLEAN NOT NULL DEFAULT false,
  `sortOrder` INTEGER NOT NULL DEFAULT 0,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  INDEX `RoomImage_roomId_idx`(`roomId`),
  INDEX `RoomImage_isMain_idx`(`isMain`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `Amenity` (
  `id` VARCHAR(191) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `icon` VARCHAR(191) NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  UNIQUE INDEX `Amenity_name_key`(`name`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `RoomAmenity` (
  `roomId` VARCHAR(191) NOT NULL,
  `amenityId` VARCHAR(191) NOT NULL,
  INDEX `RoomAmenity_amenityId_idx`(`amenityId`),
  PRIMARY KEY (`roomId`, `amenityId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `BookingRequest` (
  `id` VARCHAR(191) NOT NULL,
  `roomId` VARCHAR(191) NOT NULL,
  `customerName` VARCHAR(191) NOT NULL,
  `phone` VARCHAR(191) NOT NULL,
  `email` VARCHAR(191) NULL,
  `desiredDate` DATETIME(3) NOT NULL,
  `note` VARCHAR(191) NULL,
  `status` ENUM('NEW', 'CONTACTED', 'VIEWING_SCHEDULED', 'DEAL_CLOSED', 'CANCELLED') NOT NULL DEFAULT 'NEW',
  `internalNote` VARCHAR(191) NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  INDEX `BookingRequest_roomId_idx`(`roomId`),
  INDEX `BookingRequest_status_idx`(`status`),
  INDEX `BookingRequest_desiredDate_idx`(`desiredDate`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `Room`
  ADD CONSTRAINT `Room_boardingHouseId_fkey`
  FOREIGN KEY (`boardingHouseId`) REFERENCES `BoardingHouse`(`id`)
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `RoomImage`
  ADD CONSTRAINT `RoomImage_roomId_fkey`
  FOREIGN KEY (`roomId`) REFERENCES `Room`(`id`)
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `RoomAmenity`
  ADD CONSTRAINT `RoomAmenity_roomId_fkey`
  FOREIGN KEY (`roomId`) REFERENCES `Room`(`id`)
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `RoomAmenity`
  ADD CONSTRAINT `RoomAmenity_amenityId_fkey`
  FOREIGN KEY (`amenityId`) REFERENCES `Amenity`(`id`)
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `BookingRequest`
  ADD CONSTRAINT `BookingRequest_roomId_fkey`
  FOREIGN KEY (`roomId`) REFERENCES `Room`(`id`)
  ON DELETE CASCADE ON UPDATE CASCADE;
