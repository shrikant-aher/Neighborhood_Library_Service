export interface Book {
  id: number;
  title: string;
  author: string;
  isbn?: string;
  genre?: string;
  published_year?: number;
  description?: string;
  total_copies: number;
  available_copies: number;
  created_at: string;
  updated_at: string;
}

export interface Member {
  id: number;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  membership_date: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Loan {
  id: number;
  book_id: number;
  member_id: number;
  borrowed_at: string;
  due_date: string;
  returned_at?: string;
  fine_amount: number;
  status: "active" | "returned" | "overdue";
  book: Book;
  member: Member;
}

export interface BookListResponse {
  total: number;
  books: Book[];
}

export interface MemberListResponse {
  total: number;
  members: Member[];
}

export interface LoanListResponse {
  total: number;
  loans: Loan[];
}

export interface ReturnBookResponse {
  loan: Loan;
  fine_amount: number;
  message: string;
}

export interface BookCreate {
  title: string;
  author: string;
  isbn?: string;
  genre?: string;
  published_year?: number;
  description?: string;
  total_copies: number;
}

export interface MemberCreate {
  name: string;
  email: string;
  phone?: string;
  address?: string;
}

export interface LoanCreate {
  book_id: number;
  member_id: number;
  loan_period_days?: number;
}
