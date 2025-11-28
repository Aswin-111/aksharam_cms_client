// app/page.jsx
import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4">
      <h1 className="text-3xl font-semibold text-slate-900">
        Aksharam CMS Admin
      </h1>
      <p className="text-slate-600">
        Go to the admin dashboard to manage exhibitions and gallery.
      </p>
      <Link
        href="/admin/exhibitions"
        className="rounded-full bg-emerald-400 px-6 py-3 text-sm font-medium text-white shadow-sm hover:bg-emerald-500"
      >
        Open Admin
      </Link>
    </main>
  );
}
