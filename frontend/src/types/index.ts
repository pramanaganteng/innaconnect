// API Types matching the Prisma schema

export type UserRole = 'ADMIN' | 'MARKETING' | 'DEPARTMENT'; // 🔄 tambah DEPARTMENT
export type DistributionStatus = 'PENDING' | 'DELIVERED';

export interface User {
  id: string;
  fullName: string;
  email: string;
  profilePicture?: string;
  role: UserRole;
  departmentId?: string | null; // 🆕 baru, hanya diisi kalau role === 'DEPARTMENT'
  createdAt: string;
  updatedAt: string;
}

export interface Department {
  id: string;
  name: string;
  createdAt: string;
}

// 🆕 baru: master data Venue, sejajar dengan Department
export interface Venue {
  id: string;
  name: string;
  createdAt: string;
}

export interface DistributionLog {
  id: string;
  functionSheetId: string;
  departmentId: string;
  status: DistributionStatus;
  distributedAt: string | null;
  notes: string | null;
  department: Department;
}

export interface FunctionSheet {
  id: string;
  title: string;
  clientName: string;
  eventType: string;
  eventDate: string;

  // 🔄 SEBELUMNYA: venue string (teks bebas)
  // 🔄 SEKARANG: relasi ke master data Venue, dan boleh kosong
  //    (dipakai untuk "catat order cepat" sebelum detail venue fix)
  venueId: string | null;
  venue: Venue | null;

  // 🔄 SEKARANG boleh kosong juga (sebelum PDF final diupload)
  pdfFile: string | null;

  notes: string | null;
  createdById: string;
  createdBy: {
    id: string;
    fullName: string;
    role: UserRole;
  };
  distributions?: DistributionLog[];
  createdAt: string;
  updatedAt: string;
}

export interface AuthState {
  token: string | null;
  user: Pick<User, 'id' | 'fullName' | 'email' | 'role'> | null;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
}