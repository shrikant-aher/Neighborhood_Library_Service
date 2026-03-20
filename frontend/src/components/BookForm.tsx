"use client";
import { useState } from "react";
import { BookCreate } from "@/types";

interface BookFormProps {
  initial?: Partial<BookCreate>;
  onSubmit: (data: BookCreate) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
}

export default function BookForm({ initial = {}, onSubmit, onCancel, loading }: BookFormProps) {
  const [form, setForm] = useState<BookCreate>({
    title: initial.title || "",
    author: initial.author || "",
    isbn: initial.isbn || "",
    genre: initial.genre || "",
    published_year: initial.published_year,
    description: initial.description || "",
    total_copies: initial.total_copies || 1,
  });

  const set = (field: keyof BookCreate) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit({
      ...form,
      total_copies: Number(form.total_copies),
      published_year: form.published_year ? Number(form.published_year) : undefined,
      isbn: form.isbn || undefined,
      genre: form.genre || undefined,
      description: form.description || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
        <input className="input" value={form.title} onChange={set("title")} required />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Author *</label>
        <input className="input" value={form.author} onChange={set("author")} required />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">ISBN</label>
          <input className="input" value={form.isbn} onChange={set("isbn")} placeholder="9781234567890" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Genre</label>
          <input className="input" value={form.genre} onChange={set("genre")} placeholder="Fiction, Science..." />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Published Year</label>
          <input type="number" className="input" value={form.published_year || ""} onChange={set("published_year")} min={1000} max={new Date().getFullYear()} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Total Copies *</label>
          <input type="number" className="input" value={form.total_copies} onChange={set("total_copies")} min={1} required />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
        <textarea className="input resize-none" rows={3} value={form.description} onChange={set("description")} />
      </div>
      <div className="flex gap-3 pt-2">
        <button type="submit" className="btn-primary flex-1" disabled={loading}>
          {loading ? "Saving..." : "Save Book"}
        </button>
        <button type="button" className="btn-secondary" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
