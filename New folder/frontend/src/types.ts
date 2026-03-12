export type UserRole = 'employee' | 'supervisor';

export type KycStatus =
  | 'new'
  | 'approved'
  | 'rejected'
  | 'pending_supervisor';

export interface KycApplication {
  id: string;
  username: string;
  first_name: string;
  last_name: string;
  document_country: string;
  document_image_ocr: string;
  deposited: number;
  status: KycStatus;
  rejectedBy?: 'employee' | 'supervisor';
}

export interface AuthUser {
  username: string;
  role: UserRole;
}

