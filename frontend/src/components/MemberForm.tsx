"use client";
import { useState } from "react";
import { MemberCreate } from "@/types";

interface MemberFormProps {
  initial?: Partial<MemberCreate>;
  onSubmit: (data: MemberCreate) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
}

export default function MemberForm({ initial = {}, onSubmit, onCancel, loading }: MemberFormProps) {
  const [form, setForm] = useState<MemberCreate>({
    name: initial.name || "",
    email: initial.email || "",
    phone: initial.phone || "",
    address: initial.address || "",
  });

  const set = (field: keyof MemberCreate) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit({
      ...form,
      phone: form.phone || undefined,
      address: form.address || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
        <input className="input" value={form.name} onChange={set("name")} required />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
        <input type="email" className="input" value={form.email} onChange={set("email")} required />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
        <input className="input" value={form.phone} onChange={set("phone")} placeholder="555-0100" />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
        <textarea className="input resize-none" rows={2} value={form.address} onChange={set("address")} />
      </div>
      <div className="flex gap-3 pt-2">
        <button type="submit" className="btn-primary flex-1" disabled={loading}>
          {loading ? "Saving..." : "Save Member"}
        </button>
        <button type="button" className="btn-secondary" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
