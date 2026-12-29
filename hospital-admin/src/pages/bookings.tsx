import { useState, useRef } from "react";
import { MainLayout } from "@/components/layout/main-layout";
import {
  useListBookings,
  useCreateBooking,
  useUpdateBooking,
  useDeleteBooking,
  useSendBookingEmail,
  useListHospitals,
  getListBookingsQueryKey,
  getGetDashboardStatsQueryKey,
  getGetBookingsByDayQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { formatDate } from "@/lib/date-utils";
import {
  Search,
  MoreHorizontal,
  Check,
  X,
  Mail,
  Trash2,
  Eye,
  CalendarDays,
  Clock,
  User,
  Phone,
  Building2,
  Plus,
  AlertTriangle,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

function StatusBadge({ status }: { status: string }) {
  if (status === "confirmed") {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
        Confirmed
      </span>
    );
  }
  if (status === "cancelled") {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-600">
        Cancelled
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-600">
      Pending
    </span>
  );
}

const TIME_SLOTS = [
  "08:00", "08:30", "09:00", "09:30", "10:00", "10:30",
  "11:00", "11:30", "12:00", "12:30", "13:00", "13:30",
  "14:00", "14:30", "15:00", "15:30", "16:00", "16:30",
];

const inputCls =
  "w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 outline-none placeholder-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition-all";

function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  danger = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onCancel()}>
      <DialogContent className="max-w-sm bg-white border-gray-200">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-gray-900">
            {danger && <AlertTriangle className="h-4 w-4 text-red-500" />}
            {title}
          </DialogTitle>
          <DialogDescription className="text-gray-500">{description}</DialogDescription>
        </DialogHeader>
        <div className="flex gap-2 justify-end pt-2">
          <button
            onClick={onCancel}
            className="px-4 py-2 rounded-lg text-xs font-medium border border-gray-200 text-gray-600 bg-white hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className={`px-4 py-2 rounded-lg text-xs font-semibold text-white transition-colors ${
              danger ? "bg-red-600 hover:bg-red-700" : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function CreateBookingDialog({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
}) {
  const { data: hospitals } = useListHospitals();
  const { toast } = useToast();
  const [form, setForm] = useState({
    patientName: "",
    email: "",
    phone: "",
    date: "",
    timeSlot: "",
    hospitalId: "",
    specialty: "",
  });
  const [error, setError] = useState("");

  const selectedHospital = hospitals?.find((h) => h.id === form.hospitalId);

  const createBooking = useCreateBooking({
    mutation: {
      onSuccess: () => {
        toast({ title: "Booking created successfully" });
        onCreated();
        onClose();
        setForm({ patientName: "", email: "", phone: "", date: "", timeSlot: "", hospitalId: "", specialty: "" });
        setError("");
      },
      onError: (err: any) => {
        setError(err?.message || "Failed to create booking. Slot may already be taken.");
      },
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!selectedHospital) return;
    createBooking.mutate({ data: { ...form, hospital: selectedHospital.name } });
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg bg-white border-gray-200">
        <DialogHeader>
          <DialogTitle className="text-gray-900">New Booking</DialogTitle>
          <DialogDescription className="text-gray-500">
            Create a manual appointment booking for a patient.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-3 pt-1">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Patient Name</label>
              <input className={inputCls} value={form.patientName} placeholder="Full name" onChange={(e) => setForm({ ...form, patientName: e.target.value })} required />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Phone</label>
              <input className={inputCls} value={form.phone} placeholder="+213..." onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Email</label>
            <input className={inputCls} type="email" value={form.email} placeholder="patient@email.com" onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Date</label>
              <input className={inputCls} type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Time Slot</label>
              <select
                className={inputCls + " cursor-pointer"}
                value={form.timeSlot}
                onChange={(e) => setForm({ ...form, timeSlot: e.target.value })}
                required
              >
                <option value="" disabled>Select time</option>
                {TIME_SLOTS.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Hospital</label>
            <select
              className={inputCls + " cursor-pointer"}
              value={form.hospitalId}
              onChange={(e) => {
                const h = hospitals?.find((h) => h.id === e.target.value);
                setForm({ ...form, hospitalId: e.target.value, specialty: h?.specialties?.[0] || "" });
              }}
              required
            >
              <option value="" disabled>Select hospital</option>
              {hospitals?.filter((h) => h.active).map((h) => (
                <option key={h.id} value={h.id}>{h.name}</option>
              ))}
            </select>
          </div>
          {selectedHospital && (
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Specialty</label>
              <select
                className={inputCls + " cursor-pointer"}
                value={form.specialty}
                onChange={(e) => setForm({ ...form, specialty: e.target.value })}
                required
              >
                <option value="" disabled>Select specialty</option>
                {selectedHospital.specialties.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          )}
          {error && <p className="text-xs text-red-500">{error}</p>}
          <div className="flex gap-2 justify-end pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg text-xs font-medium border border-gray-200 text-gray-600 bg-white hover:bg-gray-50 transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={createBooking.isPending} className="px-4 py-2 rounded-lg text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors disabled:opacity-50">
              {createBooking.isPending ? "Creating..." : "Create Booking"}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function Bookings() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [hospitalFilter, setHospitalFilter] = useState<string>("all");
  const [dateFilter, setDateFilter] = useState<string>("");
  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null);
  const notesRef = useRef<HTMLTextAreaElement>(null);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
    setTimeout(() => setDebouncedSearch(e.target.value), 500);
  };

  const { data: hospitals } = useListHospitals();

  const queryParams: any = {};
  if (debouncedSearch) queryParams.search = debouncedSearch;
  if (statusFilter && statusFilter !== "all") queryParams.status = statusFilter;
  if (hospitalFilter && hospitalFilter !== "all") queryParams.hospitalId = hospitalFilter;
  if (dateFilter) queryParams.date = dateFilter;

  const { data: bookings, isLoading } = useListBookings(queryParams);

  const queryClient = useQueryClient();
  const { toast } = useToast();

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: getListBookingsQueryKey() });
    queryClient.invalidateQueries({ queryKey: getGetDashboardStatsQueryKey() });
    queryClient.invalidateQueries({ queryKey: getGetBookingsByDayQueryKey() });
  };

  const updateBooking = useUpdateBooking({
    mutation: {
      onSuccess: () => { invalidateAll(); toast({ title: "Booking updated" }); },
      onError: (err: any) => {
        toast({
          title: "Update failed",
          description: err?.message || "Failed to update booking",
          variant: "destructive",
        });
      },
    },
  });

  const deleteBooking = useDeleteBooking({
    mutation: {
      onSuccess: () => {
        invalidateAll();
        toast({ title: "Booking deleted" });
        setSelectedBooking(null);
        setConfirmDelete(null);
      },
    },
  });

  const sendEmail = useSendBookingEmail({
    mutation: {
      onSuccess: (data) => {
        queryClient.invalidateQueries({ queryKey: getListBookingsQueryKey() });
        toast({ title: "Email sent", description: data.message });
      },
      onError: (err: any) => {
        toast({
          title: "Email failed",
          description: err?.message || "Failed to send email",
          variant: "destructive",
        });
      },
    },
  });

  const handleStatusChange = (id: number, status: string) => {
    updateBooking.mutate({ id, data: { status } });
    if (selectedBooking?.id === id) setSelectedBooking({ ...selectedBooking, status });
  };
  const handleDelete = (id: number) => setConfirmDelete(id);
  const handleSendEmail = (id: number) => sendEmail.mutate({ id });

  const activeFilters = [
    statusFilter !== "all",
    hospitalFilter !== "all",
    !!dateFilter,
    !!debouncedSearch,
  ].filter(Boolean).length;

  return (
    <MainLayout>
      <div className="space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Bookings</h1>
            <p className="text-sm text-gray-500 mt-0.5">Manage patient appointments.</p>
          </div>
          <button
            onClick={() => setShowCreateDialog(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors shadow-sm"
          >
            <Plus className="h-4 w-4" />
            New Booking
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, ref or email..."
              className="w-full rounded-lg border border-gray-200 bg-white pl-9 pr-4 py-2 text-sm text-gray-900 outline-none placeholder-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition-all"
              value={search}
              onChange={handleSearchChange}
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[150px] border-gray-200 bg-white text-gray-700 text-sm">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent className="bg-white border-gray-200">
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="confirmed">Confirmed</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
          <Select value={hospitalFilter} onValueChange={setHospitalFilter}>
            <SelectTrigger className="w-[180px] border-gray-200 bg-white text-gray-700 text-sm">
              <SelectValue placeholder="All Hospitals" />
            </SelectTrigger>
            <SelectContent className="bg-white border-gray-200">
              <SelectItem value="all">All Hospitals</SelectItem>
              {hospitals?.map((h) => (
                <SelectItem key={h.id} value={h.id}>{h.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="relative">
            <CalendarDays className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
            <input
              type="date"
              className="rounded-lg border border-gray-200 bg-white pl-9 pr-3 py-2 text-sm text-gray-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition-all"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
            />
          </div>
          {activeFilters > 0 && (
            <button
              onClick={() => { setSearch(""); setDebouncedSearch(""); setStatusFilter("all"); setHospitalFilter("all"); setDateFilter(""); }}
              className="text-xs px-3 py-2 rounded-lg border border-gray-200 text-gray-500 bg-white hover:bg-gray-50 transition-colors"
            >
              Clear {activeFilters} filter{activeFilters !== 1 ? "s" : ""}
            </button>
          )}
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="border-gray-100 bg-gray-50 hover:bg-gray-50">
                <TableHead className="text-xs font-semibold text-gray-500 uppercase tracking-wide py-3">Ref</TableHead>
                <TableHead className="text-xs font-semibold text-gray-500 uppercase tracking-wide py-3">Patient</TableHead>
                <TableHead className="text-xs font-semibold text-gray-500 uppercase tracking-wide py-3">Date & Time</TableHead>
                <TableHead className="text-xs font-semibold text-gray-500 uppercase tracking-wide py-3">Hospital</TableHead>
                <TableHead className="text-xs font-semibold text-gray-500 uppercase tracking-wide py-3">Specialty</TableHead>
                <TableHead className="text-xs font-semibold text-gray-500 uppercase tracking-wide py-3">Status</TableHead>
                <TableHead className="text-xs font-semibold text-gray-500 uppercase tracking-wide py-3 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <TableRow key={i} className="border-gray-100">
                    {Array.from({ length: 7 }).map((_, j) => (
                      <TableCell key={j}><Skeleton className="h-4 w-full bg-gray-100" /></TableCell>
                    ))}
                  </TableRow>
                ))
              ) : bookings?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-16 text-gray-400">
                    <CalendarDays className="h-10 w-10 mx-auto mb-3 text-gray-300" />
                    <p className="text-sm font-medium text-gray-500">No bookings found</p>
                    <p className="text-xs mt-1">Try adjusting your search or filters</p>
                  </TableCell>
                </TableRow>
              ) : (
                bookings?.map((booking) => (
                  <TableRow
                    key={booking.id}
                    className="border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors"
                    onClick={() => setSelectedBooking(booking)}
                  >
                    <TableCell className="font-mono text-xs text-blue-600 font-medium">
                      {booking.bookingRef}
                    </TableCell>
                    <TableCell className="font-medium text-gray-900 text-sm">
                      {booking.patientName}
                    </TableCell>
                    <TableCell>
                      <div className="text-sm text-gray-900">{formatDate(booking.date)}</div>
                      <div className="text-xs text-gray-400 mt-0.5">{booking.timeSlot}</div>
                    </TableCell>
                    <TableCell className="text-sm text-gray-700">{booking.hospital}</TableCell>
                    <TableCell className="text-sm text-gray-700">{booking.specialty}</TableCell>
                    <TableCell><StatusBadge status={booking.status} /></TableCell>
                    <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg">
                            <span className="sr-only">Open menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="bg-white border-gray-200 shadow-md">
                          <DropdownMenuLabel className="text-gray-400 text-xs">Actions</DropdownMenuLabel>
                          <DropdownMenuItem className="text-gray-700 hover:bg-gray-50" onClick={() => setSelectedBooking(booking)}>
                            <Eye className="mr-2 h-4 w-4" /> View Details
                          </DropdownMenuItem>
                          <DropdownMenuSeparator className="bg-gray-100" />
                          {booking.status !== "confirmed" && (
                            <DropdownMenuItem className="text-green-700 hover:bg-green-50" onClick={() => handleStatusChange(booking.id, "confirmed")}>
                              <Check className="mr-2 h-4 w-4" /> Confirm
                            </DropdownMenuItem>
                          )}
                          {booking.status !== "cancelled" && (
                            <DropdownMenuItem className="text-orange-600 hover:bg-orange-50" onClick={() => handleStatusChange(booking.id, "cancelled")}>
                              <X className="mr-2 h-4 w-4" /> Cancel
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem className="text-blue-600 hover:bg-blue-50" onClick={() => handleSendEmail(booking.id)}>
                            <Mail className="mr-2 h-4 w-4" /> Send Email
                          </DropdownMenuItem>
                          <DropdownMenuSeparator className="bg-gray-100" />
                          <DropdownMenuItem className="text-red-600 hover:bg-red-50" onClick={() => handleDelete(booking.id)}>
                            <Trash2 className="mr-2 h-4 w-4" /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Detail Dialog */}
      <Dialog open={!!selectedBooking} onOpenChange={(open) => !open && setSelectedBooking(null)}>
        <DialogContent className="max-w-lg bg-white border-gray-200">
          <DialogHeader>
            <DialogTitle className="text-gray-900 flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-xs font-mono bg-blue-50 text-blue-600 border border-blue-100">
                {selectedBooking?.bookingRef}
              </span>
              Booking Details
            </DialogTitle>
            <DialogDescription className="text-gray-500">
              Full details and administrative controls for this booking.
            </DialogDescription>
          </DialogHeader>

          {selectedBooking && (
            <div className="space-y-4 pt-2">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg p-3 bg-gray-50 border border-gray-100">
                  <div className="flex items-center gap-1.5 mb-2">
                    <User className="h-3.5 w-3.5 text-blue-500" />
                    <span className="text-xs font-semibold uppercase tracking-wide text-gray-400">Patient</span>
                  </div>
                  <p className="text-sm font-semibold text-gray-900">{selectedBooking.patientName}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{selectedBooking.email}</p>
                  <div className="flex items-center gap-1 mt-1">
                    <Phone className="h-3 w-3 text-gray-300" />
                    <p className="text-xs text-gray-400">{selectedBooking.phone}</p>
                  </div>
                </div>
                <div className="rounded-lg p-3 bg-gray-50 border border-gray-100">
                  <div className="flex items-center gap-1.5 mb-2">
                    <CalendarDays className="h-3.5 w-3.5 text-blue-500" />
                    <span className="text-xs font-semibold uppercase tracking-wide text-gray-400">Appointment</span>
                  </div>
                  <p className="text-sm font-semibold text-gray-900">{formatDate(selectedBooking.date)}</p>
                  <div className="flex items-center gap-1 mt-0.5">
                    <Clock className="h-3 w-3 text-gray-300" />
                    <p className="text-xs text-gray-400">{selectedBooking.timeSlot}</p>
                  </div>
                  <div className="flex items-center gap-1 mt-1">
                    <Building2 className="h-3 w-3 text-gray-300" />
                    <p className="text-xs text-gray-400">{selectedBooking.hospital}</p>
                  </div>
                  <p className="text-xs text-gray-400 mt-0.5">{selectedBooking.specialty}</p>
                </div>
              </div>

              {/* Status & Actions */}
              <div className="rounded-lg p-3 bg-gray-50 border border-gray-100">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-2">
                  Status & Actions
                </p>
                <div className="flex items-center gap-2 mb-3">
                  <StatusBadge status={selectedBooking.status} />
                  {selectedBooking.emailSentAt && (
                    <span className="text-xs text-gray-400">Email: {formatDate(selectedBooking.emailSentAt)}</span>
                  )}
                </div>
                <div className="flex gap-2 flex-wrap">
                  {selectedBooking.status !== "confirmed" && (
                    <button
                      onClick={() => handleStatusChange(selectedBooking.id, "confirmed")}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-green-50 text-green-700 border border-green-200 hover:bg-green-100 transition-colors"
                    >
                      <Check className="h-3.5 w-3.5" /> Confirm
                    </button>
                  )}
                  {selectedBooking.status !== "cancelled" && (
                    <button
                      onClick={() => handleStatusChange(selectedBooking.id, "cancelled")}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-orange-50 text-orange-600 border border-orange-200 hover:bg-orange-100 transition-colors"
                    >
                      <X className="h-3.5 w-3.5" /> Cancel
                    </button>
                  )}
                  <button
                    onClick={() => handleSendEmail(selectedBooking.id)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-50 text-blue-600 border border-blue-200 hover:bg-blue-100 transition-colors"
                  >
                    <Mail className="h-3.5 w-3.5" /> Send Email
                  </button>
                  <button
                    onClick={() => handleDelete(selectedBooking.id)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                </div>
              </div>

              {/* Notes */}
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-2">Admin Notes</p>
                <Textarea
                  ref={notesRef}
                  defaultValue={selectedBooking.notes || ""}
                  placeholder="Add private notes about this booking..."
                  className="text-sm resize-none border-gray-200 bg-white text-gray-900 placeholder-gray-400 focus:border-blue-500"
                  style={{ minHeight: "80px" }}
                />
                <div className="mt-2 flex justify-end">
                  <button
                    onClick={() => {
                      if (!notesRef.current) return;
                      updateBooking.mutate({ id: selectedBooking.id, data: { notes: notesRef.current.value } });
                    }}
                    disabled={updateBooking.isPending}
                    className="px-4 py-2 rounded-lg text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors disabled:opacity-50"
                  >
                    Save Notes
                  </button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <CreateBookingDialog open={showCreateDialog} onClose={() => setShowCreateDialog(false)} onCreated={invalidateAll} />

      <ConfirmDialog
        open={confirmDelete !== null}
        title="Delete Booking"
        description="This action cannot be undone. The booking record will be permanently removed."
        confirmLabel="Delete"
        danger
        onConfirm={() => { if (confirmDelete !== null) deleteBooking.mutate({ id: confirmDelete }); }}
        onCancel={() => setConfirmDelete(null)}
      />
    </MainLayout>
  );
}
