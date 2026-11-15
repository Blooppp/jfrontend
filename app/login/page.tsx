
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiClient } from "@/lib/api";
import { setTokens } from "@/lib/auth";

function PokeBallLogo() {
  return (
    <svg viewBox="0 0 48 48" fill="none" className="h-9 w-9">
      <circle cx="24" cy="24" r="21" fill="#F5F5F5" />
      <path d="M3 24a21 21 0 0 1 42 0H3Z" fill="#E84145" />
      <path d="M3 24h42" stroke="#17191F" strokeWidth="3.5" />
      <circle cx="24" cy="24" r="7" fill="#F5F5F5" stroke="#17191F" strokeWidth="3.5" />
      <circle cx="24" cy="24" r="3" fill="#D9D9D9" />
      <circle cx="24" cy="24" r="21" stroke="#17191F" strokeWidth="2" />
    </svg>
  );
}

function EyeIcon({ visible }: { visible: boolean }) {
  return visible ? (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
      <path d="M3 3l18 18" />
      <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
      <path d="M9.9 5.2A10.7 10.7 0 0 1 12 5c5 0 9 5 9 7a9.7 9.7 0 0 1-2.1 3.1" />
      <path d="M6.2 6.2C4.2 7.5 3 10 3 12c0 2 4 7 9 7 1.2 0 2.3-.3 3.3-.8" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-[17px] w-[17px]">
      <circle cx="12" cy="8" r="4" />
      <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-[17px] w-[17px]">
      <rect x="4" y="10" width="16" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 1 1 8 0v3" />
    </svg>
  );
}

export default function LoginPage() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const data = await apiClient<{
        accessToken?: string;
        refreshToken?: string;
        error?: string;
      }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({
          username: username.trim(),
          password,
        }),
      });

      if (!data.accessToken) {
        throw new Error(data.error || "Invalid username or password.");
      }

      setTokens(data.accessToken, data.refreshToken, rememberMe);
      setMessage("Login successful! Welcome, Trainer!");
      router.push("/dashboard");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to connect to the server. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden bg-[#10131B] text-white selection:bg-yellow-300 selection:text-black">

      {/* Background decoration */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-[20%] h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-yellow-400/[0.055] blur-[130px]" />
        <div className="absolute -left-32 bottom-0 h-80 w-80 rounded-full bg-red-500/[0.045] blur-[110px]" />
        <div className="absolute -right-32 top-10 h-80 w-80 rounded-full bg-blue-500/[0.045] blur-[110px]" />

        <div className="absolute -right-44 top-1/2 hidden h-[570px] w-[570px] -translate-y-1/2 rounded-full border-[2px] border-white/[0.025] lg:block">
          <div className="absolute left-0 top-1/2 h-[2px] w-full bg-white/[0.025]" />
          <div className="absolute left-1/2 top-1/2 h-32 w-32 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white/[0.025]" />
        </div>

        <div className="absolute -left-48 top-24 hidden h-[430px] w-[430px] rounded-full border border-white/[0.025] lg:block" />
      </div>

      {/* Navigation */}
      <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-6 sm:px-10">
        <Link href="/login" className="flex items-center gap-3">
          <PokeBallLogo />
          <div>
            <div className="text-[15px] font-black tracking-[0.13em]">
              POKÉ<span className="text-yellow-400">PORTAL</span>
            </div>
            <div className="mt-0.5 text-[9px] font-semibold tracking-[0.23em] text-gray-500">
              TRAINER COMMUNITY
            </div>
          </div>
        </Link>

        <div className="hidden items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.025] px-4 py-2 sm:flex">
          <span className="h-1.5 w-1.5 rounded-full bg-green-400 shadow-[0_0_8px_#4ade80]" />
          <span className="text-[10px] font-semibold tracking-[0.12em] text-gray-400">
            TRAINER PORTAL ONLINE
          </span>
        </div>

        <div className="text-[10px] font-bold tracking-[0.18em] text-gray-500">
          NO. 025
        </div>
      </header>

      {/* Main section */}
      <section className="relative z-10 flex flex-1 flex-col items-center justify-center px-5 pb-10 pt-4">

        {/* Intro */}
        <div className="mb-2 text-center">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-yellow-400/20 bg-yellow-400/[0.07] px-3 py-1.5">
            <span className="text-[10px]">⚡</span>
            <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-yellow-300">
              A new adventure awaits
            </span>
          </div>

          <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
            Welcome, <span className="text-yellow-400">Trainer!</span>
          </h1>

          <p className="mt-2 text-sm text-gray-400">
            Your Pokémon journey starts right here.
          </p>
        </div>

        {/* Pikachu showcase */}
        <div className="relative flex h-[205px] w-full max-w-[390px] items-center justify-center">
          <div className="absolute bottom-5 h-24 w-56 rounded-full bg-yellow-400/15 blur-[55px]" />

          <div className="absolute left-2 top-12 hidden rounded-xl border border-white/10 bg-[#1A1F2A]/90 px-3 py-2 shadow-xl sm:block">
            <div className="text-[8px] font-bold tracking-[0.18em] text-gray-500">
              POKÉDEX ENTRY
            </div>
            <div className="mt-1 text-xs font-bold text-white">
              #025 Pikachu
            </div>
          </div>

          <div className="absolute right-1 top-16 hidden rounded-xl border border-yellow-400/20 bg-[#211F17]/90 px-3 py-2 shadow-xl sm:block">
            <div className="text-[8px] font-bold tracking-[0.18em] text-yellow-500/70">
              POKÉMON TYPE
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-xs font-bold text-yellow-200">
              <span>⚡</span> ELECTRIC
            </div>
          </div>

          <img
            src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png"
            alt="Pikachu, the Electric Mouse Pokémon"
            className="relative z-10 h-[190px] w-[190px] object-contain drop-shadow-[0_12px_28px_rgba(250,204,21,0.22)]"
          />

          <span className="absolute left-[22%] top-8 text-xl text-yellow-300/80">✦</span>
          <span className="absolute right-[23%] bottom-9 text-sm text-yellow-300/70">✧</span>
          <span className="absolute left-[30%] bottom-5 text-xs text-yellow-300/50">✧</span>
        </div>

        {/* Login panel */}
        <div className="w-full max-w-[430px]">
          <div className="overflow-hidden rounded-[22px] border border-white/[0.09] bg-[#1A1D26] shadow-[0_28px_90px_rgba(0,0,0,0.42)]">

            {/* Card heading */}
            <div className="border-b border-white/[0.07] px-7 pb-5 pt-6 sm:px-8">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-yellow-400">
                    Trainer identification
                  </p>
                  <h2 className="mt-1.5 text-xl font-bold tracking-tight">
                    Sign in to your account
                  </h2>
                </div>

                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.035]">
                  <PokeBallLogo />
                </div>
              </div>

              <p className="mt-2 text-xs text-gray-500">
                Enter your credentials to access your trainer profile.
              </p>
            </div>

            {/* Login form */}
            <div className="px-7 py-6 sm:px-8">
              <form onSubmit={handleLogin} className="space-y-5">

                {/* Username */}
                <div>
                  <label htmlFor="username" className="mb-2 block text-[11px] font-semibold tracking-wide text-gray-300">
                    Username
                  </label>

                  <div className="flex items-center rounded-xl border border-white/[0.09] bg-[#11141B] transition focus-within:border-yellow-400/60 focus-within:ring-2 focus-within:ring-yellow-400/[0.08]">
                    <div className="pl-4 text-gray-500">
                      <UserIcon />
                    </div>

                    <input
                      id="username"
                      name="username"
                      type="text"
                      autoComplete="username"
                      required
                      value={username}
                      onChange={(event) => setUsername(event.target.value)}
                      placeholder="Enter your username"
                      className="w-full bg-transparent px-3.5 py-3.5 text-sm text-white outline-none placeholder:text-gray-600"
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <label htmlFor="password" className="text-[11px] font-semibold tracking-wide text-gray-300">
                      Password
                    </label>

                    <button
                      type="button"
                      onClick={() => setMessage("Password recovery is not connected yet.")}
                      className="text-[10px] font-semibold text-yellow-400 transition hover:text-yellow-300"
                    >
                      Forgot password?
                    </button>
                  </div>

                  <div className="flex items-center rounded-xl border border-white/[0.09] bg-[#11141B] transition focus-within:border-yellow-400/60 focus-within:ring-2 focus-within:ring-yellow-400/[0.08]">
                    <div className="pl-4 text-gray-500">
                      <LockIcon />
                    </div>

                    <input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder="Enter your password"
                      className="w-full min-w-0 bg-transparent px-3.5 py-3.5 text-sm text-white outline-none placeholder:text-gray-600"
                    />

                    <button
                      type="button"
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => setShowPassword((previous) => !previous)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      aria-pressed={showPassword}
                      className="mr-4 flex shrink-0 cursor-pointer items-center justify-center text-gray-500 transition hover:text-yellow-300"
                    >
                      <EyeIcon visible={showPassword} />
                    </button>
                  </div>
                </div>

                {/* Remember me */}
                <div className="flex items-center justify-between pt-0.5">
                  <label className="flex cursor-pointer items-center gap-2 text-[11px] text-gray-400">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(event) => setRememberMe(event.target.checked)}
                      className="h-3.5 w-3.5 accent-yellow-400"
                    />
                    Remember me
                  </label>

                  <span className="text-[9px] font-semibold tracking-[0.12em] text-gray-600">
                    TRAINER ID REQUIRED
                  </span>
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={loading}
                  className="group flex w-full items-center justify-center gap-2 rounded-xl bg-yellow-400 py-3.5 text-xs font-extrabold uppercase tracking-[0.13em] text-[#171717] shadow-[0_5px_18px_rgba(250,204,21,0.12)] transition duration-200 hover:-translate-y-0.5 hover:bg-yellow-300 hover:shadow-[0_8px_25px_rgba(250,204,21,0.2)] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Authenticating..." : "Enter PokéPortal"}
                  {!loading && (
                    <span className="text-base transition-transform group-hover:translate-x-1">→</span>
                  )}
                </button>

                {message && (
                  <p
                    role="status"
                    className="rounded-lg border border-yellow-400/20 bg-yellow-400/[0.06] p-3 text-center text-xs leading-relaxed text-yellow-200"
                  >
                    {message}
                  </p>
                )}
              </form>

              {/* Divider */}
              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-white/[0.07]" />
                <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-gray-600">
                  Not registered yet?
                </span>
                <div className="h-px flex-1 bg-white/[0.07]" />
              </div>

              {/* Register */}
              <Link
                href="/register"
                className="block w-full rounded-xl border border-white/[0.11] bg-white/[0.025] py-3 text-center text-xs font-semibold text-gray-300 transition hover:border-yellow-400/40 hover:bg-yellow-400/[0.045] hover:text-yellow-300"
              >
                Create Trainer Account
              </Link>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-center gap-2">
            <span className="h-px w-8 bg-white/10" />
            <span className="text-[9px] font-medium tracking-[0.17em] text-gray-600">
              CATCH YOUR NEXT ADVENTURE
            </span>
            <span className="h-px w-8 bg-white/10" />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-3 px-6 pb-6 text-center sm:flex-row sm:px-10 sm:text-left">
        <p className="text-[9px] tracking-wide text-gray-600">
          © 2026 POKÉPORTAL · UNOFFICIAL FAN PROJECT
        </p>

        <div className="flex items-center gap-4 text-[9px] font-medium tracking-wide text-gray-600">
          <span>BUILT FOR TRAINERS</span>
          <span className="text-yellow-500">⚡</span>
          <span>POKÉMON WORLD</span>
        </div>
      </footer>
    </main>
  );
}
