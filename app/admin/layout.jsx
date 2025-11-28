// app/admin/layout.jsx
import Sidebar from "../../components/Sidebar";

export default function AdminLayout({ children }) {
  return (
    <div className="flex min-h-screen max-h-[100vh] overflow-hidden bg-slate-50">
      <Sidebar />
      <main className="flex-1 px-8 py-6">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
