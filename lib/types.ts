import type { LucideIcon } from "lucide-react";

// ─── Enums ───────────────────────────────────────────────────────────────

export type UserRole = "DOCTOR" | "RECEPTIONIST" | "ADMIN";
export type AppointmentStatus = "BOOKED" | "CANCELLED" | "COMPLETED" | "NO_SHOW";
export type TokenStatus = "WAITING" | "IN_PROGRESS" | "COMPLETED" | "SKIPPED";
export type DayOfWeek = "MONDAY" | "TUESDAY" | "WEDNESDAY" | "THURSDAY" | "FRIDAY" | "SATURDAY" | "SUNDAY";
export type NotificationType = "APPOINTMENT_REMINDER" | "APPOINTMENT_BOOKED" | "APPOINTMENT_CANCELLED" | "TOKEN_CALLED" | "EMERGENCY_ALERT" | "SYSTEM";

// ─── Models ──────────────────────────────────────────────────────────────

export interface Department {
  id: string;
  name: string;
  description?: string | null;
  isActive: boolean;
  isDeleted: boolean;
  deletedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  rooms?: Room[];
  users?: User[];
  /** Sent by the department list in place of `users` */
  _count?: { users: number };
}

export interface Room {
  id: string;
  number: string;
  departmentId: string;
  floor?: string | null;
  isActive: boolean;
  isDeleted: boolean;
  deletedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  department?: Department;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  departmentId: string;
  specialization?: string | null;
  qualification?: string | null;
  experience?: number | null;
  roomNumber?: string | null;
  phone?: string | null;
  isActive: boolean;
  isDeleted: boolean;
  deletedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  department?: Department;
  availability?: UserAvailability[];
}

export interface UserAvailability {
  id: string;
  userId: string;
  dayOfWeek: DayOfWeek;
  startTime: string;
  endTime: string;
  slotDurationMin: number;
  maxPatients?: number | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Slot {
  startTime: string;
  endTime: string;
  available: boolean;
}

export interface SlotsResponse {
  date: string;
  dayOfWeek: DayOfWeek;
  slots: Slot[];
  message?: string;
}

export interface Patient {
  id: string;
  name: string;
  email?: string | null;
  phone: string;
  dateOfBirth?: string | null;
  gender?: string | null;
  bloodGroup?: string | null;
  address?: string | null;
  isDeleted: boolean;
  deletedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  userId: string;
  date: string;
  startTime: string;
  endTime: string;
  status: AppointmentStatus;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
  patient?: Patient;
  user?: User;
}

export interface Token {
  id: string;
  tokenNumber: string;
  patientId: string;
  userId: string;
  date: string;
  status: TokenStatus;
  isEmergency: boolean;
  calledAt?: string | null;
  completedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  patient?: Patient;
  user?: User;
}

export interface Vitals {
  bp?: string;
  pulse?: number;
  temp?: number;
  weight?: number;
  height?: number;
  spo2?: number;
}

export interface Consultation {
  id: string;
  appointmentId?: string | null;
  tokenId?: string | null;
  patientId: string;
  userId: string;
  diagnosis?: string | null;
  symptoms: string[];
  notes?: string | null;
  followUpDate?: string | null;
  vitals?: Vitals | null;
  createdAt: string;
  updatedAt: string;
  patient?: Patient;
  user?: User;
  prescriptions?: Prescription[];
}

export interface Prescription {
  id: string;
  consultationId: string;
  medicineName: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLog {
  id: string;
  userId?: string | null;
  action: string;
  entity: string;
  entityId?: string | null;
  metadata?: Record<string, unknown> | null;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId?: string | null;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  metadata?: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
}

// ─── API Response Wrappers ───────────────────────────────────────────────

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  timestamp: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  timestamp: string;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

// ─── Auth Types ──────────────────────────────────────────────────────────

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  departmentId: string;
  specialization?: string;
  role: "DOCTOR" | "RECEPTIONIST";
}

export interface AuthResponse {
  accessToken: string;
  user: User;
}

// ─── Analytics Types ─────────────────────────────────────────────────────

export interface WaitTimeAnalytics {
  avgWaitMin: number;
  minWaitMin: number;
  maxWaitMin: number;
  avgConsultMin: number;
  totalPatients: number;
}

export interface UserLoadItem {
  userId: string;
  name: string;
  specialization: string | null;
  appointments: number;
  totalTokens: number;
  completed: number;
  waiting: number;
}

export interface UserLoadResponse {
  date: string;
  users: UserLoadItem[];
}

export interface PeakHourItem {
  hour: number;
  tokens: number;
  appointments: number;
  total: number;
}

export interface PeakHoursResponse {
  date: string;
  peakHour: PeakHourItem;
  hourlyDistribution: PeakHourItem[];
}

// ─── UI & Store Types ──────────────────────────────────────────────────────

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  login: (payload: LoginPayload) => Promise<void>;
  logout: () => void;
  hydrate: () => void;
  getRole: () => UserRole | null;
  hasRole: (...roles: UserRole[]) => boolean;
}

export interface StatsData {
  totalDoctors: number;
  totalPatients: number;
  todayAppointments: number;
  activeQueue: number;
}

export interface NavItem {
  title: string;
  href: string;
  icon: LucideIcon;
  roles?: UserRole[];
}
