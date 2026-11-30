import type { ItemType } from '../types/enums';

export type PackageStatus = 'Draft' | 'Published' | 'SoldOut' | 'Cancelled' | 'Archived';

export interface PagedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export interface TravelPackageSummary {
  id: string;
  code: string;
  title: string;
  slug: string;
  destination: string;
  country: string;
  startDate: string;
  endDate: string;
  basePrice: number;
  currency: string;
  capacity: number;
  status: PackageStatus;
  coverImageUrl: string | null;
  itemsCount: number;
}

export interface TravelPackageDetails {
  id: string;
  code: string;
  title: string;
  slug: string;
  description: string | null;
  destination: string;
  country: string;
  startDate: string;
  endDate: string;
  basePrice: number;
  currency: string;
  capacity: number;
  status: PackageStatus;
  coverImageUrl: string | null;
  items: PackageItemDto[];
}

export interface PackageItemDto {
  id: string;
  type: ItemType;
  title: string;
  description: string | null;
  startAt: string | null;
  endAt: string | null;
  location: string | null;
  confirmationCode: string | null;
  sortOrder: number;
  price: number | null;
  currency: string | null;
  isIncluded: boolean;
  isVisibleToClient: boolean;
  voucherStorageKey: string | null;
  voucherFileName: string | null;
}

export interface CustomerSummary {
  id: string;
  fullName: string;
  email: string | null;
  phone: string | null;
  document: string | null;
  documentType: 'Cpf' | 'Cnpj' | 'Passport' | 'Other' | null;
  createdAt: string;
  reservationsCount: number;
  isActive: boolean;
}

export interface CustomerFilters {
  search?: string;
  page: number;
  pageSize: number;
}

export interface AuthenticatedUser {
  id: string | null;
  name: string | null;
  email: string | null;
  role: string | null;
  tokenType: string | null;
  customerId: string | null;
}

export interface LoginResponse {
  accessToken: string;
  tokenType: string;
  expiresAt: string;
  subjectId: string;
  name: string;
  email: string;
  role: string;
}

export interface ProblemDetails {
  title?: string;
  detail?: string;
  status?: number;
  errors?: Record<string, string[]>;
  traceId?: string;
}

export interface TravelPackageFilters {
  search?: string;
  destination?: string;
  status?: PackageStatus | '';
  page: number;
  pageSize: number;
}

export interface TravelPackageCreateDto {
  code: string;
  title: string;
  slug: string;
  description?: string;
  destination: string;
  country: string;
  startDate: string;
  endDate: string;
  basePrice: number;
  currency: string;
  capacity: number;
  status: PackageStatus;
  coverImageUrl?: string;
  metadataJson?: string;
  items: PackageItemCreateDto[];
}

export interface PackageItemCreateDto {
  id?: string;
  type: ItemType;
  title: string;
  description?: string;
  startAt?: string;
  endAt?: string;
  location?: string;
  supplierId?: string;
  confirmationCode?: string;
  sortOrder: number;
  price?: number;
  currency?: string;
  isIncluded: boolean;
  detailsJson?: string;
  isVisibleToClient: boolean;
  voucherStorageKey?: string;
  voucherFileName?: string;
}

export interface DuplicateTravelPackageRequest {
  newCode: string;
  newTitle: string;
  newStartDate: string;
  newEndDate: string;
}

export type ReservationStatus = 'Preparing' | 'Confirmed' | 'InProgress' | 'Completed' | 'Cancelled';

export interface CustomerCreateDto {
  fullName: string;
  email?: string;
  phone?: string;
  document?: string;
  documentType?: 'Cpf' | 'Cnpj' | 'Passport' | 'Other';
  birthDate?: string;
  notes?: string;
}

export interface CustomerUpdateDto {
  fullName: string;
  email?: string;
  phone?: string;
  document?: string;
  documentType?: 'Cpf' | 'Cnpj' | 'Passport' | 'Other';
  birthDate?: string;
  notes?: string;
}

export type ContactType = 'AgencyWhatsApp' | 'Guide' | 'Hotel' | 'Driver' | 'LocalOperator' | 'Emergency' | 'Other';

export interface UsefulContactDto {
  id: string;
  reservationId: string;
  name: string;
  role: string | null;
  phone: string | null;
  email: string | null;
  whatsApp: string | null;
  notes: string | null;
  type: ContactType;
  sortOrder: number;
  isVisibleToClient: boolean;
}

export interface UsefulContactCreateDto {
  reservationId: string;
  name: string;
  type: ContactType;
  role?: string;
  phone?: string;
  email?: string;
  whatsApp?: string;
  notes?: string;
  sortOrder: number;
  isVisibleToClient: boolean;
}

export interface UsefulContactUpdateDto {
  name: string;
  type: ContactType;
  role?: string;
  phone?: string;
  email?: string;
  whatsApp?: string;
  notes?: string;
  sortOrder: number;
  isVisibleToClient: boolean;
}

export type NotificationType = 'NewVoucher' | 'ScheduleChange' | 'VoucherUpdated' | 'TripStarting' | 'TripEnded' | 'General';

export type NotificationStatus = 'Pending' | 'Sent' | 'Failed' | 'Read';

export interface NotificationDto {
  id: string;
  customerId: string;
  reservationId: string | null;
  reservationItemId: string | null;
  type: NotificationType;
  title: string;
  message: string;
  dataJson: string | null;
  status: NotificationStatus;
  sentAt: string | null;
  readAt: string | null;
  errorMessage: string | null;
  createdAt: string;
}

export interface NotificationCreateDto {
  customerId: string;
  type: NotificationType;
  title: string;
  message: string;
  dataJson?: string;
  reservationId?: string;
  reservationItemId?: string;
}

export interface NotificationQuery {
  customerId?: string;
  type?: NotificationType;
  status?: NotificationStatus;
  reservationId?: string;
  page: number;
  pageSize: number;
}

export interface SendPushNotificationRequest {
  customerId: string;
  title: string;
  message: string;
  dataJson?: string;
  type: NotificationType;
  reservationId?: string;
  reservationItemId?: string;
}

export type TourTemplateType = ItemType;

export interface TourTemplateDto {
  id: string;
  title: string;
  description: string | null;
  type: TourTemplateType;
  whatToBring: string | null;
  meetingPoint: string | null;
  duration: string | null;
  difficulty: string | null;
  imagesJson: string | null;
  defaultPrice: number | null;
  currency: string | null;
  sortOrder: number;
  isActive: boolean;
}

export interface TourTemplateCreateDto {
  title: string;
  description?: string;
  type: TourTemplateType;
  whatToBring?: string;
  meetingPoint?: string;
  duration?: string;
  difficulty?: string;
  imagesJson?: string;
  defaultPrice?: number;
  currency?: string;
  sortOrder: number;
}

export interface TourTemplateUpdateDto {
  title: string;
  description?: string;
  type: TourTemplateType;
  whatToBring?: string;
  meetingPoint?: string;
  duration?: string;
  difficulty?: string;
  imagesJson?: string;
  defaultPrice?: number;
  currency?: string;
  sortOrder: number;
  isActive: boolean;
}

export interface TourTemplateQuery {
  search?: string;
  type?: TourTemplateType;
  isActive?: boolean;
  page: number;
  pageSize: number;
}
