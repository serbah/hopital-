import { useState } from "react";
import { Link, useLocation } from "wouter";
import {
  LayoutDashboard,
  CalendarDays,
  Building2,
  LogOut,
  Activity,
  ChevronRight,
  ChevronLeft,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Bookings", href: "/bookings", icon: CalendarDays },
  { name: "Hospitals", href: "/hospitals", icon: Building2 },
];

export function MainLayout({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useLocation();
  const [expanded, setExpanded] = useState(false);

  const handleSignOut = () => {
    window.sessionStorage.removeItem("sihha_admin_auth");
    setLocation("/login");
  };

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      {/* Sidebar */}
      <aside
        className="relative flex flex-col shrink-0 bg-white transition-all duration-300 ease-in-out"
        style={{
          width: expanded ? 200 : 60,
          borderRight: "1px solid #e2e8f0",
        }}
      >
        {/* Logo area */}
        <div
          className="h-14 flex items-center shrink-0 overflow-hidden"
          style={{ borderBottom: "1px solid #e2e8f0", padding: expanded ? "0 16px" : "0 14px" }}
        >
          <div
            className="h-7 w-7 rounded-lg flex items-center justify-center shrink-0"
            style={{ background: "#2563EB" }}
          >
            <Activity className="h-4 w-4 text-white" />
          </div>
          {expanded && (
            <span className="ml-2.5 font-bold text-sm text-gray-900 whitespace-nowrap overflow-hidden">
              Sihha Admin
            </span>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-3 space-y-0.5 px-2">
          {navigation.map((item) => {
            const isActive =
              location.startsWith(item.href) ||
              (item.href === "/dashboard" && location === "/");
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "flex items-center rounded-md transition-colors group",
                  expanded ? "gap-2.5 px-3 py-2" : "justify-center px-0 py-2",
                  isActive
                    ? "bg-blue-600 text-white"
                    : "text-gray-500 hover:bg-gray-100 hover:text-gray-900"
                )}
                title={!expanded ? item.name : undefined}
              >
                <item.icon className="h-4 w-4 shrink-0" />
                {expanded && (
                  <span className="text-sm font-medium whitespace-nowrap overflow-hidden">
                    {item.name}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Sign out */}
        <div className="px-2 pb-3 shrink-0" style={{ borderTop: "1px solid #e2e8f0", paddingTop: "8px" }}>
          <button
            onClick={handleSignOut}
            className={cn(
              "w-full flex items-center rounded-md text-gray-500 hover:bg-red-50 hover:text-red-600 transition-colors",
              expanded ? "gap-2.5 px-3 py-2" : "justify-center px-0 py-2"
            )}
            title={!expanded ? "Sign Out" : undefined}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {expanded && <span className="text-sm font-medium">Sign Out</span>}
          </button>
        </div>

        {/* Toggle arrow — anchored to right edge */}
        <button
          onClick={() => setExpanded((v) => !v)}
          className="absolute -right-3.5 top-1/2 -translate-y-1/2 z-10 h-7 w-7 rounded-full bg-white border border-gray-200 shadow-sm flex items-center justify-center text-gray-500 hover:text-blue-600 hover:border-blue-300 transition-colors"
          title={expanded ? "Collapse sidebar" : "Expand sidebar"}
        >
          {expanded ? (
            <ChevronLeft className="h-3.5 w-3.5" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5" />
          )}
        </button>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <main className="flex-1 overflow-y-auto">
          <div className="p-6 md:p-8 max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
