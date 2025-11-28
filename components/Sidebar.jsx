"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

const navItems = [
  { href: "/admin/exhibitions", label: "Exhibitions" },
  { href: "/admin/gallery", label: "Gallery" },
];

const TOKEN_KEY = "aksharam_web_cms_token";

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  // Hide sidebar on login page
  if (pathname === "/admin/login") {
    return null;
  }

  const handleConfirmLogout = () => {
    try {
      if (typeof window !== "undefined") {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem("aksharam_web_cms_user");
      }
    } catch (e) {
      console.error("Error clearing auth storage", e);
    }
    setShowLogoutModal(false);
    router.push("/admin/login");
  };

  return (
    <>
      <aside className="flex w-64 max-h-[100vh] flex-col border-r border-slate-200 bg-white/70 backdrop-blur-md">
        {/* Logo / Brand */}
        <div className="flex h-16 items-center gap-2 border-b border-slate-100 px-6">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand.greenSoft text-sm font-bold text-brand.green">
            <img src={"/logo.png"} alt="Logo" />
          </div>
          <div>
            <div className="text-sm font-semibold text-slate-900">
              Aksharam Web CMS
            </div>
            <div className="text-xs text-slate-500">Admin Dashboard</div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex flex-1 flex-col gap-1 px-3 py-4">
          {navItems.map((item) => {
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={[
                  "flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-emerald-400 text-white"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
                ].join(" ")}
              >
                <span className="inline-flex h-5 w-1.5 rounded-full bg-transparent" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Logout button */}
        <div className="px-3">
          <button
            onClick={() => setShowLogoutModal(true)}
            className="w-full mb-7 flex justify-center items-center py-2 text-sm font-medium text-red-500 hover:bg-red-500 hover:text-white rounded-xl transition"
          >
            Logout
          </button>
        </div>
      </aside>

      {/* Logout confirmation modal */}
      {showLogoutModal && (
        <div className="fixed inset-0 z-[9990] flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-white shadow-xl border border-slate-100">
            <div className="px-6 py-5">
              <h2 className="text-sm font-semibold text-slate-900">
                Logout?
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Are you sure you want to log out of Aksharam Web CMS?
              </p>
            </div>
            <div className="flex items-center justify-end gap-3 border-t border-slate-100 px-6 py-4">
              <button
                type="button"
                onClick={() => setShowLogoutModal(false)}
                className="rounded-full border border-slate-200 px-4 py-1.5 text-sm text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmLogout}
                className="rounded-full bg-red-500 px-4 py-1.5 text-sm font-medium text-white shadow-sm hover:bg-red-600"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
