"use client";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Plus, Search, Users, Pencil, UserX } from "lucide-react";
import { Member, MemberCreate } from "@/types";
import { membersApi } from "@/lib/api";
import Modal from "@/components/Modal";
import MemberForm from "@/components/MemberForm";

export default function MembersPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [showInactive, setShowInactive] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editMember, setEditMember] = useState<Member | null>(null);
  const [saving, setSaving] = useState(false);

  const fetchMembers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await membersApi.list({
        search: search || undefined,
        active_only: !showInactive,
        limit: 50,
      });
      setMembers(res.members);
      setTotal(res.total);
    } catch {
      toast.error("Failed to load members");
    } finally {
      setLoading(false);
    }
  }, [search, showInactive]);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  const handleCreate = async (data: MemberCreate) => {
    setSaving(true);
    try {
      await membersApi.create(data);
      toast.success("Member registered successfully");
      setShowModal(false);
      fetchMembers();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail || "Failed to register member";
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (data: MemberCreate) => {
    if (!editMember) return;
    setSaving(true);
    try {
      await membersApi.update(editMember.id, data);
      toast.success("Member updated");
      setEditMember(null);
      fetchMembers();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail || "Failed to update member";
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDeactivate = async (member: Member) => {
    if (!confirm(`Deactivate ${member.name}?`)) return;
    try {
      await membersApi.delete(member.id);
      toast.success("Member deactivated");
      fetchMembers();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail || "Failed to deactivate member";
      toast.error(msg);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Members</h1>
          <p className="text-sm text-gray-500 mt-1">{total} member{total !== 1 ? "s" : ""}</p>
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={() => setShowModal(true)}>
          <Plus className="w-4 h-4" /> Register Member
        </button>
      </div>

      <div className="flex gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            className="input pl-9"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
          <input type="checkbox" checked={showInactive} onChange={(e) => setShowInactive(e.target.checked)} />
          Show inactive
        </label>
      </div>

      {loading ? (
        <div className="text-center py-16 text-gray-400">Loading members...</div>
      ) : members.length === 0 ? (
        <div className="text-center py-16">
          <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No members found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {members.map((member) => (
            <div key={member.id} className={`card ${!member.is_active ? "opacity-60" : ""}`}>
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="font-semibold text-gray-900">{member.name}</h3>
                  <p className="text-sm text-gray-500">{member.email}</p>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => setEditMember(member)} className="p-1.5 hover:bg-gray-100 rounded-lg" title="Edit">
                    <Pencil className="w-4 h-4 text-gray-400" />
                  </button>
                  {member.is_active && (
                    <button onClick={() => handleDeactivate(member)} className="p-1.5 hover:bg-red-50 rounded-lg" title="Deactivate">
                      <UserX className="w-4 h-4 text-red-400" />
                    </button>
                  )}
                </div>
              </div>
              {member.phone && <p className="text-sm text-gray-500">{member.phone}</p>}
              <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
                <span className="text-xs text-gray-400">
                  Member since {new Date(member.membership_date).toLocaleDateString()}
                </span>
                <span className={member.is_active ? "badge-active" : "badge-returned"}>
                  {member.is_active ? "Active" : "Inactive"}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <Modal title="Register New Member" onClose={() => setShowModal(false)}>
          <MemberForm onSubmit={handleCreate} onCancel={() => setShowModal(false)} loading={saving} />
        </Modal>
      )}

      {editMember && (
        <Modal title="Edit Member" onClose={() => setEditMember(null)}>
          <MemberForm initial={editMember} onSubmit={handleUpdate} onCancel={() => setEditMember(null)} loading={saving} />
        </Modal>
      )}
    </div>
  );
}
