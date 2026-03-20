"use client";
import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { Plus, ArrowLeftRight, RotateCcw, AlertTriangle } from "lucide-react";
import { Loan, LoanCreate } from "@/types";
import { loansApi } from "@/lib/api";
import Modal from "@/components/Modal";
import LoanForm from "@/components/LoanForm";

const STATUS_OPTIONS = [
  { value: "", label: "All" },
  { value: "active", label: "Active" },
  { value: "overdue", label: "Overdue" },
  { value: "returned", label: "Returned" },
];

export default function LoansPage() {
  const searchParams = useSearchParams();
  const [loans, setLoans] = useState<Loan[]>([]);
  const [total, setTotal] = useState(0);
  const [statusFilter, setStatusFilter] = useState(searchParams.get("status") || "");
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [borrowing, setBorrowing] = useState(false);
  const [returningId, setReturningId] = useState<number | null>(null);

  const fetchLoans = useCallback(async () => {
    setLoading(true);
    try {
      const res = await loansApi.list({ status: statusFilter || undefined, limit: 50 });
      setLoans(res.loans);
      setTotal(res.total);
    } catch {
      toast.error("Failed to load loans");
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchLoans();
  }, [fetchLoans]);

  const handleBorrow = async (data: LoanCreate) => {
    setBorrowing(true);
    try {
      await loansApi.borrow(data);
      toast.success("Book borrowed successfully!");
      setShowModal(false);
      fetchLoans();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail || "Failed to borrow book";
      toast.error(msg);
    } finally {
      setBorrowing(false);
    }
  };

  const handleReturn = async (loan: Loan) => {
    if (!confirm(`Return "${loan.book.title}" for ${loan.member.name}?`)) return;
    setReturningId(loan.id);
    try {
      const res = await loansApi.return(loan.id);
      toast.success(res.message);
      fetchLoans();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail || "Failed to return book";
      toast.error(msg);
    } finally {
      setReturningId(null);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Loans</h1>
          <p className="text-sm text-gray-500 mt-1">{total} loan{total !== 1 ? "s" : ""}</p>
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={() => setShowModal(true)}>
          <Plus className="w-4 h-4" /> Borrow Book
        </button>
      </div>

      <div className="flex gap-2 mb-6">
        {STATUS_OPTIONS.map(({ value, label }) => (
          <button
            key={value}
            onClick={() => setStatusFilter(value)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              statusFilter === value
                ? "bg-blue-600 text-white"
                : "bg-white text-gray-600 border border-gray-300 hover:bg-gray-50"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-16 text-gray-400">Loading loans...</div>
      ) : loans.length === 0 ? (
        <div className="text-center py-16">
          <ArrowLeftRight className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No loans found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {loans.map((loan) => {
            const isOverdue = loan.status === "overdue";
            const daysLeft = Math.ceil(
              (new Date(loan.due_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
            );
            return (
              <div key={loan.id} className={`card flex items-start justify-between gap-4 ${isOverdue ? "border-red-200 bg-red-50" : ""}`}>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-gray-900 truncate">{loan.book.title}</h3>
                    <span className={`badge-${loan.status}`}>{loan.status}</span>
                  </div>
                  <p className="text-sm text-gray-500">
                    Borrowed by <span className="font-medium text-gray-700">{loan.member.name}</span>
                  </p>
                  <p className="text-sm text-gray-400 mt-1">
                    Borrowed: {new Date(loan.borrowed_at).toLocaleDateString()} &nbsp;·&nbsp;
                    Due: {new Date(loan.due_date).toLocaleDateString()}
                    {loan.status === "active" && (
                      <span className={daysLeft <= 2 ? "text-orange-500 ml-1 font-medium" : "text-gray-400 ml-1"}>
                        ({daysLeft > 0 ? `${daysLeft}d left` : "due today"})
                      </span>
                    )}
                    {isOverdue && (
                      <span className="text-red-500 ml-1 font-medium flex items-center gap-1 inline-flex">
                        <AlertTriangle className="w-3 h-3" /> Overdue
                      </span>
                    )}
                  </p>
                  {loan.returned_at && (
                    <p className="text-sm text-gray-400">
                      Returned: {new Date(loan.returned_at).toLocaleDateString()}
                      {Number(loan.fine_amount) > 0 && (
                        <span className="text-red-500 ml-1">· Fine: ${Number(loan.fine_amount).toFixed(2)}</span>
                      )}
                    </p>
                  )}
                </div>
                {(loan.status === "active" || loan.status === "overdue") && (
                  <button
                    className="btn-secondary flex items-center gap-2 whitespace-nowrap"
                    onClick={() => handleReturn(loan)}
                    disabled={returningId === loan.id}
                  >
                    <RotateCcw className="w-4 h-4" />
                    {returningId === loan.id ? "Returning..." : "Return"}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <Modal title="Borrow a Book" onClose={() => setShowModal(false)}>
          <LoanForm onSubmit={handleBorrow} onCancel={() => setShowModal(false)} loading={borrowing} />
        </Modal>
      )}
    </div>
  );
}
