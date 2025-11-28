// app/admin/exhibitions/page.jsx
"use client";

import { useEffect, useState } from "react";
import { DataTable } from "@/components/DataTable"; // same style as gallery
import { apiGet, apiForm, apiDelete } from "@/lib/api";
import Modal from "@/components/Modal";

export default function ExhibitionsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // form / edit state
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    title: "",
    status: "upcoming",
    startDate: "",
    endDate: "",
    description: "",
  });
  const [bannerFile, setBannerFile] = useState(null);

  // delete confirmation
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const data = await apiGet("/api/exhibitions");
      setItems(data || []);
      setError("");
    } catch (err) {
      console.error(err);
      setError("Failed to load exhibitions.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openCreateModal = () => {
    setEditing(null);
    setForm({
      title: "",
      status: "upcoming",
      startDate: "",
      endDate: "",
      description: "",
    });
    setBannerFile(null);
    setFormModalOpen(true);
  };

  const openEditModal = (row) => {
    setEditing(row);
    setForm({
      title: row.title || "",
      status: row.status || "upcoming",
      startDate: row.startDate ? row.startDate.slice(0, 10) : "",
      endDate: row.endDate ? row.endDate.slice(0, 10) : "",
      description: row.description || "",
    });
    setBannerFile(null);
    setFormModalOpen(true);
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    try {
      const fd = new FormData();

      Object.entries(form).forEach(([key, value]) => {
        if (value !== "" && value !== null && value !== undefined) {
          fd.append(key, value);
        }
      });

      if (bannerFile) {
        fd.append("bannerImage", bannerFile);
      }

      if (editing) {
        await apiForm(`/api/exhibitions/${editing._id}`, "PUT", fd);
      } else {
        await apiForm("/api/exhibitions", "POST", fd);
      }

      setFormModalOpen(false);
      setEditing(null);
      setBannerFile(null);
      await fetchData();
    } catch (err) {
      console.error(err);
      alert("Save failed: " + err.message);
    }
  };

  const openDeleteModal = (row) => {
    setItemToDelete(row);
    setDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!itemToDelete) return;
    try {
      await apiDelete(`/api/exhibitions/${itemToDelete._id}`);
      setDeleteModalOpen(false);
      setItemToDelete(null);
      await fetchData();
    } catch (err) {
      console.error(err);
      alert("Delete failed: " + err.message);
    }
  };

  const columns = [
    {
      key: "title",
      label: "Title",
    },
    {
      key: "status",
      label: "Status",
      render: (value) => {
        let color =
          value === "upcoming"
            ? "bg-emerald-100 text-emerald-700"
            : value === "in_progress"
            ? "bg-sky-100 text-sky-700"
            : "bg-slate-100 text-slate-700";
        const label =
          value === "upcoming"
            ? "Upcoming"
            : value === "in_progress"
            ? "In Progress"
            : "Finished";
        return (
          <span className={`badge ${color}`}>
            <span className="mr-1 h-1.5 w-1.5 rounded-full bg-current" />
            {label}
          </span>
        );
      },
    },
    {
      key: "startDate",
      label: "Dates",
      render: (_, row) => {
        const s = row.startDate
          ? new Date(row.startDate).toLocaleDateString()
          : "—";
        const e = row.endDate
          ? new Date(row.endDate).toLocaleDateString()
          : "—";
        return (
          <span className="text-xs text-slate-700">
            {s} <span className="text-slate-400">—</span> {e}
          </span>
        );
      },
    },
    {
      key: "description",
      label: "Description",
      render: (value) => (
        <p className="max-w-md truncate text-sm text-slate-700">
          {value || "—"}
        </p>
      ),
    },
  ];

  return (
    <div className="flex min-h-screen flex-col">
      {/* main wrapper identical to gallery */}
      <main className="flex-1 px-6 py-6 md:px-10 md:py-8">
        {/* Header – copy of gallery header, just text changed */}
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold text-slate-900 md:text-2xl">
              Manage Exhibitions
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Create, edit and manage all museum exhibitions.
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center rounded-full bg-emerald-500 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-emerald-600"
          >
            + New Exhibition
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
          onEdit={openEditModal}
          onDelete={openDeleteModal}
          enableSearch
          searchPlaceholder="Search exhibitions by title or description…"
          searchKeys={["title", "description"]}
          filters={[
            {
              key: "status",
              label: "Status",
              options: [
                { value: "all", label: "All" },
                { value: "upcoming", label: "Upcoming" },
                { value: "in_progress", label: "In Progress" },
                { value: "finished", label: "Finished" },
              ],
            },
          ]}
        />
      </main>

      {/* Modals live at root level just like gallery modals */}

      {/* Create / Edit modal */}
      <Modal
        open={formModalOpen}
        title={editing ? "Edit Exhibition" : "Create Exhibition"}
        onClose={() => {
          setFormModalOpen(false);
          setEditing(null);
          setBannerFile(null);
        }}
        primaryLabel={editing ? "Save Changes" : "Create"}
        secondaryLabel="Cancel"
        onPrimary={() => handleSubmit()}
        onSecondary={() => {
          setFormModalOpen(false);
          setEditing(null);
          setBannerFile(null);
        }}
      >
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 gap-3 md:grid-cols-2"
        >
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Title
            </label>
            <input
              type="text"
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Status
            </label>
            <select
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              <option value="upcoming">Upcoming</option>
              <option value="in_progress">In Progress</option>
              <option value="finished">Finished</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Start Date
            </label>
            <input
              type="date"
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
              value={form.startDate}
              onChange={(e) =>
                setForm({ ...form, startDate: e.target.value })
              }
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              End Date
            </label>
            <input
              type="date"
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
              value={form.endDate}
              onChange={(e) =>
                setForm({ ...form, endDate: e.target.value })
              }
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Description
            </label>
            <textarea
              rows={3}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Banner Image (optional)
            </label>
            <input
              type="file"
              accept="image/*"
              className="mt-1 block w-full text-xs text-slate-600 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-xs file:font-medium hover:file:bg-slate-200"
              onChange={(e) =>
                setBannerFile(
                  e.target.files && e.target.files[0]
                    ? e.target.files[0]
                    : null
                )
              }
            />
            {editing?.bannerImage && !bannerFile && (
              <p className="mt-1 text-[11px] text-slate-500">
                Current image will be kept if you don&apos;t select a new one.
              </p>
            )}
          </div>

          <button type="submit" className="hidden" />
        </form>
      </Modal>

      {/* Delete confirmation modal */}
      <Modal
        open={deleteModalOpen}
        title="Delete Exhibition"
        onClose={() => {
          setDeleteModalOpen(false);
          setItemToDelete(null);
        }}
        primaryLabel="Delete"
        secondaryLabel="Cancel"
        primaryDestructive
        onPrimary={confirmDelete}
      >
        <p className="text-sm text-slate-700">
          Are you sure you want to delete{" "}
          <span className="font-semibold">
            {itemToDelete?.title || "this exhibition"}
          </span>
          ? This will also remove its banner image from the server and cannot be
          undone.
        </p>
      </Modal>
    </div>
  );
}
