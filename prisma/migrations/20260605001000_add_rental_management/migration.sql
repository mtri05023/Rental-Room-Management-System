CREATE TABLE `Tenant` (
  `id` VARCHAR(191) NOT NULL,
  `fullName` VARCHAR(191) NOT NULL,
  `phone` VARCHAR(191) NOT NULL,
  `email` VARCHAR(191) NULL,
  `identityNumber` VARCHAR(191) NULL,
  `note` VARCHAR(191) NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  INDEX `Tenant_phone_idx`(`phone`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `RentalContract` (
  `id` VARCHAR(191) NOT NULL,
  `roomId` VARCHAR(191) NOT NULL,
  `tenantId` VARCHAR(191) NOT NULL,
  `startDate` DATETIME(3) NOT NULL,
  `endDate` DATETIME(3) NULL,
  `monthlyRent` DECIMAL(12, 2) NOT NULL,
  `deposit` DECIMAL(12, 2) NOT NULL DEFAULT 0,
  `status` ENUM('ACTIVE', 'ENDED', 'CANCELLED') NOT NULL DEFAULT 'ACTIVE',
  `note` VARCHAR(191) NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  INDEX `RentalContract_roomId_idx`(`roomId`),
  INDEX `RentalContract_tenantId_idx`(`tenantId`),
  INDEX `RentalContract_status_idx`(`status`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `RentPayment` (
  `id` VARCHAR(191) NOT NULL,
  `contractId` VARCHAR(191) NOT NULL,
  `month` INTEGER NOT NULL,
  `year` INTEGER NOT NULL,
  `amount` DECIMAL(12, 2) NOT NULL,
  `paidAmount` DECIMAL(12, 2) NOT NULL DEFAULT 0,
  `status` ENUM('UNPAID', 'PARTIAL', 'PAID') NOT NULL DEFAULT 'UNPAID',
  `paidDate` DATETIME(3) NULL,
  `note` VARCHAR(191) NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  UNIQUE INDEX `RentPayment_contractId_month_year_key`(`contractId`, `month`, `year`),
  INDEX `RentPayment_month_year_idx`(`month`, `year`),
  INDEX `RentPayment_status_idx`(`status`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `RentalContract`
  ADD CONSTRAINT `RentalContract_roomId_fkey`
  FOREIGN KEY (`roomId`) REFERENCES `Room`(`id`)
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `RentalContract`
  ADD CONSTRAINT `RentalContract_tenantId_fkey`
  FOREIGN KEY (`tenantId`) REFERENCES `Tenant`(`id`)
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `RentPayment`
  ADD CONSTRAINT `RentPayment_contractId_fkey`
  FOREIGN KEY (`contractId`) REFERENCES `RentalContract`(`id`)
  ON DELETE CASCADE ON UPDATE CASCADE;
