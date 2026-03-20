"use client";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Plus, Search, BookOpen, Pencil, Trash2 } from "lucide-react";
import { Book, BookCreate } from "@/types";
import { booksApi } from "@/lib/api";
import Modal from "@/components/Modal";
import BookForm from "@/components/BookForm";

export default function BooksPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editBook, setEditBook] = useState<Book | null>(null);
  const [saving, setSaving] = useState(false);

  const fetchBooks = useCallback(async () => {
    setLoading(true);
    try {
      const res = await booksApi.list({ search: search || undefined, limit: 50 });
      setBooks(res.books);
      setTotal(res.total);
    } catch {
      toast.error("Failed to load books");
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    fetchBooks();
  }, [fetchBooks]);

  const handleCreate = async (data: BookCreate) => {
    setSaving(true);
    try {
      await booksApi.create(data);
      toast.success("Book added successfully");
      setShowModal(false);
      fetchBooks();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail || "Failed to add book";
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (data: BookCreate) => {
    if (!editBook) return;
    setSaving(true);
    try {
      await booksApi.update(editBook.id, data);
      toast.success("Book updated successfully");
      setEditBook(null);
      fetchBooks();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail || "Failed to update book";
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (book: Book) => {
    if (!confirm(`Delete "${book.title}"? This cannot be undone.`)) return;
    try {
      await booksApi.delete(book.id);
      toast.success("Book deleted");
      fetchBooks();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail || "Failed to delete book";
      toast.error(msg);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Books</h1>
          <p className="text-sm text-gray-500 mt-1">{total} book{total !== 1 ? "s" : ""} in collection</p>
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={() => setShowModal(true)}>
          <Plus className="w-4 h-4" /> Add Book
        </button>
      </div>

      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          className="input pl-9"
          placeholder="Search by title or author..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="text-center py-16 text-gray-400">Loading books...</div>
      ) : books.length === 0 ? (
        <div className="text-center py-16">
          <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No books found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {books.map((book) => (
            <div key={book.id} className="card">
              <div className="flex justify-between items-start mb-2">
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900 truncate">{book.title}</h3>
                  <p className="text-sm text-gray-500 truncate">{book.author}</p>
                </div>
                <div className="flex gap-1 ml-2">
                  <button
                    onClick={() => setEditBook(book)}
                    className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
                    title="Edit"
                  >
                    <Pencil className="w-4 h-4 text-gray-400" />
                  </button>
                  <button
                    onClick={() => handleDelete(book)}
                    className="p-1.5 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4 text-red-400" />
                  </button>
                </div>
              </div>
              {book.genre && (
                <span className="inline-block text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full mb-2">
                  {book.genre}
                </span>
              )}
              <div className="flex items-center justify-between text-sm mt-2 pt-2 border-t border-gray-100">
                <span className="text-gray-500">
                  {book.isbn ? `ISBN: ${book.isbn}` : book.published_year ? `Year: ${book.published_year}` : ""}
                </span>
                <span className={book.available_copies > 0 ? "text-green-600 font-medium" : "text-red-500 font-medium"}>
                  {book.available_copies}/{book.total_copies} available
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <Modal title="Add New Book" onClose={() => setShowModal(false)}>
          <BookForm onSubmit={handleCreate} onCancel={() => setShowModal(false)} loading={saving} />
        </Modal>
      )}

      {editBook && (
        <Modal title="Edit Book" onClose={() => setEditBook(null)}>
          <BookForm initial={editBook} onSubmit={handleUpdate} onCancel={() => setEditBook(null)} loading={saving} />
        </Modal>
      )}
    </div>
  );
}
