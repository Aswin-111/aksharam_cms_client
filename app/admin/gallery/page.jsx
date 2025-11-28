// app/admin/gallery/page.jsx
"use client";

import { useEffect, useState } from "react";
import { DataTable } from "@/components/DataTable";
import { apiGet, apiJson, apiDelete, apiForm } from "@/lib/api";  // 👈 add this
const API_BASE =
  process.env.NEXT_PUBLIC_CMS_API_BASE || "http://localhost:5000";



export default function GalleryAdminPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const [selected, setSelected] = useState(null);
  const [submitting, setSubmitting] = useState(false);
 const [toast, setToast] = useState(null);
  const showToast = (message, type = "error") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };
  const fetchItems = async () => {
    try {
      setLoading(true);
      setError("");
     const data = await apiGet("/api/gallery");
      setItems(Array.isArray(data) ? data : data.items || []);
    } catch (err) {
      console.error(err);
      setError("Failed to load gallery items.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const columns = [
    {
      key: "preview",
      label: "Preview",
      width: "120px",
      render: (_, row) => (
        <div className="flex items-center">
          <div className="h-12 w-16 overflow-hidden rounded-md bg-slate-100">
            {row.imageUrl ? (
              <img
                src={
                  row.imageUrl.startsWith("http")
                    ? row.imageUrl
                    : `${API_BASE}${row.imageUrl}`
                }
                alt={row.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-[10px] text-slate-400">
                No image
              </div>
            )}
          </div>
        </div>
      ),
    },
    {
      key: "title",
      label: "Title",
      width: "220px",
    },
    {
      key: "category",
      label: "Category",
      width: "120px",
      render: (value) => (
        <span
          className={`badge ${
            value === "Video"
              ? "bg-blue-100 text-blue-700"
              : "bg-emerald-100 text-emerald-700"
          }`}
        >
          {value || "Image"}
        </span>
      ),
    },
    {
      key: "description",
      label: "Description",
      render: (value) => (
        <p className="max-w-md truncate text-sm text-slate-700">{value}</p>
      ),
    },
  ];

  const handleCreate = () => {
    setSelected(null);
    setIsCreateOpen(true);
  };

  const handleEdit = (row) => {
    setSelected(row);
    setIsEditOpen(true);
  };

  const handleDelete = (row) => {
    setSelected(row);
    setIsDeleteOpen(true);
  };

  const submitGallery = async (values, file, isEdit) => {
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("title", values.title);
      formData.append("category", values.category);
      formData.append("description", values.description || "");

      if (file) {
        formData.append("image", file);
      }

   if (isEdit && selected?._id) {
  await apiForm(`/api/gallery/${selected._id}`, "PUT", formData);
  showToast("Gallery item updated.", "success");
} else {
  await apiForm("/api/gallery", "POST", formData);
  showToast("Gallery item created.", "success");
}


      setIsCreateOpen(false);
      setIsEditOpen(false);
      setSelected(null);
      await fetchItems();
   } catch (err) {
  console.error(err);
  // Backend duplicate-title error will come as err.message
  showToast(err.message || "Failed to save gallery item.", "error");
} finally {

      setSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!selected?._id) return;
    setSubmitting(true);
    try {
     await apiDelete(`/api/gallery/${selected._id}`);
     showToast("Gallery item deleted.", "success");

      setIsDeleteOpen(false);
      setSelected(null);
      await fetchItems();
    } catch (err) {
  console.error(err);
  showToast(err.message || "Failed to delete gallery item.", "error");
} finally {

      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <main className="flex-1 px-6 py-6 md:px-10 md:py-8">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold text-slate-900 md:text-2xl">
              Manage Gallery
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Upload and manage images and videos shown in the museum gallery.
            </p>
          </div>

          <button
            type="button"
            onClick={handleCreate}
            className="inline-flex items-center rounded-full bg-emerald-500 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-emerald-600"
          >
            + New Gallery Item
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-red-100 bg-red-50 px-4 py-2 text-sm text-red-700">
            {error}
          </div>
        )}

        <DataTable
          columns={columns}
          data={items}
          loading={loading}
          onEdit={handleEdit}
          onDelete={handleDelete}
          enableSearch
          searchPlaceholder="Search gallery by title or description…"
          searchKeys={["title", "description"]}
          filters={[
            {
              key: "category",
              label: "Category",
              options: [
                { value: "all", label: "All" },
                { value: "Image", label: "Images" },
                { value: "Video", label: "Videos" },
              ],
            },
          ]}
        />
      </main>

      {/* Create Modal */}
      {isCreateOpen && (
        <GalleryFormModal
          title="Create Gallery Item"
          confirmLabel="Create"
          onClose={() => setIsCreateOpen(false)}
          onSubmit={(values, file) => submitGallery(values, file, false)}
          submitting={submitting}
        />
      )}

      {/* Edit Modal */}
      {isEditOpen && selected && (
        <GalleryFormModal
          title="Edit Gallery Item"
          confirmLabel="Save"
          initialValues={{
            title: selected.title || "",
            category: selected.category || "Image",
            description: selected.description || "",
          }}
          existingImageUrl={selected.imageUrl}
          onClose={() => {
            setSelected(null);
            setIsEditOpen(false);
          }}
          onSubmit={(values, file) => submitGallery(values, file, true)}
          submitting={submitting}
        />
      )}

      {/* Delete Confirm Modal */}
      {isDeleteOpen && selected && (
        <ConfirmModal
          title="Delete gallery item?"
          description={`Are you sure you want to delete “${selected.title}”? This cannot be undone.`}
          confirmLabel="Delete"
          confirmTone="danger"
          onClose={() => {
            setSelected(null);
            setIsDeleteOpen(false);
          }}
          onConfirm={confirmDelete}
          loading={submitting}
        />
      )}

      

      {toast && (
        <div className="fixed bottom-4 right-4 z-[9999]">
          <div
            className={`rounded-lg px-4 py-2 text-sm shadow-lg ${
              toast.type === "success"
                ? "bg-emerald-500 text-white"
                : "bg-red-500 text-white"
            }`}
          >
            {toast.message}
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------ Gallery form modal (unchanged except small comments) ------------ */

function GalleryFormModal({
  title,
  confirmLabel,
  initialValues = {
    title: "",
    category: "Image",
    description: "",
  },
  existingImageUrl,
  onClose,
  onSubmit,
  submitting,
}) {
  const [values, setValues] = useState(initialValues);
  const [file, setFile] = useState(null);

  const handleChange = (field) => (e) => {
    setValues((v) => ({ ...v, [field]: e.target.value }));
  };

  const handleFileChange = (e) => {
    const f = e.target.files?.[0];
    setFile(f || null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!values.title.trim()) {
      alert("Title is required.");
      return;
    }
    onSubmit(values, file);
  };

  return (
    <div className="fixed inset-0 z-[9990] flex items-center justify-center bg-black/30 backdrop-blur-sm">
      <div className="w-full max-w-xl rounded-2xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 className="text-sm font-semibold text-slate-900 md:text-base">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Title
              </label>
              <input
                type="text"
                value={values.title}
                onChange={handleChange("title")}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                placeholder="Artwork title"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Category
              </label>
              <select
                value={values.category}
                onChange={handleChange("category")}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
              >
                <option value="Image">Image</option>
                <option value="Video">Video</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Media file (image / thumbnail)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="block w-full text-xs text-slate-600 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-xs file:font-medium hover:file:bg-slate-200"
              />
              {existingImageUrl && !file && (
                <p className="mt-1 text-[11px] text-slate-500">
                  Current file will be kept if you don&apos;t select a new
                  one.
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Description
            </label>
            <textarea
              value={values.description}
              onChange={handleChange("description")}
              rows={3}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
              placeholder="Short description shown in gallery."
            />
          </div>

          <div className="mt-4 flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-slate-200 px-4 py-1.5 text-sm text-slate-600 hover:bg-slate-50"
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-full bg-emerald-500 px-4 py-1.5 text-sm font-medium text-white shadow-sm transition hover:bg-emerald-600 disabled:opacity-60"
            >
              {submitting ? "Saving..." : confirmLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ------------ Confirm modal ------------ */

function ConfirmModal({
  title,
  description,
  confirmLabel = "Confirm",
  confirmTone = "primary",
  onClose,
  onConfirm,
  loading,
}) {
  const confirmClasses =
    confirmTone === "danger"
      ? "bg-red-500 hover:bg-red-600"
      : "bg-emerald-500 hover:bg-emerald-600";

  return (
    <div className="fixed inset-0 z-[9990] flex items-center justify-center bg-black/30 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-white shadow-xl">
        <div className="px-6 py-5">
          <h2 className="text-sm font-semibold text-slate-900 md:text-base">
            {title}
          </h2>
          {description && (
            <p className="mt-2 text-sm text-slate-600">{description}</p>
          )}
        </div>
        <div className="flex items-center justify-end gap-3 border-t border-slate-100 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-slate-200 px-4 py-1.5 text-sm text-slate-600 hover:bg-slate-50"
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`rounded-full px-4 py-1.5 text-sm font-medium text-white shadow-sm transition disabled:opacity-60 ${confirmClasses}`}
          >
            {loading ? "Working..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
