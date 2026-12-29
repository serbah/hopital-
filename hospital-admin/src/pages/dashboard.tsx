import { MainLayout } from "@/components/layout/main-layout";
import {
  useGetDashboardStats,
  useGetBookingsByDay,
  useGetBookingsByHospital,
} from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  CalendarCheck,
  Clock,
  CheckCircle2,
  XCircle,
  Mail,
  Building,
  TrendingUp,
} from "lucide-react";
import { formatDate } from "@/lib/date-utils";

const statCards = [
  {
    key: "totalBookings" as const,
    title: "Total Bookings",
    icon: CalendarCheck,
    colorClass: "stat-card-blue",
    iconBg: "#dbeafe",
    iconColor: "#2563EB",
    valueColor: "#1e40af",
  },
  {
    key: "todayBookings" as const,
    title: "Today's Bookings",
    icon: TrendingUp,
    colorClass: "stat-card-teal",
    iconBg: "#ccfbf1",
    iconColor: "#0d9488",
    valueColor: "#0f766e",
  },
  {
    key: "pendingBookings" as const,
    title: "Pending",
    icon: Clock,
    colorClass: "stat-card-amber",
    iconBg: "#fef3c7",
    iconColor: "#d97706",
    valueColor: "#92400e",
  },
  {
    key: "confirmedBookings" as const,
    title: "Confirmed",
    icon: CheckCircle2,
    colorClass: "stat-card-emerald",
    iconBg: "#dcfce7",
    iconColor: "#16a34a",
    valueColor: "#14532d",
  },
  {
    key: "cancelledBookings" as const,
    title: "Cancelled",
    icon: XCircle,
    colorClass: "stat-card-red",
    iconBg: "#fee2e2",
    iconColor: "#dc2626",
    valueColor: "#7f1d1d",
  },
  {
    key: "emailsSent" as const,
    title: "Emails Sent",
    icon: Mail,
    colorClass: "stat-card-purple",
    iconBg: "#f3e8ff",
    iconColor: "#9333ea",
    valueColor: "#581c87",
  },
  {
    key: "activeHospitals" as const,
    title: "Active Hospitals",
    icon: Building,
    colorClass: "stat-card-indigo",
    iconBg: "#e0e7ff",
    iconColor: "#4f46e5",
    valueColor: "#312e81",
  },
];

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats();
  const { data: dailyBookings, isLoading: dailyLoading } = useGetBookingsByDay();
  const { data: hospitalBookings, isLoading: hospitalLoading } = useGetBookingsByHospital();

  const formattedDaily =
    dailyBookings?.map((d) => ({
      ...d,
      formattedDate: formatDate(d.date),
    })) || [];

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">
            Overview of Algeria Health appointments and operations
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
          {statCards.map((card) => (
            <div key={card.title} className={`rounded-xl p-4 border ${card.colorClass}`}>
              {statsLoading ? (
                <div className="space-y-2">
                  <Skeleton className="h-3 w-20 bg-gray-200" />
                  <Skeleton className="h-8 w-16 bg-gray-200" />
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-medium text-gray-500">{card.title}</span>
                    <div
                      className="h-7 w-7 rounded-lg flex items-center justify-center"
                      style={{ background: card.iconBg }}
                    >
                      <card.icon className="h-3.5 w-3.5" style={{ color: card.iconColor }} />
                    </div>
                  </div>
                  <div className="text-3xl font-bold" style={{ color: card.valueColor }}>
                    {stats?.[card.key] ?? 0}
                  </div>
                </>
              )}
            </div>
          ))}
        </div>

        {/* Charts */}
        <div className="grid gap-4 md:grid-cols-2">
          {/* Line Chart */}
          <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
            <div className="mb-4">
              <h3 className="text-sm font-semibold text-gray-900">Bookings — Last 14 Days</h3>
              <p className="text-xs text-gray-400 mt-0.5">Daily appointment trend</p>
            </div>
            {dailyLoading ? (
              <Skeleton className="w-full h-[240px] rounded-lg bg-gray-100" />
            ) : (
              <ResponsiveContainer width="100%" height={240}>
                <AreaChart
                  data={formattedDaily}
                  margin={{ top: 5, right: 10, bottom: 0, left: -10 }}
                >
                  <defs>
                    <linearGradient id="bookingGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563EB" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis
                    dataKey="formattedDate"
                    tick={{ fontSize: 11, fill: "#94a3b8" }}
                    tickMargin={8}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: "#94a3b8" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "#fff",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                      color: "#111827",
                      fontSize: "12px",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                    }}
                    cursor={{ stroke: "#2563EB", strokeWidth: 1, strokeDasharray: "4 2" }}
                  />
                  <Area
                    type="monotone"
                    dataKey="count"
                    stroke="#2563EB"
                    strokeWidth={2}
                    fill="url(#bookingGrad)"
                    dot={{ r: 3, fill: "#2563EB", strokeWidth: 0 }}
                    activeDot={{ r: 5, fill: "#1d4ed8", strokeWidth: 0 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Bar Chart */}
          <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
            <div className="mb-4">
              <h3 className="text-sm font-semibold text-gray-900">Bookings by Hospital</h3>
              <p className="text-xs text-gray-400 mt-0.5">Distribution across facilities</p>
            </div>
            {hospitalLoading ? (
              <Skeleton className="w-full h-[240px] rounded-lg bg-gray-100" />
            ) : (
              <ResponsiveContainer width="100%" height={240}>
                <BarChart
                  data={hospitalBookings}
                  margin={{ top: 5, right: 10, bottom: 0, left: -10 }}
                  layout="vertical"
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                  <XAxis
                    type="number"
                    tick={{ fontSize: 11, fill: "#94a3b8" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    dataKey="hospital"
                    type="category"
                    width={110}
                    tick={{ fontSize: 10, fill: "#64748b" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "#fff",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                      color: "#111827",
                      fontSize: "12px",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                    }}
                    cursor={{ fill: "rgba(37,99,235,0.05)" }}
                  />
                  <Bar
                    dataKey="count"
                    fill="#2563EB"
                    radius={[0, 4, 4, 0]}
                    barSize={14}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
