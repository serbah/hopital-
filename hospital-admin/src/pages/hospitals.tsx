import { useState } from "react";
import { MainLayout } from "@/components/layout/main-layout";
import {
  useListHospitals,
  useUpdateHospital,
  useCreateHospital,
  getListHospitalsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import {
  Edit2,
  MapPin,
  Clock,
  Phone,
  Mail,
  CheckCircle2,
  Building2,
  Save,
  X,
  Plus,
} from "lucide-react";

function Toggle({
  checked,
  onChange,
  title,
}: {
  checked: boolean;
  onChange: () => void;
  title?: string;
}) {
  return (
    <button
      onClick={onChange}
      title={title}
      className="relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none"
      style={{ background: checked ? "#2563EB" : "#d1d5db" }}
    >
      <span
        className="inline-block h-3.5 w-3.5 rounded-full bg-white shadow transition-transform"
        style={{ transform: checked ? "translateX(18px)" : "translateX(2px)" }}
      />
    </button>
  );
}

const inputCls =
  "w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 outline-none placeholder-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition-all";

const NEW_FORM_DEFAULT = {
  id: "",
  name: "",
  address: "",
  wilaya: "",
  contactEmail: "",
  contactPhone: "",
  mapUrl: "",
  openingTime: "08:00",
  closingTime: "16:30",
  active: true,
  specialties: [] as string[],
  newSpecialty: "",
};

export default function Hospitals() {
  const { data: hospitals, isLoading } = useListHospitals();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<any>({});
  const [showNewForm, setShowNewForm] = useState(false);
  const [newForm, setNewForm] = useState({ ...NEW_FORM_DEFAULT });

  const queryClient = useQueryClient();
  const { toast } = useToast();

  const createHospital = useCreateHospital({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListHospitalsQueryKey() });
        toast({ title: "Hospital created" });
        setShowNewForm(false);
        setNewForm({ ...NEW_FORM_DEFAULT });
      },
    },
  });

  const updateHospital = useUpdateHospital({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListHospitalsQueryKey() });
        toast({ title: "Hospital settings updated" });
        setEditingId(null);
      },
    },
  });

  const handleCreate = () => {
    const { newSpecialty: _, ...data } = newForm;
    if (!newForm.id.trim() || !newForm.name.trim() || !newForm.address.trim() || !newForm.wilaya.trim()) {
      toast({ title: "ID, Name, Address and Wilaya are required", variant: "destructive" });
      return;
    }
    createHospital.mutate({ data });
  };

  const handleEdit = (hospital: any) => {
    setEditingId(hospital.id);
    setEditForm({
      contactEmail: hospital.contactEmail || "",
      contactPhone: hospital.contactPhone || "",
      mapUrl: hospital.mapUrl || "",
      openingTime: hospital.openingTime || "",
      closingTime: hospital.closingTime || "",
      active: hospital.active,
      specialties: hospital.specialties || [],
      newSpecialty: "",
    });
  };

  const handleSave = (id: string) => {
    const { newSpecialty: _, ...data } = editForm;
    updateHospital.mutate({ hospitalId: id, data });
  };

  const addSpecialty = () => {
    const s = editForm.newSpecialty?.trim();
    if (!s || editForm.specialties?.includes(s)) return;
    setEditForm({
      ...editForm,
      specialties: [...(editForm.specialties || []), s],
      newSpecialty: "",
    });
  };

  const removeSpecialty = (s: string) => {
    setEditForm({ ...editForm, specialties: editForm.specialties.filter((x: string) => x !== s) });
  };

  const toggleActive = (id: string, currentActive: boolean) => {
    updateHospital.mutate({ hospitalId: id, data: { active: !currentActive } });
  };

  return (
    <MainLayout>
      <div className="space-y-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Hospitals</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              Manage hospital settings and availability across Algeria
            </p>
          </div>
          <button
            onClick={() => setShowNewForm(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors shrink-0"
          >
            <Plus className="h-4 w-4" /> New Hospital
          </button>
        </div>

        {/* Stats Bar */}
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-1.5 text-gray-500">
            <Building2 className="h-4 w-4" />
            <span>{hospitals?.length ?? 0} total hospitals</span>
          </div>
          <div className="h-4 w-px bg-gray-200" />
          <div className="flex items-center gap-1.5 text-green-600">
            <span className="h-2 w-2 rounded-full bg-green-500" />
            {hospitals?.filter((h) => h.active).length ?? 0} active
          </div>
          <div className="flex items-center gap-1.5 text-gray-400">
            <span className="h-2 w-2 rounded-full bg-gray-300" />
            {hospitals?.filter((h) => !h.active).length ?? 0} inactive
          </div>
        </div>

        {/* Grid */}
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {isLoading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="rounded-xl p-5 space-y-3 bg-white border border-gray-200 shadow-sm">
                <Skeleton className="h-5 w-3/4 bg-gray-100" />
                <Skeleton className="h-4 w-1/2 bg-gray-100" />
                <Skeleton className="h-4 w-full bg-gray-100" />
                <Skeleton className="h-4 w-2/3 bg-gray-100" />
              </div>
            ))
          ) : (
            <>
              {/* New Hospital Card */}
              {showNewForm && (
                <div className="rounded-xl flex flex-col bg-white border-2 border-dashed border-blue-300 shadow-sm">
                  <div className="p-4 pb-3 border-b border-gray-100">
                    <div className="flex items-center gap-2">
                      <div className="h-7 w-7 rounded-lg flex items-center justify-center shrink-0 bg-blue-600">
                        <Plus className="h-3.5 w-3.5 text-white" />
                      </div>
                      <h3 className="text-sm font-semibold text-gray-900">New Hospital</h3>
                    </div>
                  </div>
                  <div className="p-4 flex-1 space-y-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">ID (e.g. h7) *</label>
                      <input className={inputCls} value={newForm.id} onChange={(e) => setNewForm({ ...newForm, id: e.target.value })} />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Name *</label>
                      <input className={inputCls} value={newForm.name} onChange={(e) => setNewForm({ ...newForm, name: e.target.value })} />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Address *</label>
                      <input className={inputCls} value={newForm.address} onChange={(e) => setNewForm({ ...newForm, address: e.target.value })} />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Wilaya *</label>
                      <input className={inputCls} value={newForm.wilaya} onChange={(e) => setNewForm({ ...newForm, wilaya: e.target.value })} />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Contact Email</label>
                      <input className={inputCls} value={newForm.contactEmail} onChange={(e) => setNewForm({ ...newForm, contactEmail: e.target.value })} />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Contact Phone</label>
                      <input className={inputCls} value={newForm.contactPhone} onChange={(e) => setNewForm({ ...newForm, contactPhone: e.target.value })} />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Google Maps URL</label>
                      <input className={inputCls} placeholder="https://maps.app.goo.gl/..." value={newForm.mapUrl} onChange={(e) => setNewForm({ ...newForm, mapUrl: e.target.value })} />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-gray-500 mb-1">Opening</label>
                        <input type="time" className={inputCls} value={newForm.openingTime} onChange={(e) => setNewForm({ ...newForm, openingTime: e.target.value })} />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-500 mb-1">Closing</label>
                        <input type="time" className={inputCls} value={newForm.closingTime} onChange={(e) => setNewForm({ ...newForm, closingTime: e.target.value })} />
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-xs font-medium text-gray-500">Accepting Bookings</span>
                      <Toggle checked={newForm.active} onChange={() => setNewForm({ ...newForm, active: !newForm.active })} />
                    </div>
                    {/* Specialties Editor */}
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1.5">Specialties</label>
                      <div className="flex flex-wrap gap-1 mb-2 min-h-[28px]">
                        {newForm.specialties?.map((s: string) => (
                          <span key={s} className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 border border-blue-100">
                            {s}
                            <button type="button" onClick={() => setNewForm({ ...newForm, specialties: newForm.specialties.filter((x: string) => x !== s) })} className="hover:text-red-500 transition-colors leading-none">×</button>
                          </span>
                        ))}
                        {newForm.specialties?.length === 0 && <span className="text-[10px] text-gray-300">No specialties added</span>}
                      </div>
                      <div className="flex gap-2">
                        <input className={inputCls + " flex-1"} placeholder="Add specialty..." value={newForm.newSpecialty || ""} onChange={(e) => setNewForm({ ...newForm, newSpecialty: e.target.value })} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); const s = newForm.newSpecialty?.trim(); if (s && !newForm.specialties.includes(s)) setNewForm({ ...newForm, specialties: [...newForm.specialties, s], newSpecialty: "" }); } }} />
                        <button type="button" onClick={() => { const s = newForm.newSpecialty?.trim(); if (s && !newForm.specialties.includes(s)) setNewForm({ ...newForm, specialties: [...newForm.specialties, s], newSpecialty: "" }); }} className="px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-50 text-blue-600 border border-blue-200 hover:bg-blue-100 transition-colors whitespace-nowrap">+ Add</button>
                      </div>
                    </div>
                  </div>
                  <div className="px-4 pb-4 pt-3 border-t border-gray-100 flex gap-2 justify-end">
                    <button onClick={() => { setShowNewForm(false); setNewForm({ ...NEW_FORM_DEFAULT }); }} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-gray-200 text-gray-500 bg-white hover:bg-gray-50 transition-colors">
                      <X className="h-3.5 w-3.5" /> Cancel
                    </button>
                    <button onClick={handleCreate} disabled={createHospital.isPending} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors disabled:opacity-50">
                      <Save className="h-3.5 w-3.5" /> Create Hospital
                    </button>
                  </div>
                </div>
              )}
              {hospitals?.map((hospital) => (
                <div
                  key={hospital.id}
                  className="rounded-xl flex flex-col bg-white border border-gray-200 shadow-sm transition-all"
                  style={{ opacity: hospital.active ? 1 : 0.65 }}
                >
                {/* Card Header */}
                <div className="p-4 pb-3 border-b border-gray-100">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <div
                          className="h-7 w-7 rounded-lg flex items-center justify-center shrink-0"
                          style={{ background: hospital.active ? "#dbeafe" : "#f3f4f6" }}
                        >
                          <Building2
                            className="h-3.5 w-3.5"
                            style={{ color: hospital.active ? "#2563EB" : "#9ca3af" }}
                          />
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-sm font-semibold text-gray-900 truncate leading-tight">
                            {hospital.name}
                          </h3>
                          <div className="flex items-center gap-1 mt-0.5">
                            <MapPin className="h-3 w-3 shrink-0 text-gray-300" />
                            <span className="text-xs text-gray-400 truncate">{hospital.wilaya}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    {editingId !== hospital.id && (
                      <Toggle
                        checked={hospital.active}
                        onChange={() => toggleActive(hospital.id, hospital.active)}
                        title={hospital.active ? "Deactivate hospital" : "Activate hospital"}
                      />
                    )}
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-4 flex-1">
                  {editingId === hospital.id ? (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs font-medium text-gray-500 mb-1">Contact Email</label>
                        <input
                          className={inputCls}
                          value={editForm.contactEmail}
                          onChange={(e) => setEditForm({ ...editForm, contactEmail: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-500 mb-1">Contact Phone</label>
                        <input
                          className={inputCls}
                          value={editForm.contactPhone}
                          onChange={(e) => setEditForm({ ...editForm, contactPhone: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-500 mb-1">Google Maps URL</label>
                        <input
                          className={inputCls}
                          placeholder="https://maps.app.goo.gl/..."
                          value={editForm.mapUrl}
                          onChange={(e) => setEditForm({ ...editForm, mapUrl: e.target.value })}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-gray-500 mb-1">Opening</label>
                          <input
                            type="time"
                            className={inputCls}
                            value={editForm.openingTime}
                            onChange={(e) => setEditForm({ ...editForm, openingTime: e.target.value })}
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-500 mb-1">Closing</label>
                          <input
                            type="time"
                            className={inputCls}
                            value={editForm.closingTime}
                            onChange={(e) => setEditForm({ ...editForm, closingTime: e.target.value })}
                          />
                        </div>
                      </div>
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-xs font-medium text-gray-500">Accepting Bookings</span>
                        <Toggle
                          checked={editForm.active}
                          onChange={() => setEditForm({ ...editForm, active: !editForm.active })}
                        />
                      </div>
                      {/* Specialties Editor */}
                      <div>
                        <label className="block text-xs font-medium text-gray-500 mb-1.5">Specialties</label>
                        <div className="flex flex-wrap gap-1 mb-2 min-h-[28px]">
                          {editForm.specialties?.map((s: string) => (
                            <span
                              key={s}
                              className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 border border-blue-100"
                            >
                              {s}
                              <button
                                type="button"
                                onClick={() => removeSpecialty(s)}
                                className="hover:text-red-500 transition-colors leading-none"
                              >
                                ×
                              </button>
                            </span>
                          ))}
                          {editForm.specialties?.length === 0 && (
                            <span className="text-[10px] text-gray-300">No specialties added</span>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <input
                            className={inputCls + " flex-1"}
                            placeholder="Add specialty..."
                            value={editForm.newSpecialty || ""}
                            onChange={(e) => setEditForm({ ...editForm, newSpecialty: e.target.value })}
                            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addSpecialty(); } }}
                          />
                          <button
                            type="button"
                            onClick={addSpecialty}
                            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-50 text-blue-600 border border-blue-200 hover:bg-blue-100 transition-colors whitespace-nowrap"
                          >
                            + Add
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <Mail className="h-3.5 w-3.5 shrink-0 text-gray-300" />
                        <span className="truncate">{hospital.contactEmail || <em className="text-gray-300">Email not set</em>}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <Phone className="h-3.5 w-3.5 shrink-0 text-gray-300" />
                        <span>{hospital.contactPhone || <em className="text-gray-300">Phone not set</em>}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <Clock className="h-3.5 w-3.5 shrink-0 text-gray-300" />
                        <span>{hospital.openingTime} – {hospital.closingTime}</span>
                      </div>
                      {hospital.mapUrl ? (
                        <div className="flex items-center gap-2 text-xs">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-teal-500" />
                          <a
                            href={hospital.mapUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-teal-600 hover:underline truncate"
                          >
                            Open in Google Maps
                          </a>
                        </div>
                      ) : null}
                      {hospital.specialties?.length > 0 && (
                        <div className="pt-1">
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-300 mb-1.5">Specialties</p>
                          <div className="flex flex-wrap gap-1">
                            {hospital.specialties.slice(0, 4).map((s: string) => (
                              <span key={s} className="text-[10px] px-2 py-0.5 rounded-full bg-blue-50 text-blue-500 border border-blue-100">
                                {s}
                              </span>
                            ))}
                            {hospital.specialties.length > 4 && (
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-gray-100 text-gray-400">
                                +{hospital.specialties.length - 4}
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Card Footer */}
                <div className="px-4 pb-4 pt-3 border-t border-gray-100">
                  {editingId === hospital.id ? (
                    <div className="flex gap-2 justify-end">
                      <button
                        onClick={() => setEditingId(null)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-gray-200 text-gray-500 bg-white hover:bg-gray-50 transition-colors"
                      >
                        <X className="h-3.5 w-3.5" /> Cancel
                      </button>
                      <button
                        onClick={() => handleSave(hospital.id)}
                        disabled={updateHospital.isPending}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors disabled:opacity-50"
                      >
                        <Save className="h-3.5 w-3.5" /> Save Changes
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        {hospital.active ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5 text-green-500" />
                            <span className="text-xs font-medium text-green-600">Active</span>
                          </>
                        ) : (
                          <span className="text-xs font-medium text-gray-400">Inactive</span>
                        )}
                      </div>
                      <button
                        onClick={() => handleEdit(hospital)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-gray-200 text-gray-500 bg-white hover:bg-gray-50 transition-colors"
                      >
                        <Edit2 className="h-3 w-3" /> Edit
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
            </>
          )}
        </div>
      </div>
    </MainLayout>
  );
}
