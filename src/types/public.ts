export type ApiResponse<T> = {
  success: boolean;
  data?: T;
  message?: string;
};

export type BoardingHouseSummary = {
  id: string;
  name: string;
  slug: string;
  address: string;
  area?: string | null;
  description?: string | null;
  thumbnail?: string | null;
  isActive: boolean;
  rooms?: RoomSummary[];
  _count?: {
    rooms: number;
  };
};

export type RoomImageSummary = {
  id: string;
  imageUrl: string;
  altText?: string | null;
  isMain: boolean;
  sortOrder: number;
};

export type AmenitySummary = {
  id: string;
  name: string;
  icon?: string | null;
};

export type RoomAmenitySummary = {
  amenity: AmenitySummary;
};

export type RoomSummary = {
  id: string;
  boardingHouseId: string;
  name: string;
  slug: string;
  price: string | number;
  deposit?: string | number;
  area: number;
  capacity: number;
  status: "AVAILABLE" | "RENTED" | "MAINTENANCE";
  description?: string | null;
  isActive: boolean;
  boardingHouse?: BoardingHouseSummary;
  images?: RoomImageSummary[];
  amenities?: RoomAmenitySummary[];
};
