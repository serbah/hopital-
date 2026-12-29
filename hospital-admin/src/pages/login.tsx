import { useState } from "react";
import { useLocation } from "wouter";
import { Activity, Eye, EyeOff, Lock } from "lucide-react";

const ADMIN_PASSWORD = "Admin@Sihha2024";

export default function Login() {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [, setLocation] = useLocation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    await new Promise((r) => setTimeout(r, 500));
    if (password === ADMIN_PASSWORD) {
      sessionStorage.setItem("sihha_admin_auth", "true");
      setLocation("/dashboard");
    } else {
      setError("Incorrect password. Please try again.");
    }
    setLoading(false);
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden"
      style={{
        background: "linear-gradient(160deg, hsl(218 65% 10%) 0%, hsl(220 75% 6%) 50%, hsl(218 65% 10%) 100%)",
      }}
    >
      {/* Glow */}
      <div
        className="absolute pointer-events-none"
        style={{
          top: "30%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: 480,
          height: 480,
          background: "radial-gradient(circle, hsl(221 83% 55% / 0.10) 0%, transparent 70%)",
        }}
      />

      {/* Logo */}
      <div className="flex flex-col items-center mb-8 relative z-10">
        <div
          className="h-16 w-16 rounded-2xl flex items-center justify-center mb-4"
          style={{
            background: "linear-gradient(135deg, hsl(221 83% 58%) 0%, hsl(221 83% 44%) 100%)",
            boxShadow: "0 8px 32px hsl(221 83% 55% / 0.40)",
          }}
        >
          <Activity className="h-8 w-8 text-white" />
        </div>
        <h1 className="text-3xl font-bold text-white tracking-tight">Sihha Admin</h1>
        <p className="text-sm mt-1" style={{ color: "hsl(215 20% 55%)" }}>
          Hospital Management System
        </p>
      </div>

      {/* Card */}
      <div
        className="w-full max-w-sm rounded-2xl p-6 relative z-10"
        style={{
          background: "hsl(218 50% 12% / 0.9)",
          border: "1px solid hsl(218 40% 20%)",
          boxShadow: "0 24px 64px rgba(0,0,0,0.5), inset 0 1px 0 hsl(218 40% 28% / 0.5)",
          backdropFilter: "blur(12px)",
        }}
      >
        <div className="flex items-center gap-2 mb-5">
          <Lock className="h-4 w-4" style={{ color: "hsl(221 83% 62%)" }} />
          <h2 className="text-base font-semibold text-white">Admin Access</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2" style={{ color: "hsl(215 20% 70%)" }}>
              Admin Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError(""); }}
                placeholder="Enter admin password"
                autoComplete="current-password"
                className="w-full rounded-xl px-4 py-3 text-sm pr-12 outline-none transition-all"
                style={{
                  background: "hsl(218 45% 15%)",
                  border: `1.5px solid ${error ? "hsl(0 72% 50%)" : "hsl(221 83% 55%)"}`,
                  color: "white",
                  boxShadow: error ? "0 0 0 3px hsl(0 72% 50% / 0.15)" : "0 0 0 3px hsl(221 83% 55% / 0.12)",
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = "hsl(221 83% 65%)";
                  e.currentTarget.style.boxShadow = "0 0 0 3px hsl(221 83% 55% / 0.20)";
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = error ? "hsl(0 72% 50%)" : "hsl(221 83% 55%)";
                  e.currentTarget.style.boxShadow = error ? "0 0 0 3px hsl(0 72% 50% / 0.15)" : "0 0 0 3px hsl(221 83% 55% / 0.12)";
                }}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 transition-colors"
                style={{ color: "hsl(215 20% 50%)" }}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {error && <p className="text-xs mt-1.5" style={{ color: "hsl(0 72% 62%)" }}>{error}</p>}
          </div>

          <button
            type="submit"
            disabled={loading || !password}
            className="w-full py-3 rounded-xl text-sm font-semibold text-white transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed"
            style={{
              background: loading || !password
                ? "hsl(218 40% 22%)"
                : "linear-gradient(135deg, hsl(221 83% 58%) 0%, hsl(221 83% 46%) 100%)",
              boxShadow: loading || !password ? "none" : "0 4px 16px hsl(221 83% 55% / 0.40)",
            }}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Signing in...
              </span>
            ) : (
              "Sign In to Dashboard"
            )}
          </button>
        </form>

        <p className="text-center text-xs mt-4" style={{ color: "hsl(215 20% 38%)" }}>
          Access restricted to authorized administrators only
        </p>
      </div>

      <p className="mt-8 text-xs relative z-10" style={{ color: "hsl(215 20% 32%)" }}>
        © 2024 Sihha Health System
      </p>
    </div>
  );
}
