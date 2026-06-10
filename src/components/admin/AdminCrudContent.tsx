"use client";

import Link from "next/link";
import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from "react";
import { formatMoney, getStatusLabel } from "@/lib/utils";

type Field = {
  name: string;
  label: string;
  type?: "text" | "number" | "date" | "select" | "textarea" | "checkbox" | "multiselect";
  options?: { label: string; value: string }[];
};

type ResourceConfig = {
  title: string;
  endpoint: string;
  fields: Field[];
  columns: { key: string; label: string }[];
};

type HouseOption = {
  id: string;
  name: string;
  address?: string | null;
};

type AmenityOption = {
  id: string;
  name: string;
  icon?: string | null;
};

type ApiResponse<T> = {
  success: boolean;
  data?: T;
  message?: string;
};

function getValue(row: Record<string, unknown>, key: string) {
  return key.split(".").reduce<unknown>((value, part) => {
    if (value && typeof value === "object") return (value as Record<string, unknown>)[part];
    return undefined;
  }, row);
}

function formatCellValue(key: string, value: unknown) {
  if (value === null || value === undefined || value === "") return "";
  if (key === "status") return getStatusLabel(String(value));
  if (key.toLowerCase().includes("price") || key.toLowerCase().includes("rent") || key.toLowerCase().includes("amount") || key === "deposit") {
    return formatMoney(value as string | number);
  }
  if (typeof value === "boolean") return value ? "Có" : "Không";
  return String(value);
}

function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function AdminCrudContent({ config }: { config: ResourceConfig }) {
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [editing, setEditing] = useState<Record<string, unknown> | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<Record<string, string | boolean>>({});
  const [multiForm, setMultiForm] = useState<Record<string, string[]>>({});
  const [houseOptions, setHouseOptions] = useState<HouseOption[]>([]);
  const [amenityOptions, setAmenityOptions] = useState<AmenityOption[]>([]);
  const [roomImageFiles, setRoomImageFiles] = useState<File[]>([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const isRoomResource = config.endpoint === "/api/admin/rooms";

  const emptyForm = useMemo(
    () =>
      Object.fromEntries(
        config.fields
          .filter((field) => field.type !== "multiselect")
          .map((field) => [field.name, field.type === "checkbox" ? true : ""])
      ) as Record<string, string | boolean>,
    [config.fields]
  );

  const emptyMultiForm = useMemo(
    () =>
      Object.fromEntries(
        config.fields
          .filter((field) => field.type === "multiselect")
          .map((field) => [field.name, []])
      ) as Record<string, string[]>,
    [config.fields]
  );

  const roomImagePreviews = useMemo(
    () => roomImageFiles.map((file) => ({ file, url: URL.createObjectURL(file) })),
    [roomImageFiles]
  );

  async function loadRows() {
    setLoading(true);
    const response = await fetch(config.endpoint);
    const result = (await response.json()) as ApiResponse<Record<string, unknown>[]>;
    setLoading(false);
    if (result.success && result.data) setRows(result.data);
    else setError(result.message || "Không tải được dữ liệu.");
  }

  useEffect(() => {
    setForm(emptyForm);
    setMultiForm(emptyMultiForm);
    loadRows().catch(() => setError("Không tải được dữ liệu."));
  }, [config.endpoint, emptyForm, emptyMultiForm]);

  useEffect(() => {
    if (!isRoomResource) return;

    async function loadHouses() {
      const response = await fetch("/api/admin/houses");
      const result = (await response.json()) as ApiResponse<HouseOption[]>;
      if (result.success && result.data) setHouseOptions(result.data);
    }

    loadHouses().catch(() => setHouseOptions([]));
  }, [isRoomResource]);

  useEffect(() => {
    if (!isRoomResource) return;

    async function loadAmenities() {
      const response = await fetch("/api/admin/amenities");
      const result = (await response.json()) as ApiResponse<AmenityOption[]>;
      if (result.success && result.data) setAmenityOptions(result.data);
    }

    loadAmenities().catch(() => setAmenityOptions([]));
  }, [isRoomResource]);

  useEffect(() => {
    return () => {
      roomImagePreviews.forEach((preview) => URL.revokeObjectURL(preview.url));
    };
  }, [roomImagePreviews]);

  function openCreateForm() {
    setEditing(null);
    setForm(emptyForm);
    setMultiForm(emptyMultiForm);
    setRoomImageFiles([]);
    setMessage("");
    setError("");
    setShowForm(true);
  }

  function openEditForm(row: Record<string, unknown>) {
    setEditing(row);
    setForm(
      Object.fromEntries(
        config.fields
          .filter((field) => field.type !== "multiselect")
          .map((field) => [
            field.name,
            getValue(row, field.name) ?? (field.type === "checkbox" ? false : "")
          ])
      ) as Record<string, string | boolean>
    );
    setMultiForm(
      Object.fromEntries(
        config.fields
          .filter((field) => field.type === "multiselect")
          .map((field) => {
            const value = getValue(row, field.name);
            if (Array.isArray(value)) return [field.name, value.map(String)];

            const roomAmenities = getValue(row, "amenities");
            if (field.name === "amenityIds" && Array.isArray(roomAmenities)) {
              return [
                field.name,
                roomAmenities
                  .map((item) => {
                    if (!item || typeof item !== "object") return "";
                    const amenity = (item as Record<string, unknown>).amenity;
                    if (!amenity || typeof amenity !== "object") return "";
                    return String((amenity as Record<string, unknown>).id || "");
                  })
                  .filter(Boolean)
              ];
            }

            return [field.name, []];
          })
      ) as Record<string, string[]>
    );
    setRoomImageFiles([]);
    setMessage("");
    setError("");
    setShowForm(true);
  }

  function closeForm() {
    setEditing(null);
    setForm(emptyForm);
    setMultiForm(emptyMultiForm);
    setRoomImageFiles([]);
    setShowForm(false);
  }

  function chooseRoomImages(event: ChangeEvent<HTMLInputElement>) {
    setRoomImageFiles(Array.from(event.target.files ?? []));
  }

  async function uploadRoomImages(roomId: string) {
    for (const [index, file] of roomImageFiles.entries()) {
      const formData = new FormData();
      formData.set("roomId", roomId);
      formData.set("file", file);
      formData.set("altText", file.name);
      formData.set("isMain", String(index === 0));
      formData.set("sortOrder", String(index));

      const response = await fetch("/api/admin/room-images", { method: "POST", body: formData });
      const result = (await response.json()) as ApiResponse<unknown>;
      if (!result.success) throw new Error(result.message || `Upload ảnh ${file.name} thất bại.`);
    }
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setMessage("");
    setError("");

    const id = editing?.id as string | undefined;
    const response = await fetch(id ? `${config.endpoint}/${id}` : config.endpoint, {
      method: id ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, ...multiForm })
    });
    const result = (await response.json()) as ApiResponse<Record<string, unknown>>;

    if (!result.success) {
      setError(result.message || "Lưu thất bại.");
      return;
    }

    const savedRoomId = String(result.data?.id || id || "");
    if (isRoomResource && roomImageFiles.length && savedRoomId) {
      try {
        await uploadRoomImages(savedRoomId);
      } catch (uploadError) {
        setError(uploadError instanceof Error ? uploadError.message : "Upload ảnh phòng thất bại.");
        await loadRows();
        return;
      }
    }

    setMessage(isRoomResource && roomImageFiles.length ? "Đã lưu phòng và upload ảnh." : "Đã lưu dữ liệu.");
    closeForm();
    await loadRows();
  }

  async function remove(row: Record<string, unknown>) {
    if (!confirm("Xóa dữ liệu này?")) return;

    const response = await fetch(`${config.endpoint}/${row.id}`, { method: "DELETE" });
    const result = (await response.json()) as ApiResponse<unknown>;
    if (!result.success) {
      setError(result.message || "Xóa thất bại.");
      return;
    }

    setMessage("Đã xóa dữ liệu.");
    await loadRows();
  }

  function getFieldOptions(field: Field) {
    if (isRoomResource && field.name === "boardingHouseId") {
      return houseOptions.map((house) => ({
        label: `${house.name}${house.address ? ` - ${house.address}` : ""}`,
        value: house.id
      }));
    }
    if (isRoomResource && field.name === "amenityIds") {
      return amenityOptions.map((amenity) => ({
        label: amenity.name,
        value: amenity.id
      }));
    }
    return field.options;
  }

  function getFieldType(field: Field) {
    if (isRoomResource && field.name === "boardingHouseId") return "select";
    return field.type;
  }

  function updateField(name: string, value: string | boolean) {
    if (isRoomResource && name === "name" && typeof value === "string" && !editing && !form.slug) {
      setForm({ ...form, name: value, slug: slugify(value) });
      return;
    }

    setForm({ ...form, [name]: value });
  }

  function toggleMultiValue(name: string, value: string) {
    const current = multiForm[name] ?? [];
    setMultiForm({
      ...multiForm,
      [name]: current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value]
    });
  }

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b p-4">
          <h2 className="text-xl font-bold text-slate-950">{config.title}</h2>
          <button
            type="button"
            className="rounded-md bg-slate-950 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
            onClick={openCreateForm}
          >
            Thêm {config.title}
          </button>
        </div>

        {message ? <p className="mx-4 mt-4 rounded-md bg-emerald-50 p-2 text-sm text-emerald-700">{message}</p> : null}
        {error ? <p className="mx-4 mt-4 rounded-md bg-red-50 p-2 text-sm text-red-700">{error}</p> : null}
        {loading ? <p className="p-4 text-sm text-slate-600">Đang tải dữ liệu...</p> : null}
        {!loading && !rows.length ? <p className="p-4 text-sm text-slate-600">Chưa có dữ liệu.</p> : null}

        {rows.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  {config.columns.map((column) => (
                    <th key={column.key} className="px-4 py-3 font-semibold">
                      {column.label}
                    </th>
                  ))}
                  <th className="px-4 py-3">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {rows.map((row) => (
                  <tr key={String(row.id)}>
                    {config.columns.map((column) => (
                      <td key={column.key} className="px-4 py-3">
                        {formatCellValue(column.key, getValue(row, column.key))}
                      </td>
                    ))}
                    <td className="space-x-2 px-4 py-3">
                      {isRoomResource ? (
                        <Link className="rounded-md border px-3 py-1" href={`/admin/rooms/${String(row.id)}/images`}>
                          Ảnh
                        </Link>
                      ) : null}
                      <button className="rounded-md border px-3 py-1" onClick={() => openEditForm(row)}>
                        Sửa
                      </button>
                      <button className="rounded-md border border-red-200 px-3 py-1 text-red-700" onClick={() => remove(row)}>
                        Xóa
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </section>

      {showForm ? (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/40 px-4 py-8">
          <form onSubmit={submit} className="w-full max-w-5xl rounded-lg border border-slate-200 bg-white p-5 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <h2 className="text-xl font-bold text-slate-950">
                {editing ? `Sửa ${config.title}` : `Thêm ${config.title}`}
              </h2>
              <button type="button" className="rounded-md border px-3 py-1 text-sm" onClick={closeForm}>
                Đóng
              </button>
            </div>

            {error ? <p className="mt-3 rounded-md bg-red-50 p-2 text-sm text-red-700">{error}</p> : null}

            <div className="mt-4 grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
              <div className="grid gap-3 md:grid-cols-2">
                {config.fields.map((field) => {
                  const type = getFieldType(field);
                  const options = getFieldOptions(field);

                  return (
                    <label
                      key={field.name}
                      className={
                        type === "textarea" || type === "multiselect"
                          ? "block text-sm font-medium text-slate-700 md:col-span-2"
                          : "block text-sm font-medium text-slate-700"
                      }
                    >
                      {field.label}
                      {type === "textarea" ? (
                        <textarea
                          className="mt-1 w-full rounded-md border px-3 py-2"
                          rows={3}
                          value={String(form[field.name] ?? "")}
                          onChange={(event) => updateField(field.name, event.target.value)}
                        />
                      ) : type === "select" ? (
                        <select
                          className="mt-1 w-full rounded-md border px-3 py-2"
                          value={String(form[field.name] ?? "")}
                          onChange={(event) => updateField(field.name, event.target.value)}
                        >
                          <option value="">Chọn</option>
                          {options?.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      ) : type === "checkbox" ? (
                        <input
                          className="ml-3"
                          type="checkbox"
                          checked={Boolean(form[field.name])}
                          onChange={(event) => updateField(field.name, event.target.checked)}
                        />
                      ) : type === "multiselect" ? (
                        <div className="mt-2 rounded-md border border-slate-200 p-3">
                          {options?.length ? (
                            <div className="grid gap-2 sm:grid-cols-2">
                              {options.map((option) => (
                                <label key={option.value} className="flex items-center gap-2 rounded-md bg-slate-50 px-3 py-2 text-sm font-normal text-slate-700">
                                  <input
                                    type="checkbox"
                                    checked={(multiForm[field.name] ?? []).includes(option.value)}
                                    onChange={() => toggleMultiValue(field.name, option.value)}
                                  />
                                  {option.label}
                                </label>
                              ))}
                            </div>
                          ) : (
                            <p className="text-sm font-normal text-slate-500">Chưa có tiện ích. Hãy thêm tiện ích trước ở menu Tiện ích.</p>
                          )}
                        </div>
                      ) : (
                        <input
                          className="mt-1 w-full rounded-md border px-3 py-2"
                          type={type || "text"}
                          value={String(form[field.name] ?? "")}
                          onChange={(event) => updateField(field.name, event.target.value)}
                        />
                      )}
                    </label>
                  );
                })}
              </div>

              {isRoomResource ? (
                <aside className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                  <label className="block text-sm font-medium text-slate-700">
                    Ảnh phòng trọ
                    <input
                      className="mt-1 w-full rounded-md border bg-white px-3 py-2 text-sm"
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      multiple
                      onChange={chooseRoomImages}
                    />
                  </label>
                  <p className="mt-2 text-xs text-slate-500">
                    Có thể chọn nhiều ảnh. Ảnh đầu tiên là ảnh chính, các ảnh còn lại hiển thị trong gallery khách xem.
                  </p>

                  <div className="mt-4">
                    {roomImagePreviews.length ? (
                      <div className="grid grid-cols-2 gap-2">
                        {roomImagePreviews.map((preview, index) => (
                          <div key={preview.url} className="overflow-hidden rounded-md border border-slate-200 bg-white">
                            <div className="aspect-square bg-slate-100">
                              <img src={preview.url} alt={preview.file.name} className="h-full w-full object-cover" />
                            </div>
                            <p className="truncate px-2 py-1 text-xs text-slate-600">
                              {index === 0 ? "Ảnh chính - " : ""}
                              {preview.file.name}
                            </p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="flex aspect-[4/3] items-center justify-center rounded-md border border-dashed border-slate-300 bg-white px-4 text-center text-sm text-slate-500">
                        Chọn file ảnh để xem trước tại đây.
                      </div>
                    )}
                  </div>
                </aside>
              ) : null}
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button type="button" className="rounded-md border px-4 py-2 text-sm" onClick={closeForm}>
                Hủy
              </button>
              <button className="rounded-md bg-slate-950 px-4 py-2 text-sm font-semibold text-white">
                Lưu
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}

export type { ResourceConfig };
