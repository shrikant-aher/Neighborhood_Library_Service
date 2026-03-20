import axios from "axios";
import {
  Book, BookCreate, BookListResponse,
  Member, MemberCreate, MemberListResponse,
  Loan, LoanCreate, LoanListResponse, ReturnBookResponse,
} from "@/types";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000",
  headers: { "Content-Type": "application/json" },
});

// --- Books ---
export const booksApi = {
  list: (params?: { skip?: number; limit?: number; search?: string; genre?: string; available_only?: boolean }) =>
    api.get<BookListResponse>("/books/", { params }).then((r) => r.data),

  get: (id: number) =>
    api.get<Book>(`/books/${id}`).then((r) => r.data),

  create: (data: BookCreate) =>
    api.post<Book>("/books/", data).then((r) => r.data),

  update: (id: number, data: Partial<BookCreate>) =>
    api.patch<Book>(`/books/${id}`, data).then((r) => r.data),

  delete: (id: number) =>
    api.delete(`/books/${id}`),
};

// --- Members ---
export const membersApi = {
  list: (params?: { skip?: number; limit?: number; search?: string; active_only?: boolean }) =>
    api.get<MemberListResponse>("/members/", { params }).then((r) => r.data),

  get: (id: number) =>
    api.get<Member>(`/members/${id}`).then((r) => r.data),

  create: (data: MemberCreate) =>
    api.post<Member>("/members/", data).then((r) => r.data),

  update: (id: number, data: Partial<MemberCreate & { is_active: boolean }>) =>
    api.patch<Member>(`/members/${id}`, data).then((r) => r.data),

  delete: (id: number) =>
    api.delete(`/members/${id}`),
};

// --- Loans ---
export const loansApi = {
  list: (params?: { skip?: number; limit?: number; status?: string }) =>
    api.get<LoanListResponse>("/loans/", { params }).then((r) => r.data),

  get: (id: number) =>
    api.get<Loan>(`/loans/${id}`).then((r) => r.data),

  borrow: (data: LoanCreate) =>
    api.post<Loan>("/loans/borrow", data).then((r) => r.data),

  return: (loanId: number) =>
    api.post<ReturnBookResponse>(`/loans/${loanId}/return`).then((r) => r.data),

  getByMember: (memberId: number, activeOnly?: boolean) =>
    api
      .get<LoanListResponse>(`/loans/member/${memberId}`, {
        params: { active_only: activeOnly },
      })
      .then((r) => r.data),

  getByBook: (bookId: number) =>
    api.get<LoanListResponse>(`/loans/book/${bookId}`).then((r) => r.data),

  getOverdue: () =>
    api.get<LoanListResponse>("/loans/overdue").then((r) => r.data),
};
