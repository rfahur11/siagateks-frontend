export type ReportStatus = 'Menunggu' | 'Diproses' | 'Selesai';
export type ReportUrgency = 'Kritis' | 'Sedang' | 'Rendah' | 'Menganalisis...';
export type UserRole = 'admin' | 'relawan' | 'warga';

export interface ReportEntities {
  korban_rentan?: string[];
  angka_kuantitas?: string[];
}

export interface Report {
  id: string;
  user_id?: string;
  reporter_contact: string;
  volunteer_id?: string;
  volunteer_name?: string;
  text: string;
  location: string;
  status: ReportStatus;
  category: string;
  urgency: ReportUrgency;
  confidence: number;
  entities: ReportEntities;
  created_at: string;
  updated_at: string;
}

export interface ApiReport extends Omit<Report, 'entities'> {
  entities: ReportEntities | string | null;
}

export interface ReportStats {
  total: number;
  kritis: number;
  selesai: number;
}

export interface UserAccount {
  id: string;
  name: string;
  phone: string;
  role: UserRole;
  created_at?: string;
}

export interface CreateUserPayload {
  name: string;
  phone: string;
  password: string;
  role: UserRole;
}

export interface UpdateUserPayload {
  name?: string;
  phone?: string;
  password?: string;
  role?: UserRole;
}
