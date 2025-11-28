// components/DataTable.jsx
"use client";

import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";

export function DataTable({
  columns,
  data,
  loading = false,
  pageSizeOptions = [5, 10, 20],
  initialPageSize = 10,
  onEdit,
  onDelete,
  // search + filters
  enableSearch = false,
  searchPlaceholder = "Search…",
  searchKeys = [], // e.g. ["title", "description"]
  filters = [], // [{ key, label, options: [{ value, label }] }]
}) {
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");

  // activeFilters: { [key]: value }
  const [activeFilters, setActiveFilters] = useState(() => {
    const init = {};
    filters.forEach((f) => {
      const def =
        f.defaultValue ??
        (f.options && f.options[0] ? f.options[0].value : "all");
      init[f.key] = def;
    });
    return init;
  });

  // ---- Filtering + search ----
  let processed = Array.isArray(data) ? data : [];

  // Apply filters
  if (filters.length) {
    filters.forEach((f) => {
      const val = activeFilters[f.key];
      if (val && val !== "all") {
        processed = processed.filter((row) => row[f.key] === val);
      }
    });
  }

  // Apply search
  if (enableSearch && searchTerm.trim() && searchKeys.length) {
    const term = searchTerm.toLowerCase();
    processed = processed.filter((row) =>
      searchKeys.some((key) => {
        const value = row[key];
        if (value === undefined || value === null) return false;
        return String(value).toLowerCase().includes(term);
      })
    );
  }

  const total = processed.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const start = (page - 1) * pageSize;
  const current = loading
    ? []
    : processed.slice(start, start + pageSize);

  const handlePrev = () => setPage((p) => Math.max(1, p - 1));
  const handleNext = () => setPage((p) => Math.min(totalPages, p + 1));

  const handlePageSizeChange = (e) => {
    const newSize = Number(e.target.value);
    setPageSize(newSize);
    setPage(1);
  };

  const handleFilterChange = (key, value) => {
    setActiveFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setPage(1);
  };

  useEffect(() => {
    setPage(1);
  }, [pageSize]);

  return (
    <div className="glass-card rounded-2xl">
      {/* Toolbar: search + filters */}
      {(enableSearch || filters.length > 0) && (
        <div className="flex flex-col gap-3 border-b border-slate-100 px-4 py-3 md:flex-row md:items-center md:justify-between">
          {enableSearch && (
            <div className="relative w-full max-w-xs">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                🔍
              </span>
              <input
                type="text"
                value={searchTerm}
                onChange={handleSearchChange}
                placeholder={searchPlaceholder}
                className="w-full rounded-full border border-slate-200 bg-white/70 px-8 py-1.5 text-xs text-slate-700 outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
              />
            </div>
          )}

          {filters.length > 0 && (
            <div className="flex flex-wrap gap-3 text-xs">
              {filters.map((f) => (
                <div key={f.key} className="flex items-center gap-2">
                  <span className="text-slate-500">{f.label}</span>
                  <select
                    value={activeFilters[f.key]}
                    onChange={(e) =>
                      handleFilterChange(f.key, e.target.value)
                    }
                    className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs text-slate-700 outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                  >
                    {f.options.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Fixed-height scrollable table */}
      <div className="max-h-[420px] overflow-y-auto overflow-x-auto">
        <table className="min-w-full border-collapse relative">
          <thead className="sticky top-0 z-10 border-b border-slate-100 bg-slate-50/70 backdrop-blur">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className="table-header-cell text-left"
                  style={{ width: col.width }}
                >
                  {col.label}
                </th>
              ))}
              <th className="table-header-cell text-right">Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              // Skeleton loader
              Array.from({ length: 6 }).map((_, idx) => (
                <tr
                  key={idx}
                  className="border-b border-slate-100 last:border-b-0"
                >
                  {columns.map((col) => (
                    <td key={col.key} className="table-cell align-middle">
                      <div className="h-4 w-24 animate-pulse rounded bg-slate-200/70" />
                    </td>
                  ))}
                  <td className="table-cell align-middle text-right">
                    <div className="ml-auto h-8 w-8 animate-pulse rounded-full bg-slate-200/80" />
                  </td>
                </tr>
              ))
            ) : current.length === 0 ? (
              // No results illustration
              <tr>
                <td
                  colSpan={columns.length + 1}
                  className="table-cell py-10"
                >
                  <div className="flex flex-col items-center justify-center text-center">
                    <div className="mb-3 text-3xl">🖼️</div>
                    <p className="text-sm font-medium text-slate-700">
                      No records found
                    </p>
                    {(enableSearch || filters.length > 0) && (
                      <p className="mt-1 max-w-xs text-xs text-slate-500">
                        Try changing the search text or filters to see more
                        results.
                      </p>
                    )}
                  </div>
                </td>
              </tr>
            ) : (
              // Normal rows
              current.map((row) => (
                <tr
                  key={row._id || row.id}
                  className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50/40"
                >
                  {columns.map((col) => (
                    <td key={col.key} className="table-cell align-middle">
                      {col.render
                        ? col.render(row[col.key], row)
                        : row[col.key]}
                    </td>
                  ))}

                  <td className="table-cell align-middle text-right">
                    <RowActions
                      onEdit={() => onEdit && onEdit(row)}
                      onDelete={() => onDelete && onDelete(row)}
                    />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination bar */}
      <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 text-xs text-slate-600">
        <div className="flex items-center gap-2">
          <span>Rows per page:</span>
          <select
            className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs"
            value={pageSize}
            onChange={handlePageSizeChange}
          >
            {pageSizeOptions.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
          <span className="ml-3">
            {total === 0
              ? "0 of 0"
              : `${start + 1}-${Math.min(
                  start + pageSize,
                  total
                )} of ${total}`}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrev}
            disabled={page === 1 || loading}
            className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs disabled:opacity-40 cursor-pointer disabled:cursor-default"
          >
            Prev
          </button>
          <span>
            Page {page} / {totalPages}
          </span>
          <button
            onClick={handleNext}
            disabled={page === totalPages || loading}
            className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs disabled:opacity-40 cursor-pointer disabled:cursor-default"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------
   RowActions - your portal-based menu from Gemini
-------------------------------------------------------- */

function RowActions({ onEdit, onDelete }) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef(null);
  const [coords, setCoords] = useState({ top: 0, left: 0 });

  const toggleMenu = () => {
    if (!open && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setCoords({
        top: rect.bottom + window.scrollY + 4,
        left: rect.right + window.scrollX - 130, // approx width
      });
    }
    setOpen((prev) => !prev);
  };

  useEffect(() => {
    if (!open) return;

    const close = (e) => {
      if (
        buttonRef.current &&
        !buttonRef.current.contains(e.target)
      ) {
        setOpen(false);
      }
    };

    const handleResizeOrScroll = () => setOpen(false);

    window.addEventListener("click", close);
    window.addEventListener("scroll", handleResizeOrScroll, {
      capture: true,
    });
    window.addEventListener("resize", handleResizeOrScroll);

    return () => {
      window.removeEventListener("click", close);
      window.removeEventListener("scroll", handleResizeOrScroll, {
        capture: true,
      });
      window.removeEventListener("resize", handleResizeOrScroll);
    };
  }, [open]);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={toggleMenu}
        className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors"
      >
        ⋮
      </button>

      {open &&
        createPortal(
          <div
            className="fixed z-[9999] w-32 rounded-lg border border-slate-100 bg-white py-1 text-xs shadow-xl animate-in fade-in zoom-in-95 duration-100"
            style={{
              top: coords.top,
              left: coords.left,
            }}
          >
            <button
              className="flex w-full items-center px-3 py-1.5 text-left text-slate-700 hover:bg-slate-50 transition-colors"
              onClick={() => {
                setOpen(false);
                onEdit && onEdit();
              }}
            >
              <span className="mr-2">✏️</span> Edit
            </button>
            <button
              className="flex w-full items-center px-3 py-1.5 text-left text-red-600 hover:bg-red-50 transition-colors"
              onClick={() => {
                setOpen(false);
                onDelete && onDelete();
              }}
            >
              <span className="mr-2">🗑</span> Delete
            </button>
          </div>,
          document.body
        )}
    </>
  );
}
