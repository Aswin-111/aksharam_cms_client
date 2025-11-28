// components/Modal.jsx
"use client";

export default function Modal({
  open,
  title,
  children,
  onClose,
  primaryLabel,
  onPrimary,
  secondaryLabel,
  onSecondary,
  primaryDestructive = false
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/30 backdrop-blur-sm">
      <div className="glass-card w-full max-w-xl rounded-2xl bg-white/90">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
          <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-700"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="px-5 py-4">{children}</div>

        {/* Footer */}
        {(primaryLabel || secondaryLabel) && (
          <div className="flex justify-end gap-2 border-t border-slate-100 px-5 py-3">
            {secondaryLabel && (
              <button
                type="button"
                onClick={onSecondary || onClose}
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                {secondaryLabel}
              </button>
            )}
            {primaryLabel && (
              <button
                type="button"
                onClick={onPrimary}
                className={`rounded-full px-5 py-2 text-xs font-semibold text-white shadow-sm ${
                  primaryDestructive
                    ? "bg-red-500 hover:bg-red-600"
                    : "bg-emerald-400 hover:bg-emerald-500"
                }`}
              >
                {primaryLabel}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
