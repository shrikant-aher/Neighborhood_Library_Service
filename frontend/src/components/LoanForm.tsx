"use client";
import { useEffect, useState } from "react";
import { Book, Member, LoanCreate } from "@/types";
import { booksApi, membersApi } from "@/lib/api";

interface LoanFormProps {
  onSubmit: (data: LoanCreate) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
}

export default function LoanForm({ onSubmit, onCancel, loading }: LoanFormProps) {
  const [books, setBooks] = useState<Book[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [form, setForm] = useState<LoanCreate>({ book_id: 0, member_id: 0 });

  useEffect(() => {
    booksApi.list({ available_only: true, limit: 100 }).then((r) => setBooks(r.books));
    membersApi.list({ active_only: true, limit: 100 }).then((r) => setMembers(r.members));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Book *</label>
        <select
          className="input"
          value={form.book_id}
          onChange={(e) => setForm((p) => ({ ...p, book_id: Number(e.target.value) }))}
          required
        >
          <option value={0} disabled>Select a book...</option>
          {books.map((b) => (
            <option key={b.id} value={b.id}>
              {b.title} — {b.author} ({b.available_copies} available)
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Member *</label>
        <select
          className="input"
          value={form.member_id}
          onChange={(e) => setForm((p) => ({ ...p, member_id: Number(e.target.value) }))}
          required
        >
          <option value={0} disabled>Select a member...</option>
          {members.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name} ({m.email})
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Loan Period (days)</label>
        <input
          type="number"
          className="input"
          placeholder="Default: 14 days"
          min={1}
          max={90}
          onChange={(e) =>
            setForm((p) => ({ ...p, loan_period_days: e.target.value ? Number(e.target.value) : undefined }))
          }
        />
      </div>
      <div className="flex gap-3 pt-2">
        <button type="submit" className="btn-primary flex-1" disabled={loading || !form.book_id || !form.member_id}>
          {loading ? "Processing..." : "Borrow Book"}
        </button>
        <button type="button" className="btn-secondary" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
