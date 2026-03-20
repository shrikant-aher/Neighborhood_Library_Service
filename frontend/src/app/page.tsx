import Link from "next/link";
import { BookOpen, Users, ArrowLeftRight, AlertTriangle } from "lucide-react";

const cards = [
  {
    href: "/books",
    icon: BookOpen,
    title: "Books",
    description: "Browse, add, and manage the library's book collection.",
    color: "text-blue-600",
    bg: "bg-blue-50",
  },
  {
    href: "/members",
    icon: Users,
    title: "Members",
    description: "Register and manage library member accounts.",
    color: "text-green-600",
    bg: "bg-green-50",
  },
  {
    href: "/loans",
    icon: ArrowLeftRight,
    title: "Loans",
    description: "Track book borrowings, returns, and overdue items.",
    color: "text-purple-600",
    bg: "bg-purple-50",
  },
  {
    href: "/loans?status=overdue",
    icon: AlertTriangle,
    title: "Overdue",
    description: "View books that are past their return due date.",
    color: "text-red-600",
    bg: "bg-red-50",
  },
];

export default function HomePage() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Welcome to the Library</h1>
        <p className="mt-2 text-gray-500">Manage books, members, and lending operations from one place.</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map(({ href, icon: Icon, title, description, color, bg }) => (
          <Link key={href} href={href} className="card hover:shadow-md transition-shadow group">
            <div className={`w-12 h-12 rounded-xl ${bg} flex items-center justify-center mb-4`}>
              <Icon className={`w-6 h-6 ${color}`} />
            </div>
            <h2 className="text-lg font-semibold text-gray-900 mb-1 group-hover:text-blue-600 transition-colors">{title}</h2>
            <p className="text-sm text-gray-500">{description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
