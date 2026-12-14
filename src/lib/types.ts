export type Status = "active" | "inactive";
export interface StoredFile { url: string; name: string; size?: number; mimeType?: string }
export interface Named { _id: string; name: string }
export interface MasterData extends Named { zip?: string; status: Status; usage?: number; createdAt: string; updatedAt: string; deletedAt?: string | null }
export interface Company {
  _id: string; name: string; logo?: StoredFile | null; industry?: Named | null; cities: Named[]; status: Status;
  email: string; phone: string; mobile: string; website: string; address: { street: string; zip: string; city: string };
  description: string; images: StoredFile[]; documents: StoredFile[]; videos: string[];
  createdAt: string; updatedAt: string; deletedAt?: string | null;
  jobCount?: number; account?: { _id: string; email: string; status: Status; lastLoginAt?: string } | null;
}
export interface Job {
  _id: string; title: string; company: { _id: string; name: string; logo?: StoredFile | null; status: Status }; jobTypes: Named[]; status: Status;
  applicationEmail: string; phone: string; website: string; description: string; images: StoredFile[]; documents: StoredFile[];
  createdAt: string; updatedAt: string; deletedAt?: string | null;
}
export interface User {
  _id: string; name: string; email: string; role: "superadmin" | "company"; status: Status;
  company?: { _id: string; name: string; status: Status; logo?: StoredFile | null; industry?: Named | null } | null;
  lastLoginAt?: string | null; createdAt: string; updatedAt: string; deletedAt?: string | null;
}
export interface Page<T> { items: T[]; total: number; page: number; limit: number }
export interface AccountResult { account: User; emailSent: boolean; password?: string; loginUrl?: string }
export interface AdminResult { admin: User; emailSent: boolean; password?: string }
export interface SmtpSettings { host: string; port: number; secure: boolean; user: string; from: string; hasPassword: boolean }
export interface DashboardData {
  counts: { companies: number; activeCompanies: number; jobs: number; activeJobs: number; accounts: number; admins: number; cities: number; industries: number; jobTypes: number };
  recentCompanies: Pick<Company, "_id" | "name" | "status" | "logo" | "createdAt">[];
  recentJobs: { _id: string; title: string; status: Status; createdAt: string; company?: { name: string } }[];
}
