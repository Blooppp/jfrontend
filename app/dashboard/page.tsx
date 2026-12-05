// app/dashboard/page.tsx
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import { useRouter } from "next/navigation";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { ApiError, apiClient } from "@/lib/api";
import { clearTokens } from "@/lib/auth";
import { CONFIG } from "@/lib/config";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

interface Trainer {
  trainer_id: number;
  trainer_name: string;
  region: string;
  badge_count: number;
}

// The delete route returns `true`/`false` in the current backend and
// `{ deleted: true }` after the backend update. Both are handled.
type DeleteResponse = boolean | { deleted?: boolean };

const REGIONS = [
  "Kanto",
  "Johto",
  "Hoenn",
  "Sinnoh",
  "Unova",
  "Kalos",
  "Alola",
  "Galar",
  "Paldea",
];

/* ------------------------------------------------------------------ */
/* Small UI helpers                                                    */
/* ------------------------------------------------------------------ */

const ICONS = {
  plus: "M12 5v14M5 12h14",
  refresh: "M20 12a8 8 0 1 1-2.6-5.9M20 4v5h-5",
  pencil: "M4 20h4L19 9l-4-4L4 16v4ZM13.5 6.5l4 4",
  trash: "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3",
  eye: "M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7ZM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z",
  logout: "M15 4h4v16h-4M10 8l-4 4 4 4M6 12h11",
  x: "M6 6l12 12M18 6L6 18",
  search: "M11 18a7 7 0 1 1 0-14 7 7 0 0 1 0 14ZM20 20l-4-4",
} as const;

function Icon({
  name,
  className = "h-4 w-4",
}: {
  name: keyof typeof ICONS;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d={ICONS[name]} />
    </svg>
  );
}

function PokeBallLogo() {
  return (
    <svg viewBox="0 0 48 48" fill="none" className="h-9 w-9" aria-hidden="true">
      <circle cx="24" cy="24" r="21" fill="#F5F5F5" />
      <path d="M3 24a21 21 0 0 1 42 0H3Z" fill="#E84145" />
      <path d="M3 24h42" stroke="#17191F" strokeWidth="3.5" />
      <circle cx="24" cy="24" r="7" fill="#F5F5F5" stroke="#17191F" strokeWidth="3.5" />
      <circle cx="24" cy="24" r="3" fill="#D9D9D9" />
      <circle cx="24" cy="24" r="21" stroke="#17191F" strokeWidth="2" />
    </svg>
  );
}

const inputClass =
  "w-full rounded-xl border border-white/[0.09] bg-[#11141B] px-3.5 py-3 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-yellow-400/60 focus:ring-2 focus:ring-yellow-400/[0.08]";

const ghostButton =
  "inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/[0.11] bg-white/[0.025] px-3 py-2 text-xs font-semibold text-gray-300 transition hover:border-yellow-400/40 hover:bg-yellow-400/[0.045] hover:text-yellow-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-yellow-400 disabled:cursor-not-allowed disabled:opacity-60";

const primaryButton =
  "inline-flex items-center justify-center gap-1.5 rounded-xl bg-yellow-400 px-4 py-2.5 text-xs font-extrabold text-[#171717] transition hover:bg-yellow-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-300 disabled:cursor-not-allowed disabled:opacity-60";

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function DashboardPage() {
  const router = useRouter();
  const { isChecking } = useAuthGuard({ requireAuth: true });

  // Data
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [selected, setSelected] = useState<Trainer | null>(null);
  const [search, setSearch] = useState("");

  // Status
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Create / update form (shared)
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [trainerName, setTrainerName] = useState("");
  const [region, setRegion] = useState("");
  const [badgeCount, setBadgeCount] = useState("0");

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState<Trainer | null>(null);

  /* ---------------------------- helpers --------------------------- */

  // Expired or missing token: clear it and go back to login.
  const handleError = useCallback(
    (err: unknown, fallback: string) => {
      if (err instanceof ApiError && err.status === 401) {
        clearTokens();
        router.replace(CONFIG.ROUTES.LOGIN);
        return;
      }
      setError(err instanceof Error && err.message ? err.message : fallback);
    },
    [router]
  );

  const clearMessages = () => {
    setError("");
    setSuccess("");
  };

  /* ------------------------ GET (all trainers) -------------------- */

  const fetchTrainers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await apiClient<Trainer[]>(CONFIG.ENDPOINTS.TRAINERS, {
        method: "GET",
        requiresAuth: true,
      });
      setTrainers(Array.isArray(data) ? data : []);
    } catch (err) {
      handleError(err, "Failed to load trainers.");
    } finally {
      setLoading(false);
    }
  }, [handleError]);

  useEffect(() => {
    if (!isChecking) fetchTrainers();
  }, [isChecking, fetchTrainers]);

  /* ------------------------ GET (one trainer) --------------------- */

  const handleView = async (trainerId: number) => {
    clearMessages();
    try {
      const data = await apiClient<Trainer>(
        `${CONFIG.ENDPOINTS.TRAINERS}/${trainerId}`,
        { method: "GET", requiresAuth: true }
      );
      // The backend returns an empty body when the id does not exist.
      if (!data || data.trainer_id === undefined) {
        setError(`Trainer #${trainerId} was not found. Refresh the list.`);
        return;
      }
      setIsFormOpen(false);
      setSelected(data);
    } catch (err) {
      handleError(err, "Failed to load trainer details.");
    }
  };

  /* ---------------------------- form state ------------------------ */

  const resetForm = () => {
    setEditingId(null);
    setTrainerName("");
    setRegion("");
    setBadgeCount("0");
  };

  const openCreateForm = () => {
    resetForm();
    setSelected(null);
    clearMessages();
    setIsFormOpen(true);
  };

  const openEditForm = (trainer: Trainer) => {
    setEditingId(trainer.trainer_id);
    setTrainerName(trainer.trainer_name);
    setRegion(trainer.region);
    setBadgeCount(String(trainer.badge_count ?? 0));
    setSelected(null);
    clearMessages();
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    resetForm();
  };

  /* ------------------ POST (create) and PUT (update) -------------- */

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    clearMessages();

    const name = trainerName.trim();
    const regionValue = region.trim();
    const badges = Number(badgeCount);

    if (!name) return setError("Enter the trainer's name.");
    if (!regionValue) return setError("Enter the trainer's region.");
    if (!Number.isInteger(badges) || badges < 0) {
      return setError("Badge count must be a whole number, 0 or higher.");
    }

    const payload = JSON.stringify({
      trainer_name: name,
      region: regionValue,
      badge_count: badges,
    });

    setSubmitting(true);
    try {
      if (editingId !== null) {
        // UPDATE: PUT /trainers/:id
        await apiClient(`${CONFIG.ENDPOINTS.TRAINERS}/${editingId}`, {
          method: "PUT",
          requiresAuth: true,
          body: payload,
        });
        setSuccess(`Trainer #${editingId} updated.`);
      } else {
        // CREATE: POST /trainers
        await apiClient(CONFIG.ENDPOINTS.TRAINERS, {
          method: "POST",
          requiresAuth: true,
          body: payload,
        });
        setSuccess(`${name} added to the trainer list.`);
      }
      closeForm();
      await fetchTrainers();
    } catch (err) {
      handleError(err, "Could not save the trainer.");
    } finally {
      setSubmitting(false);
    }
  };

  /* ---------------------------- DELETE ---------------------------- */

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    clearMessages();
    setDeleting(true);

    try {
      const result = await apiClient<DeleteResponse>(
        `${CONFIG.ENDPOINTS.TRAINERS}/${target.trainer_id}`,
        { method: "DELETE", requiresAuth: true }
      );

      const deleted =
        typeof result === "boolean" ? result : result?.deleted !== false;

      if (!deleted) {
        setError(`Trainer #${target.trainer_id} was already removed.`);
      } else {
        if (selected?.trainer_id === target.trainer_id) setSelected(null);
        setSuccess(`${target.trainer_name} deleted.`);
      }
      setDeleteTarget(null);
      await fetchTrainers();
    } catch (err) {
      setDeleteTarget(null);
      // A trainer with Pokémon or battles cannot be removed (foreign keys).
      if (err instanceof ApiError && (err.status === 409 || err.status === 500)) {
        setError(
          `${target.trainer_name} still has Pokémon or battles linked to them. Delete those first, then try again.`
        );
      } else {
        handleError(err, "Failed to delete the trainer.");
      }
    } finally {
      setDeleting(false);
    }
  };

  /* ------------------------- other actions ------------------------ */

  const handleLogout = () => {
    clearTokens();
    router.push(CONFIG.ROUTES.LOGIN);
  };

  // Close dialogs with Escape.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (deleteTarget && !deleting) setDeleteTarget(null);
      else if (isFormOpen && !submitting) closeForm();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deleteTarget, deleting, isFormOpen, submitting]);

  /* ---------------------------- derived --------------------------- */

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return trainers;
    return trainers.filter(
      (t) =>
        t.trainer_name.toLowerCase().includes(q) ||
        t.region.toLowerCase().includes(q)
    );
  }, [trainers, search]);

  const totalBadges = useMemo(
    () => trainers.reduce((sum, t) => sum + (Number(t.badge_count) || 0), 0),
    [trainers]
  );
  const regionCount = useMemo(
    () => new Set(trainers.map((t) => t.region.trim().toLowerCase())).size,
    [trainers]
  );

  /* ----------------------------- render --------------------------- */

  if (isChecking) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#10131B]">
        <p className="text-sm text-gray-500">Checking your session...</p>
      </main>
    );
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#10131B] text-white selection:bg-yellow-300 selection:text-black">
      {/* Background glow */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute left-1/2 top-[-120px] h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-yellow-400/[0.05] blur-[130px]" />
        <div className="absolute -right-32 top-40 h-80 w-80 rounded-full bg-blue-500/[0.04] blur-[110px]" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-5xl px-5 py-6 sm:px-8">
        {/* Header */}
        <header className="flex items-center justify-between gap-4 border-b border-white/[0.07] pb-5">
          <div className="flex items-center gap-3">
            <PokeBallLogo />
            <div>
              <h1 className="text-lg font-black tracking-tight">
                Poké<span className="text-yellow-400">Portal</span>
              </h1>
              <p className="text-xs text-gray-500">Trainer management</p>
            </div>
          </div>
          <button type="button" onClick={handleLogout} className={ghostButton}>
            <Icon name="logout" />
            Log out
          </button>
        </header>

        {/* Summary */}
        <section className="mt-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-black tracking-tight sm:text-3xl">
              Your trainers
            </h2>
            <p className="mt-1 text-sm text-gray-400">
              Add, review, edit and remove trainer profiles.
            </p>
          </div>
          <dl className="flex gap-6 text-sm">
            <div>
              <dt className="text-xs text-gray-500">Trainers</dt>
              <dd className="text-xl font-bold text-yellow-300">{trainers.length}</dd>
            </div>
            <div>
              <dt className="text-xs text-gray-500">Regions</dt>
              <dd className="text-xl font-bold">{regionCount}</dd>
            </div>
            <div>
              <dt className="text-xs text-gray-500">Badges earned</dt>
              <dd className="text-xl font-bold">{totalBadges}</dd>
            </div>
          </dl>
        </section>

        {/* Messages */}
        <div className="mt-5 space-y-3" aria-live="polite">
          {error && (
            <p role="alert" className="rounded-lg border border-red-400/20 bg-red-400/[0.06] p-3 text-sm leading-relaxed text-red-300">
              {error}
            </p>
          )}
          {success && (
            <p role="status" className="rounded-lg border border-emerald-400/20 bg-emerald-400/[0.06] p-3 text-sm leading-relaxed text-emerald-300">
              {success}
            </p>
          )}
        </div>

        {/* CREATE / UPDATE form */}
        {isFormOpen && (
          <section
            aria-labelledby="form-title"
            className="mt-5 overflow-hidden rounded-[22px] border border-white/[0.09] bg-[#1A1D26] shadow-[0_28px_90px_rgba(0,0,0,0.42)]"
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/[0.07] px-6 py-5">
              <div>
                <h3 id="form-title" className="text-lg font-bold tracking-tight">
                  {editingId !== null ? `Edit trainer #${editingId}` : "Add a trainer"}
                </h3>
                <p className="mt-1 text-xs text-gray-500">
                  {editingId !== null
                    ? "Change the details below, then save."
                    : "Fill in the details to register a new trainer."}
                </p>
              </div>
              <button
                type="button"
                onClick={closeForm}
                disabled={submitting}
                aria-label="Close form"
                className="rounded-lg p-1.5 text-gray-500 transition hover:text-yellow-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-yellow-400"
              >
                <Icon name="x" className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 px-6 py-6" noValidate>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                <div>
                  <label htmlFor="trainer_name" className="mb-2 block text-[11px] font-semibold tracking-wide text-gray-300">
                    Trainer name
                  </label>
                  <input
                    id="trainer_name"
                    type="text"
                    required
                    autoFocus
                    maxLength={100}
                    value={trainerName}
                    onChange={(e) => setTrainerName(e.target.value)}
                    placeholder="e.g. Ash Ketchum"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="region" className="mb-2 block text-[11px] font-semibold tracking-wide text-gray-300">
                    Region
                  </label>
                  <input
                    id="region"
                    type="text"
                    required
                    maxLength={100}
                    list="region-options"
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    placeholder="e.g. Kanto"
                    className={inputClass}
                  />
                  <datalist id="region-options">
                    {REGIONS.map((r) => (
                      <option key={r} value={r} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label htmlFor="badge_count" className="mb-2 block text-[11px] font-semibold tracking-wide text-gray-300">
                    Badges
                  </label>
                  <input
                    id="badge_count"
                    type="number"
                    min={0}
                    step={1}
                    inputMode="numeric"
                    value={badgeCount}
                    onChange={(e) => setBadgeCount(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <button type="button" onClick={closeForm} disabled={submitting} className={ghostButton}>
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className={primaryButton}>
                  {submitting
                    ? "Saving..."
                    : editingId !== null
                    ? "Save changes"
                    : "Add trainer"}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* READ (single trainer) */}
        {selected && (
          <section
            aria-labelledby="details-title"
            className="mt-5 overflow-hidden rounded-[22px] border border-yellow-400/20 bg-[#1A1D26]"
          >
            <div className="flex items-start justify-between gap-4 px-6 py-5">
              <div>
                <h3 id="details-title" className="text-lg font-bold tracking-tight">
                  {selected.trainer_name}
                </h3>
                <p className="mt-1 text-xs text-gray-500">
                  Trainer #{selected.trainer_id}, loaded from the server
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close details"
                className="rounded-lg p-1.5 text-gray-500 transition hover:text-yellow-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-yellow-400"
              >
                <Icon name="x" className="h-5 w-5" />
              </button>
            </div>
            <dl className="grid grid-cols-2 gap-5 border-t border-white/[0.07] px-6 py-5 text-sm md:grid-cols-4">
              <div>
                <dt className="text-xs text-gray-500">Trainer ID</dt>
                <dd className="mt-1 font-semibold">{selected.trainer_id}</dd>
              </div>
              <div>
                <dt className="text-xs text-gray-500">Name</dt>
                <dd className="mt-1 font-semibold">{selected.trainer_name}</dd>
              </div>
              <div>
                <dt className="text-xs text-gray-500">Region</dt>
                <dd className="mt-1 font-semibold">{selected.region}</dd>
              </div>
              <div>
                <dt className="text-xs text-gray-500">Badges</dt>
                <dd className="mt-1 font-semibold text-yellow-300">{selected.badge_count}</dd>
              </div>
            </dl>
          </section>
        )}

        {/* Trainer list */}
        <section
          aria-labelledby="list-title"
          className="mt-5 overflow-hidden rounded-[22px] border border-white/[0.09] bg-[#1A1D26] shadow-[0_28px_90px_rgba(0,0,0,0.42)]"
        >
          <div className="flex flex-col gap-4 border-b border-white/[0.07] px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
            <h3 id="list-title" className="text-lg font-bold tracking-tight">
              Trainer list
            </h3>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center rounded-xl border border-white/[0.09] bg-[#11141B] transition focus-within:border-yellow-400/60 focus-within:ring-2 focus-within:ring-yellow-400/[0.08]">
                <span className="pl-3 text-gray-500">
                  <Icon name="search" />
                </span>
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search name or region"
                  aria-label="Search trainers"
                  className="w-44 bg-transparent px-2.5 py-2.5 text-sm text-white outline-none placeholder:text-gray-600"
                />
              </div>
              <button type="button" onClick={fetchTrainers} disabled={loading} className={ghostButton}>
                <Icon name="refresh" className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
                Refresh
              </button>
              <button type="button" onClick={openCreateForm} className={primaryButton}>
                <Icon name="plus" />
                Add trainer
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-white/[0.07] text-xs text-gray-500">
                  <th scope="col" className="px-6 py-3 font-semibold">ID</th>
                  <th scope="col" className="px-3 py-3 font-semibold">Name</th>
                  <th scope="col" className="px-3 py-3 font-semibold">Region</th>
                  <th scope="col" className="px-3 py-3 font-semibold">Badges</th>
                  <th scope="col" className="px-6 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                      Loading trainers... the first load can take a few seconds
                      while the server wakes up.
                    </td>
                  </tr>
                ) : trainers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                      No trainers yet. Choose &quot;Add trainer&quot; to register the first one.
                    </td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                      No trainers match &quot;{search}&quot;.
                    </td>
                  </tr>
                ) : (
                  filtered.map((t) => (
                    <tr
                      key={t.trainer_id}
                      className="border-b border-white/[0.05] transition last:border-0 hover:bg-white/[0.02]"
                    >
                      <td className="px-6 py-3.5 text-gray-500">{t.trainer_id}</td>
                      <td className="px-3 py-3.5 font-semibold">{t.trainer_name}</td>
                      <td className="px-3 py-3.5 text-gray-300">{t.region}</td>
                      <td className="px-3 py-3.5">
                        <span className="rounded-full border border-yellow-400/20 bg-yellow-400/[0.07] px-2.5 py-1 text-xs font-bold text-yellow-300">
                          {t.badge_count}
                        </span>
                      </td>
                      <td className="px-6 py-3.5">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => handleView(t.trainer_id)}
                            aria-label={`View ${t.trainer_name}`}
                            className={ghostButton}
                          >
                            <Icon name="eye" />
                            View
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditForm(t)}
                            aria-label={`Edit ${t.trainer_name}`}
                            className={ghostButton}
                          >
                            <Icon name="pencil" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              clearMessages();
                              setDeleteTarget(t);
                            }}
                            aria-label={`Delete ${t.trainer_name}`}
                            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-red-400/25 bg-red-400/[0.05] px-3 py-2 text-xs font-semibold text-red-300 transition hover:bg-red-400/[0.12] focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-400"
                          >
                            <Icon name="trash" />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* DELETE confirmation */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-5"
          onClick={() => !deleting && setDeleteTarget(null)}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-title"
            aria-describedby="delete-desc"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-[22px] border border-white/[0.09] bg-[#1A1D26] p-6 shadow-[0_28px_90px_rgba(0,0,0,0.6)]"
          >
            <h3 id="delete-title" className="text-lg font-bold tracking-tight">
              Delete {deleteTarget.trainer_name}?
            </h3>
            <p id="delete-desc" className="mt-2 text-sm leading-relaxed text-gray-400">
              This removes trainer #{deleteTarget.trainer_id} permanently. It
              won&apos;t work if the trainer still has Pokémon or battles.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                autoFocus
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className={ghostButton}
              >
                Keep trainer
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={deleting}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-red-500 px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-red-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-300 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deleting ? "Deleting..." : "Delete trainer"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
