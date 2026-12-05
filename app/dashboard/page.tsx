"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Trophy,
  Zap,
  Settings,
  LogOut,
  Search,
  Bell,
  Plus,
  ChevronRight,
  Shield,
  Compass,
  Activity,
  Menu,
  X,
  Swords,
  Star,
  MapPin,
  User,
  Save,
  Globe,
  Pencil,
  Trash2,
  Eye,
  RefreshCw,
} from "lucide-react";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { ApiError, apiClient } from "@/lib/api";
import { clearTokens } from "@/lib/auth";
import { CONFIG } from "@/lib/config";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

// Matches the `trainers` table: trainer_id, trainer_name, region, badge_count
interface Trainer {
  trainer_id: number;
  trainer_name: string;
  region: string;
  badge_count: number;
}

// DELETE returns `true`/`false` on the old backend and `{ deleted: true }`
// on the updated one. Both are handled.
type DeleteResponse = boolean | { deleted?: boolean };

// Matches `pokemon` joined with `types` and `trainers` (see pokemon.service.ts)
interface PokemonRecord {
  pokemon_id: number;
  pokemon_name: string;
  level: number;
  type_id: number;
  type_name?: string;
  trainer_id: number;
  trainer_name?: string;
}

interface PokemonType {
  type_id: number;
  type_name: string;
}

/* ------------------------------------------------------------------ */
/* Static demo data (unchanged from the old dashboard)                 */
/* ------------------------------------------------------------------ */

const pokemon = [
  {
    id: 1,
    name: "Pikachu",
    type: "Electric",
    level: 25,
    image:
      "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png",
    color: "bg-yellow-400/10",
    typeColor: "bg-yellow-400/15 text-yellow-300",
  },
  {
    id: 6,
    name: "Charizard",
    type: "Fire",
    level: 45,
    image:
      "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/6.png",
    color: "bg-orange-400/10",
    typeColor: "bg-orange-400/15 text-orange-300",
  },
  {
    id: 9,
    name: "Blastoise",
    type: "Water",
    level: 38,
    image:
      "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/9.png",
    color: "bg-blue-400/10",
    typeColor: "bg-blue-400/15 text-blue-300",
  },
  {
    id: 3,
    name: "Venusaur",
    type: "Grass",
    level: 32,
    image:
      "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/3.png",
    color: "bg-green-400/10",
    typeColor: "bg-green-400/15 text-green-300",
  },
];

const activities = [
  {
    title: "Pokémon added",
    description: "You added Pikachu to your collection.",
    time: "2 hours ago",
    icon: Plus,
    color: "text-yellow-300 bg-yellow-400/10",
  },
  {
    title: "Trainer level updated",
    description: "Your trainer profile was updated.",
    time: "Yesterday",
    icon: Trophy,
    color: "text-purple-300 bg-purple-400/10",
  },
  {
    title: "Gym progress",
    description: "You made progress toward your next badge.",
    time: "2 days ago",
    icon: Shield,
    color: "text-blue-300 bg-blue-400/10",
  },
];

const navigation = [
  { name: "Dashboard", icon: LayoutDashboard, section: "dashboard" },
  { name: "My Pokémon", icon: Zap, section: "pokemon" },
  { name: "Trainers", icon: Users, section: "trainers" },
  { name: "Gyms", icon: Trophy, section: "gyms" },
  { name: "Explore", icon: Compass, section: "explore" },
  { name: "Settings", icon: Settings, section: "settings" },
];

const gyms = [
  { name: "Pewter City Gym", leader: "Brock", type: "Rock", badge: "🪨", completed: true },
  { name: "Cerulean City Gym", leader: "Misty", type: "Water", badge: "💧", completed: true },
  { name: "Vermilion City Gym", leader: "Lt. Surge", type: "Electric", badge: "⚡", completed: true },
  { name: "Celadon City Gym", leader: "Erika", type: "Grass", badge: "🌿", completed: true },
  { name: "Fuchsia City Gym", leader: "Koga", type: "Poison", badge: "☠️", completed: false },
  { name: "Saffron City Gym", leader: "Sabrina", type: "Psychic", badge: "🔮", completed: false },
  { name: "Cinnabar Island Gym", leader: "Blaine", type: "Fire", badge: "🔥", completed: false },
  { name: "Viridian City Gym", leader: "Giovanni", type: "Ground", badge: "🌎", completed: false },
];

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

const TYPE_STYLES: Record<string, { tile: string; badge: string }> = {
  electric: { tile: "bg-yellow-400/10", badge: "bg-yellow-400/15 text-yellow-300" },
  fire: { tile: "bg-orange-400/10", badge: "bg-orange-400/15 text-orange-300" },
  water: { tile: "bg-blue-400/10", badge: "bg-blue-400/15 text-blue-300" },
  grass: { tile: "bg-green-400/10", badge: "bg-green-400/15 text-green-300" },
  psychic: { tile: "bg-pink-400/10", badge: "bg-pink-400/15 text-pink-300" },
  poison: { tile: "bg-purple-400/10", badge: "bg-purple-400/15 text-purple-300" },
  rock: { tile: "bg-amber-700/15", badge: "bg-amber-600/20 text-amber-300" },
  ground: { tile: "bg-amber-500/10", badge: "bg-amber-500/15 text-amber-300" },
  ice: { tile: "bg-cyan-400/10", badge: "bg-cyan-400/15 text-cyan-300" },
  flying: { tile: "bg-sky-400/10", badge: "bg-sky-400/15 text-sky-300" },
  bug: { tile: "bg-lime-400/10", badge: "bg-lime-400/15 text-lime-300" },
  ghost: { tile: "bg-indigo-400/10", badge: "bg-indigo-400/15 text-indigo-300" },
  dragon: { tile: "bg-violet-400/10", badge: "bg-violet-400/15 text-violet-300" },
  fighting: { tile: "bg-red-500/10", badge: "bg-red-500/15 text-red-300" },
  fairy: { tile: "bg-rose-400/10", badge: "bg-rose-400/15 text-rose-300" },
  steel: { tile: "bg-slate-400/10", badge: "bg-slate-400/15 text-slate-300" },
  dark: { tile: "bg-zinc-500/15", badge: "bg-zinc-500/20 text-zinc-300" },
  normal: { tile: "bg-stone-400/10", badge: "bg-stone-400/15 text-stone-300" },
};

const DEFAULT_TYPE_STYLE = {
  tile: "bg-white/5",
  badge: "bg-white/10 text-gray-300",
};

const typeStyle = (name?: string) =>
  TYPE_STYLES[(name ?? "").trim().toLowerCase()] ?? DEFAULT_TYPE_STYLE;

// Tries a sprite by name; falls back to the first letter if none is found
// (for example a nickname or a name the sprite site does not know).
function PokemonSprite({ name }: { name: string }) {
  const [failed, setFailed] = useState(false);
  const slug = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  if (failed || !slug) {
    return (
      <span className="text-6xl font-black text-white/25">
        {name.charAt(0).toUpperCase()}
      </span>
    );
  }

  return (
    <img
      src={`https://img.pokemondb.net/sprites/home/normal/${slug}.png`}
      alt={name}
      onError={() => setFailed(true)}
      className="h-36 w-36 object-contain drop-shadow-xl transition duration-300 group-hover:scale-110"
    />
  );
}

function SectionHeading({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="mb-6">
      <h1 className="text-2xl font-black sm:text-3xl">{title}</h1>
      <p className="mt-2 text-sm text-gray-500">{description}</p>
    </div>
  );
}

const fieldClass =
  "w-full rounded-xl border border-white/10 bg-[#09090b] px-4 py-3 text-sm text-white outline-none placeholder:text-gray-600 focus:border-yellow-400/50";

const smallButton =
  "inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-xs font-semibold text-gray-300 transition hover:border-yellow-400/40 hover:text-yellow-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-yellow-400 disabled:cursor-not-allowed disabled:opacity-60";

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function DashboardPage() {
  const router = useRouter();
  const { isChecking } = useAuthGuard({ requireAuth: true });

  // Layout / old dashboard state
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [activeSection, setActiveSection] = useState("dashboard");
  const [trainerName, setTrainerName] = useState("Pokémon Trainer");
  const [region, setRegion] = useState("Kanto");
  const [saved, setSaved] = useState(false);

  // Trainers CRUD state
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [selectedTrainer, setSelectedTrainer] = useState<Trainer | null>(null);
  const [trainerSearch, setTrainerSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Shared create / update form
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formName, setFormName] = useState("");
  const [formRegion, setFormRegion] = useState("");
  const [formBadges, setFormBadges] = useState("0");

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState<Trainer | null>(null);

  // Pokémon CRUD state
  const [pokemonList, setPokemonList] = useState<PokemonRecord[]>([]);
  const [types, setTypes] = useState<PokemonType[]>([]);
  const [selectedPokemon, setSelectedPokemon] = useState<PokemonRecord | null>(null);
  const [pokeLoading, setPokeLoading] = useState(false);
  const [pokeSubmitting, setPokeSubmitting] = useState(false);
  const [pokeDeleting, setPokeDeleting] = useState(false);
  const [isPokemonFormOpen, setIsPokemonFormOpen] = useState(false);
  const [editingPokemonId, setEditingPokemonId] = useState<number | null>(null);
  const [pName, setPName] = useState("");
  const [pLevel, setPLevel] = useState("1");
  const [pTypeId, setPTypeId] = useState("");
  const [pTrainerId, setPTrainerId] = useState("");
  const [deletePokemonTarget, setDeletePokemonTarget] = useState<PokemonRecord | null>(null);

  const filteredPokemon = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return pokemonList;
    return pokemonList.filter(
      (p) =>
        p.pokemon_name.toLowerCase().includes(q) ||
        (p.type_name ?? "").toLowerCase().includes(q) ||
        (p.trainer_name ?? "").toLowerCase().includes(q)
    );
  }, [pokemonList, search]);

  /* ------------------------- CRUD helpers ------------------------- */

  const clearMessages = () => {
    setError("");
    setSuccess("");
  };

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

  /* ----------------------- GET (all trainers) --------------------- */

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

  // Load the list whenever the Trainers section is opened.
  useEffect(() => {
    if (!isChecking && activeSection === "trainers") fetchTrainers();
  }, [isChecking, activeSection, fetchTrainers]);

  /* ----------------------- GET (one trainer) ---------------------- */

  const handleViewTrainer = async (trainerId: number) => {
    clearMessages();
    try {
      const data = await apiClient<Trainer>(
        `${CONFIG.ENDPOINTS.TRAINERS}/${trainerId}`,
        { method: "GET", requiresAuth: true }
      );
      // The old backend returns an empty body when the id does not exist.
      if (!data || data.trainer_id === undefined) {
        setError(`Trainer #${trainerId} was not found. Refresh the list.`);
        return;
      }
      setIsFormOpen(false);
      setSelectedTrainer(data);
    } catch (err) {
      handleError(err, "Failed to load trainer details.");
    }
  };

  /* --------------------------- form state ------------------------- */

  const resetForm = () => {
    setEditingId(null);
    setFormName("");
    setFormRegion("");
    setFormBadges("0");
  };

  const openCreateForm = () => {
    resetForm();
    setSelectedTrainer(null);
    clearMessages();
    setIsFormOpen(true);
  };

  const openEditForm = (trainer: Trainer) => {
    setEditingId(trainer.trainer_id);
    setFormName(trainer.trainer_name);
    setFormRegion(trainer.region);
    setFormBadges(String(trainer.badge_count ?? 0));
    setSelectedTrainer(null);
    clearMessages();
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    resetForm();
  };

  /* ---------------- POST (create) and PUT (update) ---------------- */

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    clearMessages();

    const name = formName.trim();
    const regionValue = formRegion.trim();
    const badges = Number(formBadges);

    if (!name) return setError("Enter the trainer's name.");
    if (!regionValue) return setError("Enter the trainer's region.");
    if (!Number.isInteger(badges) || badges < 0) {
      return setError("Badges must be a whole number, 0 or higher.");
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
        if (selectedTrainer?.trainer_id === target.trainer_id) {
          setSelectedTrainer(null);
        }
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

  /* ======================= POKÉMON CRUD ========================= */

  /* --------------------- GET (all pokemon) ------------------------ */

  const fetchPokemonList = useCallback(async () => {
    const rows = await apiClient<PokemonRecord[]>(CONFIG.ENDPOINTS.POKEMON, {
      method: "GET",
      requiresAuth: true,
    });
    setPokemonList(Array.isArray(rows) ? rows : []);
  }, []);

  // Loads the Pokémon plus the types and trainers used by the form dropdowns.
  const fetchPokemonData = useCallback(async () => {
    setPokeLoading(true);
    setError("");
    try {
      const [pokemonRows, typeRows, trainerRows] = await Promise.all([
        apiClient<PokemonRecord[]>(CONFIG.ENDPOINTS.POKEMON, {
          method: "GET",
          requiresAuth: true,
        }),
        apiClient<PokemonType[]>(CONFIG.ENDPOINTS.TYPES, {
          method: "GET",
          requiresAuth: true,
        }),
        apiClient<Trainer[]>(CONFIG.ENDPOINTS.TRAINERS, {
          method: "GET",
          requiresAuth: true,
        }),
      ]);
      setPokemonList(Array.isArray(pokemonRows) ? pokemonRows : []);
      setTypes(Array.isArray(typeRows) ? typeRows : []);
      setTrainers(Array.isArray(trainerRows) ? trainerRows : []);
    } catch (err) {
      handleError(err, "Failed to load Pokémon.");
    } finally {
      setPokeLoading(false);
    }
  }, [handleError]);

  // Load everything whenever the My Pokémon section is opened.
  useEffect(() => {
    if (!isChecking && activeSection === "pokemon") fetchPokemonData();
  }, [isChecking, activeSection, fetchPokemonData]);

  /* --------------------- GET (one pokemon) ------------------------ */

  const handleViewPokemon = async (pokemonId: number) => {
    clearMessages();
    try {
      const data = await apiClient<PokemonRecord>(
        `${CONFIG.ENDPOINTS.POKEMON}/${pokemonId}`,
        { method: "GET", requiresAuth: true }
      );
      if (!data || data.pokemon_id === undefined) {
        setError(`Pokémon #${pokemonId} was not found. Refresh the list.`);
        return;
      }
      setIsPokemonFormOpen(false);
      setSelectedPokemon(data);
    } catch (err) {
      handleError(err, "Failed to load Pokémon details.");
    }
  };

  /* ------------------------- form state --------------------------- */

  const resetPokemonForm = () => {
    setEditingPokemonId(null);
    setPName("");
    setPLevel("1");
    setPTypeId("");
    setPTrainerId("");
  };

  const openCreatePokemonForm = () => {
    resetPokemonForm();
    setSelectedPokemon(null);
    clearMessages();
    setIsPokemonFormOpen(true);
  };

  const openEditPokemonForm = (p: PokemonRecord) => {
    setEditingPokemonId(p.pokemon_id);
    setPName(p.pokemon_name);
    setPLevel(String(p.level ?? 1));
    setPTypeId(String(p.type_id));
    setPTrainerId(String(p.trainer_id));
    setSelectedPokemon(null);
    clearMessages();
    setIsPokemonFormOpen(true);
  };

  const closePokemonForm = () => {
    setIsPokemonFormOpen(false);
    resetPokemonForm();
  };

  /* ---------------- POST (create) and PUT (update) ---------------- */

  const handlePokemonSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    clearMessages();

    const name = pName.trim();
    const level = Number(pLevel);

    if (!name) return setError("Enter the Pokémon's name.");
    if (!Number.isInteger(level) || level < 1 || level > 100) {
      return setError("Level must be a whole number from 1 to 100.");
    }
    if (!pTypeId) return setError("Choose a type.");
    if (!pTrainerId) return setError("Choose the trainer who owns this Pokémon.");

    const payload = JSON.stringify({
      pokemon_name: name,
      level,
      type_id: Number(pTypeId),
      trainer_id: Number(pTrainerId),
    });

    setPokeSubmitting(true);
    try {
      if (editingPokemonId !== null) {
        // UPDATE: PUT /pokemon/:id
        await apiClient(`${CONFIG.ENDPOINTS.POKEMON}/${editingPokemonId}`, {
          method: "PUT",
          requiresAuth: true,
          body: payload,
        });
        setSuccess(`Pokémon #${editingPokemonId} updated.`);
      } else {
        // CREATE: POST /pokemon
        await apiClient(CONFIG.ENDPOINTS.POKEMON, {
          method: "POST",
          requiresAuth: true,
          body: payload,
        });
        setSuccess(`${name} added to your collection.`);
      }
      closePokemonForm();
      await fetchPokemonList();
    } catch (err) {
      handleError(err, "Could not save the Pokémon.");
    } finally {
      setPokeSubmitting(false);
    }
  };

  /* --------------------------- DELETE ----------------------------- */

  const confirmDeletePokemon = async () => {
    if (!deletePokemonTarget) return;
    const target = deletePokemonTarget;
    clearMessages();
    setPokeDeleting(true);

    try {
      const result = await apiClient<DeleteResponse>(
        `${CONFIG.ENDPOINTS.POKEMON}/${target.pokemon_id}`,
        { method: "DELETE", requiresAuth: true }
      );

      const deleted =
        typeof result === "boolean" ? result : result?.deleted !== false;

      if (!deleted) {
        setError(`Pokémon #${target.pokemon_id} was already removed.`);
      } else {
        if (selectedPokemon?.pokemon_id === target.pokemon_id) {
          setSelectedPokemon(null);
        }
        setSuccess(`${target.pokemon_name} deleted.`);
      }
      setDeletePokemonTarget(null);
      await fetchPokemonList();
    } catch (err) {
      setDeletePokemonTarget(null);
      handleError(err, "Failed to delete the Pokémon.");
    } finally {
      setPokeDeleting(false);
    }
  };

  /* ------------------------ navigation / logout ------------------- */

  const handleNavigation = (section: string) => {
    setActiveSection(section);
    setSidebarOpen(false);
    setSearch("");
    setTrainerSearch("");
    setIsFormOpen(false);
    setSelectedTrainer(null);
    resetForm();
    setIsPokemonFormOpen(false);
    setSelectedPokemon(null);
    resetPokemonForm();
    clearMessages();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleLogout = () => {
    clearTokens();
    router.push(CONFIG.ROUTES.LOGIN);
  };

  // Close the form or delete dialog with Escape.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (deletePokemonTarget && !pokeDeleting) setDeletePokemonTarget(null);
      else if (deleteTarget && !deleting) setDeleteTarget(null);
      else if (isPokemonFormOpen && !pokeSubmitting) closePokemonForm();
      else if (isFormOpen && !submitting) closeForm();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    deleteTarget,
    deleting,
    isFormOpen,
    submitting,
    deletePokemonTarget,
    pokeDeleting,
    isPokemonFormOpen,
    pokeSubmitting,
  ]);

  const filteredTrainers = useMemo(() => {
    const q = trainerSearch.trim().toLowerCase();
    if (!q) return trainers;
    return trainers.filter(
      (t) =>
        t.trainer_name.toLowerCase().includes(q) ||
        t.region.toLowerCase().includes(q)
    );
  }, [trainers, trainerSearch]);

  /* ----------------------------------------------------------------
     Section renderers
  ---------------------------------------------------------------- */

  const renderPokemon = (items: typeof pokemon) => (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => (
        <div
          key={item.id}
          className="group overflow-hidden rounded-2xl border border-white/10 bg-[#111114] transition hover:-translate-y-1 hover:border-yellow-400/30"
        >
          <div
            className={`relative flex h-44 items-center justify-center ${item.color}`}
          >
            <span className="absolute right-4 top-4 text-xs font-semibold text-gray-500">
              #{String(item.id).padStart(3, "0")}
            </span>
            <img
              src={item.image}
              alt={item.name}
              className="h-36 w-36 object-contain drop-shadow-xl transition duration-300 group-hover:scale-110"
            />
          </div>

          <div className="p-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold">{item.name}</h3>
              <span
                className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${item.typeColor}`}
              >
                {item.type}
              </span>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
              <span className="text-xs text-gray-500">Level</span>
              <span className="text-sm font-bold text-yellow-400">
                Lv. {item.level}
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const renderDashboard = () => (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-yellow-400/20 bg-gradient-to-br from-[#29200b] via-[#17140e] to-[#111114] p-6 sm:p-9">
        <div className="relative z-10 max-w-xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-yellow-400/20 bg-yellow-400/10 px-3 py-1.5 text-xs font-semibold text-yellow-300">
            <Zap size={13} />
            YOUR TRAINER JOURNEY STARTS HERE
          </div>

          <h1 className="text-3xl font-black leading-tight sm:text-4xl">
            Ready for your next
            <span className="block text-yellow-400">
              Pokémon adventure?
            </span>
          </h1>

          <p className="mt-4 max-w-md text-sm leading-6 text-gray-400">
            Manage your Pokémon collection, track your progress, and
            continue your journey to become a Pokémon Champion.
          </p>

          <button
            onClick={() => handleNavigation("pokemon")}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-yellow-400 px-5 py-3 text-sm font-bold text-black transition hover:bg-yellow-300"
          >
            View My Pokémon
            <ChevronRight size={17} />
          </button>
        </div>

        <div className="pointer-events-none absolute -right-8 -top-16 hidden select-none text-[250px] opacity-[0.08] sm:block">
          ⚡
        </div>

        <div className="pointer-events-none absolute bottom-0 right-12 hidden sm:block">
          <img
            src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png"
            alt="Pikachu"
            className="w-52 drop-shadow-[0_15px_30px_rgba(234,179,8,0.2)]"
          />
        </div>
      </section>

      {/* Statistics */}
      <section>
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold">Trainer Overview</h2>
            <p className="mt-1 text-xs text-gray-500">
              Your current training statistics
            </p>
          </div>
          <Activity size={20} className="text-yellow-400" />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { title: "Pokémon Collected", value: "24", change: "Total collection", icon: Zap, color: "text-yellow-300 bg-yellow-400/10" },
            { title: "Trainer Level", value: "12", change: "Keep leveling up", icon: Trophy, color: "text-purple-300 bg-purple-400/10" },
            { title: "Gym Badges", value: "4", change: "4 badges earned", icon: Shield, color: "text-blue-300 bg-blue-400/10" },
            { title: "Battles Won", value: "18", change: "Battle record", icon: Swords, color: "text-green-300 bg-green-400/10" },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.title}
                className="rounded-2xl border border-white/10 bg-[#111114] p-5 transition hover:border-yellow-400/20"
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs text-gray-400">{stat.title}</p>
                  <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.color}`}>
                    <Icon size={19} />
                  </div>
                </div>
                <h3 className="mt-4 text-3xl font-black">{stat.value}</h3>
                <p className="mt-1 text-xs text-gray-500">{stat.change}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Featured Pokémon */}
      <section>
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold">My Pokémon</h2>
            <p className="mt-1 text-xs text-gray-500">
              Your featured Pokémon
            </p>
          </div>
          <button
            onClick={() => handleNavigation("pokemon")}
            className="flex items-center gap-1 text-xs font-semibold text-yellow-400 hover:text-yellow-300"
          >
            View All <ChevronRight size={15} />
          </button>
        </div>
        {renderPokemon(pokemon)}
      </section>

      {/* Bottom Section */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-[#111114] p-5 xl:col-span-2">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="font-bold">Recent Activity</h2>
              <p className="mt-1 text-xs text-gray-500">
                Your latest trainer updates
              </p>
            </div>
            <Activity size={20} className="text-yellow-400" />
          </div>

          <div className="space-y-5">
            {activities.map((activity) => {
              const Icon = activity.icon;
              return (
                <div key={activity.title} className="flex items-start gap-4">
                  <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${activity.color}`}>
                    <Icon size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-semibold">{activity.title}</h3>
                    <p className="mt-1 text-xs text-gray-500">{activity.description}</p>
                  </div>
                  <span className="shrink-0 text-[10px] text-gray-600">{activity.time}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#111114] p-5">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-bold">Trainer Profile</h2>
            <Users size={19} className="text-yellow-400" />
          </div>

          <div className="flex flex-col items-center rounded-2xl bg-gradient-to-b from-yellow-400/10 to-transparent p-5 text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-yellow-400/30 bg-yellow-400/10 text-4xl">
              ⚡
            </div>
            <h3 className="mt-4 text-lg font-bold">{trainerName}</h3>
            <p className="mt-1 text-xs text-gray-500">Beginner Trainer</p>

            <div className="mt-5 w-full">
              <div className="mb-2 flex justify-between text-xs">
                <span className="text-gray-400">Level Progress</span>
                <span className="font-bold text-yellow-400">65%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-white/10">
                <div className="h-full w-[65%] rounded-full bg-yellow-400" />
              </div>
            </div>
          </div>

          <div className="mt-5 space-y-4">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-2 text-gray-400">
                <MapPin size={15} /> Region
              </span>
              <span className="font-semibold">{region}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-2 text-gray-400">
                <Trophy size={15} /> Rank
              </span>
              <span className="font-semibold text-yellow-400">Beginner</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );

  /* ---------------------- Pokémon (live CRUD) --------------------- */

  const renderPokemonPage = () => (
    <section>
      <SectionHeading
        title="My Pokémon"
        description="Add, view, edit and delete the Pokémon in your collection."
      />

      {/* Toolbar */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-sm">
          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
          />
          <input
            type="search"
            placeholder="Search name, type or trainer..."
            aria-label="Search Pokémon"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="w-full rounded-xl border border-white/10 bg-[#111114] py-3 pl-10 pr-4 text-sm text-white outline-none placeholder:text-gray-600 focus:border-yellow-400/50"
          />
        </div>

        <button
          type="button"
          onClick={fetchPokemonData}
          disabled={pokeLoading}
          className={`${smallButton} py-3`}
        >
          <RefreshCw size={15} className={pokeLoading ? "animate-spin" : ""} />
          Refresh
        </button>

        <button
          type="button"
          onClick={openCreatePokemonForm}
          className="flex items-center justify-center gap-2 rounded-xl bg-yellow-400 px-4 py-3 text-sm font-bold text-black transition hover:bg-yellow-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-300"
        >
          <Plus size={17} /> Add Pokémon
        </button>
      </div>

      {/* Messages */}
      <div className="space-y-3" aria-live="polite">
        {error && (
          <p
            role="alert"
            className="rounded-xl border border-red-400/20 bg-red-400/[0.06] p-3 text-sm leading-relaxed text-red-300"
          >
            {error}
          </p>
        )}
        {success && (
          <p
            role="status"
            className="rounded-xl border border-green-400/20 bg-green-400/[0.06] p-3 text-sm leading-relaxed text-green-300"
          >
            {success}
          </p>
        )}
      </div>

      {/* CREATE / UPDATE form */}
      {isPokemonFormOpen && (
        <div
          aria-labelledby="pokemon-form-title"
          className="mt-5 rounded-2xl border border-yellow-400/20 bg-[#111114] p-6"
        >
          <div className="mb-5 flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-yellow-400/10 text-yellow-300">
                <Zap size={21} />
              </div>
              <div>
                <h2 id="pokemon-form-title" className="font-bold">
                  {editingPokemonId !== null
                    ? `Edit Pokémon #${editingPokemonId}`
                    : "Add a Pokémon"}
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  {editingPokemonId !== null
                    ? "Change the details below, then save."
                    : "Fill in the details to add a Pokémon to a trainer."}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={closePokemonForm}
              disabled={pokeSubmitting}
              aria-label="Close form"
              className="text-gray-500 hover:text-white"
            >
              <X size={20} />
            </button>
          </div>

          {(types.length === 0 || trainers.length === 0) && (
            <p className="mb-5 rounded-xl border border-yellow-400/20 bg-yellow-400/[0.06] p-3 text-sm leading-relaxed text-yellow-200">
              {trainers.length === 0 && types.length === 0
                ? "You need at least one trainer and one type before adding a Pokémon. Add a trainer in the Trainers section, and add rows to the types table."
                : trainers.length === 0
                ? "You need at least one trainer first. Add one in the Trainers section."
                : "No Pokémon types exist yet. Add rows to the types table first."}
            </p>
          )}

          <form onSubmit={handlePokemonSubmit} noValidate className="space-y-5">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label
                  htmlFor="pokemon_name"
                  className="mb-2 block text-xs font-semibold text-gray-400"
                >
                  Pokémon name
                </label>
                <input
                  id="pokemon_name"
                  type="text"
                  required
                  autoFocus
                  maxLength={100}
                  value={pName}
                  onChange={(e) => setPName(e.target.value)}
                  placeholder="e.g. Pikachu"
                  className={fieldClass}
                />
              </div>

              <div>
                <label
                  htmlFor="pokemon_level"
                  className="mb-2 block text-xs font-semibold text-gray-400"
                >
                  Level
                </label>
                <input
                  id="pokemon_level"
                  type="number"
                  min={1}
                  max={100}
                  step={1}
                  inputMode="numeric"
                  value={pLevel}
                  onChange={(e) => setPLevel(e.target.value)}
                  className={fieldClass}
                />
              </div>

              <div>
                <label
                  htmlFor="pokemon_type"
                  className="mb-2 block text-xs font-semibold text-gray-400"
                >
                  Type
                </label>
                <select
                  id="pokemon_type"
                  value={pTypeId}
                  onChange={(e) => setPTypeId(e.target.value)}
                  className={fieldClass}
                >
                  <option value="">Select a type</option>
                  {types.map((t) => (
                    <option key={t.type_id} value={t.type_id}>
                      {t.type_name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="pokemon_trainer"
                  className="mb-2 block text-xs font-semibold text-gray-400"
                >
                  Trainer
                </label>
                <select
                  id="pokemon_trainer"
                  value={pTrainerId}
                  onChange={(e) => setPTrainerId(e.target.value)}
                  className={fieldClass}
                >
                  <option value="">Select a trainer</option>
                  {trainers.map((t) => (
                    <option key={t.trainer_id} value={t.trainer_id}>
                      {t.trainer_name} (#{t.trainer_id})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={closePokemonForm}
                disabled={pokeSubmitting}
                className={`${smallButton} px-4 py-3`}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={pokeSubmitting}
                className="flex items-center gap-2 rounded-xl bg-yellow-400 px-5 py-3 text-sm font-bold text-black transition hover:bg-yellow-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-300 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Save size={17} />
                {pokeSubmitting
                  ? "Saving..."
                  : editingPokemonId !== null
                  ? "Save changes"
                  : "Add Pokémon"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* READ (single Pokémon) */}
      {selectedPokemon && (
        <div
          aria-labelledby="pokemon-details-title"
          className="mt-5 rounded-2xl border border-white/10 bg-[#111114] p-6"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <div
                className={`flex h-20 w-20 items-center justify-center rounded-2xl ${
                  typeStyle(selectedPokemon.type_name).tile
                }`}
              >
                <div className="scale-[0.5]">
                  <PokemonSprite
                    key={selectedPokemon.pokemon_name}
                    name={selectedPokemon.pokemon_name}
                  />
                </div>
              </div>
              <div>
                <h2 id="pokemon-details-title" className="font-bold">
                  {selectedPokemon.pokemon_name}
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Pokémon #{selectedPokemon.pokemon_id}, loaded from the server
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelectedPokemon(null)}
              aria-label="Close details"
              className="text-gray-500 hover:text-white"
            >
              <X size={20} />
            </button>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-4 border-t border-white/10 pt-5 md:grid-cols-4">
            <div>
              <p className="text-xs text-gray-500">Pokémon ID</p>
              <p className="mt-1 font-bold">{selectedPokemon.pokemon_id}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Type</p>
              <p className="mt-1 font-bold">
                {selectedPokemon.type_name ?? `Type #${selectedPokemon.type_id}`}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Level</p>
              <p className="mt-1 font-bold text-yellow-400">
                Lv. {selectedPokemon.level}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Trainer</p>
              <p className="mt-1 font-bold">
                {selectedPokemon.trainer_name ??
                  `Trainer #${selectedPokemon.trainer_id}`}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Pokémon cards */}
      <div className="mt-6">
        {pokeLoading ? (
          <div className="rounded-2xl border border-dashed border-white/10 p-10 text-center">
            <RefreshCw size={28} className="mx-auto mb-3 animate-spin text-gray-600" />
            <p className="text-sm text-gray-400">
              Loading Pokémon... the first load can take a few seconds while
              the server wakes up.
            </p>
          </div>
        ) : pokemonList.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/10 p-10 text-center">
            <Zap size={30} className="mx-auto mb-3 text-gray-600" />
            <p className="text-sm text-gray-400">
              No Pokémon yet. Choose &quot;Add Pokémon&quot; to add the first
              one.
            </p>
          </div>
        ) : filteredPokemon.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/10 p-10 text-center">
            <Search size={30} className="mx-auto mb-3 text-gray-600" />
            <p className="text-sm text-gray-400">
              No Pokémon match &quot;{search}&quot;.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {filteredPokemon.map((p) => {
              const style = typeStyle(p.type_name);
              return (
                <div
                  key={p.pokemon_id}
                  className="group overflow-hidden rounded-2xl border border-white/10 bg-[#111114] transition hover:border-yellow-400/30"
                >
                  <div
                    className={`relative flex h-44 items-center justify-center ${style.tile}`}
                  >
                    <span className="absolute right-4 top-4 text-xs font-semibold text-gray-500">
                      #{String(p.pokemon_id).padStart(3, "0")}
                    </span>
                    <PokemonSprite key={p.pokemon_name} name={p.pokemon_name} />
                  </div>

                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="truncate font-bold">{p.pokemon_name}</h3>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold ${style.badge}`}
                      >
                        {p.type_name ?? `Type #${p.type_id}`}
                      </span>
                    </div>

                    <div className="mt-4 space-y-2 border-t border-white/10 pt-3 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-500">Level</span>
                        <span className="text-sm font-bold text-yellow-400">
                          Lv. {p.level}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-gray-500">Trainer</span>
                        <span className="truncate font-semibold">
                          {p.trainer_name ?? `Trainer #${p.trainer_id}`}
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 flex gap-2 border-t border-white/10 pt-4">
                      <button
                        type="button"
                        onClick={() => handleViewPokemon(p.pokemon_id)}
                        aria-label={`View ${p.pokemon_name}`}
                        className={`${smallButton} flex-1 px-2`}
                      >
                        <Eye size={14} /> View
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditPokemonForm(p)}
                        aria-label={`Edit ${p.pokemon_name}`}
                        className={`${smallButton} flex-1 px-2`}
                      >
                        <Pencil size={14} /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          clearMessages();
                          setDeletePokemonTarget(p);
                        }}
                        aria-label={`Delete ${p.pokemon_name}`}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-red-400/25 bg-red-400/[0.05] px-2 py-2 text-xs font-semibold text-red-300 transition hover:bg-red-400/[0.12] focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-400"
                      >
                        <Trash2 size={14} /> Delete
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );

  /* ---------------------- Trainers (live CRUD) -------------------- */

  const renderTrainers = () => (
    <section>
      <SectionHeading
        title="Trainers"
        description="Add, view, edit and remove trainer profiles."
      />

      {/* Toolbar */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-sm">
          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
          />
          <input
            type="search"
            placeholder="Search name or region..."
            aria-label="Search trainers"
            value={trainerSearch}
            onChange={(event) => setTrainerSearch(event.target.value)}
            className="w-full rounded-xl border border-white/10 bg-[#111114] py-3 pl-10 pr-4 text-sm text-white outline-none placeholder:text-gray-600 focus:border-yellow-400/50"
          />
        </div>

        <button
          type="button"
          onClick={fetchTrainers}
          disabled={loading}
          className={`${smallButton} py-3`}
        >
          <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>

        <button
          type="button"
          onClick={openCreateForm}
          className="flex items-center justify-center gap-2 rounded-xl bg-yellow-400 px-4 py-3 text-sm font-bold text-black transition hover:bg-yellow-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-300"
        >
          <Plus size={17} /> Add Trainer
        </button>
      </div>

      {/* Messages */}
      <div className="space-y-3" aria-live="polite">
        {error && (
          <p
            role="alert"
            className="rounded-xl border border-red-400/20 bg-red-400/[0.06] p-3 text-sm leading-relaxed text-red-300"
          >
            {error}
          </p>
        )}
        {success && (
          <p
            role="status"
            className="rounded-xl border border-green-400/20 bg-green-400/[0.06] p-3 text-sm leading-relaxed text-green-300"
          >
            {success}
          </p>
        )}
      </div>

      {/* CREATE / UPDATE form */}
      {isFormOpen && (
        <div
          aria-labelledby="trainer-form-title"
          className="mt-5 rounded-2xl border border-yellow-400/20 bg-[#111114] p-6"
        >
          <div className="mb-5 flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-yellow-400/10 text-yellow-300">
                <User size={21} />
              </div>
              <div>
                <h2 id="trainer-form-title" className="font-bold">
                  {editingId !== null ? `Edit trainer #${editingId}` : "Add a trainer"}
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  {editingId !== null
                    ? "Change the details below, then save."
                    : "Fill in the details to register a new trainer."}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={closeForm}
              disabled={submitting}
              aria-label="Close form"
              className="text-gray-500 hover:text-white"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              <div>
                <label
                  htmlFor="trainer_name"
                  className="mb-2 block text-xs font-semibold text-gray-400"
                >
                  Trainer name
                </label>
                <input
                  id="trainer_name"
                  type="text"
                  required
                  autoFocus
                  maxLength={100}
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. Ash Ketchum"
                  className={fieldClass}
                />
              </div>

              <div>
                <label
                  htmlFor="region"
                  className="mb-2 block text-xs font-semibold text-gray-400"
                >
                  Region
                </label>
                <input
                  id="region"
                  type="text"
                  required
                  maxLength={100}
                  list="region-options"
                  value={formRegion}
                  onChange={(e) => setFormRegion(e.target.value)}
                  placeholder="e.g. Kanto"
                  className={fieldClass}
                />
                <datalist id="region-options">
                  {REGIONS.map((r) => (
                    <option key={r} value={r} />
                  ))}
                </datalist>
              </div>

              <div>
                <label
                  htmlFor="badge_count"
                  className="mb-2 block text-xs font-semibold text-gray-400"
                >
                  Badges
                </label>
                <input
                  id="badge_count"
                  type="number"
                  min={0}
                  step={1}
                  inputMode="numeric"
                  value={formBadges}
                  onChange={(e) => setFormBadges(e.target.value)}
                  className={fieldClass}
                />
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={closeForm}
                disabled={submitting}
                className={`${smallButton} px-4 py-3`}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex items-center gap-2 rounded-xl bg-yellow-400 px-5 py-3 text-sm font-bold text-black transition hover:bg-yellow-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-300 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Save size={17} />
                {submitting
                  ? "Saving..."
                  : editingId !== null
                  ? "Save changes"
                  : "Add trainer"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* READ (single trainer) */}
      {selectedTrainer && (
        <div
          aria-labelledby="trainer-details-title"
          className="mt-5 rounded-2xl border border-white/10 bg-[#111114] p-6"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-yellow-400/10 text-xl font-black text-yellow-300">
                {selectedTrainer.trainer_name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h2 id="trainer-details-title" className="font-bold">
                  {selectedTrainer.trainer_name}
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Trainer #{selectedTrainer.trainer_id}, loaded from the server
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelectedTrainer(null)}
              aria-label="Close details"
              className="text-gray-500 hover:text-white"
            >
              <X size={20} />
            </button>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-4 border-t border-white/10 pt-5 md:grid-cols-4">
            <div>
              <p className="text-xs text-gray-500">Trainer ID</p>
              <p className="mt-1 font-bold">{selectedTrainer.trainer_id}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Name</p>
              <p className="mt-1 font-bold">{selectedTrainer.trainer_name}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Region</p>
              <p className="mt-1 font-bold">{selectedTrainer.region}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Badges</p>
              <p className="mt-1 font-bold text-yellow-400">
                {selectedTrainer.badge_count}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Trainer cards */}
      <div className="mt-6">
        {loading ? (
          <div className="rounded-2xl border border-dashed border-white/10 p-10 text-center">
            <RefreshCw size={28} className="mx-auto mb-3 animate-spin text-gray-600" />
            <p className="text-sm text-gray-400">
              Loading trainers... the first load can take a few seconds while
              the server wakes up.
            </p>
          </div>
        ) : trainers.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/10 p-10 text-center">
            <Users size={30} className="mx-auto mb-3 text-gray-600" />
            <p className="text-sm text-gray-400">
              No trainers yet. Choose &quot;Add Trainer&quot; to register the
              first one.
            </p>
          </div>
        ) : filteredTrainers.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/10 p-10 text-center">
            <Search size={30} className="mx-auto mb-3 text-gray-600" />
            <p className="text-sm text-gray-400">
              No trainers match &quot;{trainerSearch}&quot;.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filteredTrainers.map((trainer) => (
              <div
                key={trainer.trainer_id}
                className="rounded-2xl border border-white/10 bg-[#111114] p-5 transition hover:border-yellow-400/30"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-yellow-400/10 text-xl font-black text-yellow-300">
                    {trainer.trainer_name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <h3 className="truncate font-bold">{trainer.trainer_name}</h3>
                    <p className="mt-1 text-xs text-gray-500">
                      {trainer.region} Region
                    </p>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3 border-t border-white/10 pt-4">
                  <div>
                    <p className="text-xs text-gray-500">Trainer ID</p>
                    <p className="mt-1 font-bold">{trainer.trainer_id}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Badges</p>
                    <p className="mt-1 font-bold text-yellow-400">
                      {trainer.badge_count}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex gap-2 border-t border-white/10 pt-4">
                  <button
                    type="button"
                    onClick={() => handleViewTrainer(trainer.trainer_id)}
                    aria-label={`View ${trainer.trainer_name}`}
                    className={`${smallButton} flex-1`}
                  >
                    <Eye size={14} /> View
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditForm(trainer)}
                    aria-label={`Edit ${trainer.trainer_name}`}
                    className={`${smallButton} flex-1`}
                  >
                    <Pencil size={14} /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      clearMessages();
                      setDeleteTarget(trainer);
                    }}
                    aria-label={`Delete ${trainer.trainer_name}`}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-red-400/25 bg-red-400/[0.05] px-3 py-2 text-xs font-semibold text-red-300 transition hover:bg-red-400/[0.12] focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-400"
                  >
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );

  const renderGyms = () => (
    <section>
      <SectionHeading
        title="Pokémon Gyms"
        description="Track your progress through the Kanto Gym Challenge."
      />

      <div className="mb-6 rounded-2xl border border-yellow-400/20 bg-yellow-400/5 p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold">Gym Challenge Progress</p>
            <p className="mt-1 text-xs text-gray-500">Your collected badges</p>
          </div>
          <Trophy className="text-yellow-400" size={25} />
        </div>
        <div className="mt-4 flex items-center justify-between text-sm">
          <span className="font-bold text-yellow-400">4 of 8 Badges</span>
          <span className="text-gray-400">50%</span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-1/2 rounded-full bg-yellow-400" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {gyms.map((gym) => (
          <div
            key={gym.name}
            className="flex items-center gap-4 rounded-2xl border border-white/10 bg-[#111114] p-5"
          >
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/5 text-3xl">
              {gym.badge}
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-bold">{gym.name}</h3>
              <p className="mt-1 text-xs text-gray-500">
                Leader: {gym.leader} · {gym.type} Type
              </p>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-[10px] font-bold ${
                gym.completed
                  ? "bg-green-400/10 text-green-300"
                  : "bg-white/5 text-gray-400"
              }`}
            >
              {gym.completed ? "Completed" : "Locked"}
            </span>
          </div>
        ))}
      </div>
    </section>
  );

  const renderExplore = () => (
    <section>
      <SectionHeading
        title="Explore Pokémon"
        description="Discover Pokémon and learn more about different types."
      />

      <div className="mb-6 rounded-3xl border border-yellow-400/20 bg-gradient-to-br from-[#29200b] to-[#111114] p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-yellow-400/10 text-yellow-300">
            <Compass size={25} />
          </div>
          <div>
            <h2 className="text-lg font-bold">Discover the Pokémon World</h2>
            <p className="mt-1 text-xs text-gray-400">
              Explore your featured Pokémon collection.
            </p>
          </div>
        </div>
      </div>

      <div className="mb-5 flex items-center justify-between">
        <h2 className="font-bold">Featured Pokémon</h2>
        <span className="text-xs text-gray-500">{pokemon.length} Pokémon</span>
      </div>

      {renderPokemon(pokemon)}
    </section>
  );

  const renderSettings = () => (
    <section>
      <SectionHeading
        title="Settings"
        description="Manage your trainer profile preferences."
      />

      <div className="max-w-2xl space-y-6">
        <div className="rounded-2xl border border-white/10 bg-[#111114] p-6">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-yellow-400/10 text-yellow-300">
              <User size={21} />
            </div>
            <div>
              <h2 className="font-bold">Trainer Profile</h2>
              <p className="mt-1 text-xs text-gray-500">
                Update your trainer information.
              </p>
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <label className="mb-2 block text-xs font-semibold text-gray-400">
                Trainer Name
              </label>
              <input
                value={trainerName}
                onChange={(event) => {
                  setTrainerName(event.target.value);
                  setSaved(false);
                }}
                className="w-full rounded-xl border border-white/10 bg-[#09090b] px-4 py-3 text-sm outline-none focus:border-yellow-400/50"
                placeholder="Enter trainer name"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-gray-400">
                Region
              </label>
              <select
                value={region}
                onChange={(event) => {
                  setRegion(event.target.value);
                  setSaved(false);
                }}
                className="w-full rounded-xl border border-white/10 bg-[#09090b] px-4 py-3 text-sm outline-none focus:border-yellow-400/50"
              >
                {REGIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={() => setSaved(true)}
              className="flex items-center gap-2 rounded-xl bg-yellow-400 px-5 py-3 text-sm font-bold text-black transition hover:bg-yellow-300"
            >
              <Save size={17} />
              Save Changes
            </button>

            {saved && (
              <p className="text-xs font-medium text-green-400">
                Profile changes saved for this session.
              </p>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#111114] p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-400/10 text-blue-300">
              <Globe size={21} />
            </div>
            <div>
              <h2 className="font-bold">Region Information</h2>
              <p className="mt-1 text-xs text-gray-500">
                Your selected Pokémon region is {region}.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );

  /* ----------------------------- render --------------------------- */

  if (isChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#09090b]">
        <p className="text-sm text-gray-500">Checking your session...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#09090b] text-white">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <button
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/70 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-white/10 bg-[#101014] transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">
          <button
            onClick={() => handleNavigation("dashboard")}
            className="flex items-center gap-3 text-left"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-yellow-400 text-xl font-bold text-black">
              P
            </div>
            <div>
              <h1 className="text-lg font-black tracking-wide">
                Poké<span className="text-yellow-400">Portal</span>
              </h1>
              <p className="text-[10px] uppercase tracking-[0.2em] text-gray-500">
                Trainer Hub
              </p>
            </div>
          </button>

          <button
            onClick={() => setSidebarOpen(false)}
            className="text-gray-400 hover:text-white lg:hidden"
            aria-label="Close menu"
          >
            <X size={21} />
          </button>
        </div>

        <div className="px-5 pt-8">
          <p className="mb-4 text-[10px] font-bold uppercase tracking-[0.2em] text-gray-500">
            Main Menu
          </p>

          <nav className="space-y-2">
            {navigation.map((item) => {
              const Icon = item.icon;
              const active = activeSection === item.section;

              return (
                <button
                  key={item.name}
                  onClick={() => handleNavigation(item.section)}
                  className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                    active
                      ? "bg-yellow-400 text-black shadow-lg shadow-yellow-400/10"
                      : "text-gray-400 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <Icon size={19} />
                  {item.name}
                  {active && (
                    <span className="ml-auto h-1.5 w-1.5 rounded-full bg-black" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto p-5">
          <div className="rounded-2xl border border-yellow-400/20 bg-yellow-400/5 p-4">
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-yellow-400/15 text-yellow-300">
              <Star size={19} />
            </div>
            <h3 className="text-sm font-bold">Become a Champion!</h3>
            <p className="mt-1 text-xs leading-5 text-gray-400">
              Keep training and collect more Pokémon to improve your profile.
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="mt-5 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-gray-400 transition hover:bg-red-400/10 hover:text-red-300"
          >
            <LogOut size={18} />
            Log Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-h-screen lg:ml-64">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-white/10 bg-[#09090b]/90 px-5 backdrop-blur-xl sm:px-8">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="text-gray-400 hover:text-white lg:hidden"
              aria-label="Open menu"
            >
              <Menu size={23} />
            </button>

            <div>
              <p className="text-xs text-gray-500">Welcome back, Trainer!</p>
              <h2 className="text-lg font-bold">
                {navigation.find(
                  (item) => item.section === activeSection
                )?.name || "Dashboard"}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 text-gray-400 transition hover:bg-white/5 hover:text-white"
              aria-label="Notifications"
            >
              <Bell size={19} />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-yellow-400" />
            </button>

            <div className="flex items-center gap-3 border-l border-white/10 pl-3">
              <div className="hidden text-right sm:block">
                <p className="text-sm font-semibold">{trainerName}</p>
                <p className="text-xs text-gray-500">Beginner Rank</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-yellow-400/30 bg-yellow-400/10 text-lg">
                ⚡
              </div>
            </div>
          </div>
        </header>

        {/* Dynamic Page Content */}
        <div className="mx-auto max-w-7xl p-5 sm:p-8">
          {activeSection === "dashboard" && renderDashboard()}
          {activeSection === "pokemon" && renderPokemonPage()}
          {activeSection === "trainers" && renderTrainers()}
          {activeSection === "gyms" && renderGyms()}
          {activeSection === "explore" && renderExplore()}
          {activeSection === "settings" && renderSettings()}

          <footer className="mt-10 border-t border-white/10 pt-6 text-center text-xs text-gray-600">
            © 2026 PokéPortal. Your Pokémon journey starts here.
          </footer>
        </div>
      </main>

      {/* DELETE confirmation (Pokémon) */}
      {deletePokemonTarget && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 px-5"
          onClick={() => !pokeDeleting && setDeletePokemonTarget(null)}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-pokemon-title"
            aria-describedby="delete-pokemon-desc"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#111114] p-6 shadow-2xl"
          >
            <h3 id="delete-pokemon-title" className="text-lg font-bold">
              Delete {deletePokemonTarget.pokemon_name}?
            </h3>
            <p
              id="delete-pokemon-desc"
              className="mt-2 text-sm leading-relaxed text-gray-400"
            >
              This removes Pokémon #{deletePokemonTarget.pokemon_id} from{" "}
              {deletePokemonTarget.trainer_name ??
                `trainer #${deletePokemonTarget.trainer_id}`}
              &apos;s collection permanently.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                autoFocus
                onClick={() => setDeletePokemonTarget(null)}
                disabled={pokeDeleting}
                className={`${smallButton} px-4 py-2.5`}
              >
                Keep Pokémon
              </button>
              <button
                type="button"
                onClick={confirmDeletePokemon}
                disabled={pokeDeleting}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-red-500 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-red-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-300 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {pokeDeleting ? "Deleting..." : "Delete Pokémon"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE confirmation (trainer) */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 px-5"
          onClick={() => !deleting && setDeleteTarget(null)}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-title"
            aria-describedby="delete-desc"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#111114] p-6 shadow-2xl"
          >
            <h3 id="delete-title" className="text-lg font-bold">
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
                className={`${smallButton} px-4 py-2.5`}
              >
                Keep trainer
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={deleting}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-red-500 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-red-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-300 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deleting ? "Deleting..." : "Delete trainer"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
