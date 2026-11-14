
"use client";

import { useState } from "react";
import Link from "next/link";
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
} from "lucide-react";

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

export default function DashboardPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState("");

  const filteredPokemon = pokemon.filter((item) =>
    item.name.toLowerCase().includes(search.toLowerCase())
  );

  const navigation = [
    { name: "Dashboard", icon: LayoutDashboard, active: true },
    { name: "My Pokémon", icon: Zap, active: false },
    { name: "Trainers", icon: Users, active: false },
    { name: "Gyms", icon: Trophy, active: false },
    { name: "Explore", icon: Compass, active: false },
    { name: "Settings", icon: Settings, active: false },
  ];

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
          <Link href="/dashboard" className="flex items-center gap-3">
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
          </Link>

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

              return (
                <button
                  key={item.name}
                  onClick={() => {
                    setSidebarOpen(false);
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                    item.active
                      ? "bg-yellow-400 text-black shadow-lg shadow-yellow-400/10"
                      : "text-gray-400 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <Icon size={19} />
                  {item.name}
                  {item.active && (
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

          <Link
            href="/login"
            className="mt-5 flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-gray-400 transition hover:bg-red-400/10 hover:text-red-300"
          >
            <LogOut size={18} />
            Log Out
          </Link>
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
              <h2 className="text-lg font-bold">Dashboard</h2>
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
                <p className="text-sm font-semibold">Pokémon Trainer</p>
                <p className="text-xs text-gray-500">Beginner Rank</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-yellow-400/30 bg-yellow-400/10 text-lg">
                ⚡
              </div>
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-7xl space-y-8 p-5 sm:p-8">
          {/* Welcome Banner */}
          <section className="relative overflow-hidden rounded-3xl border border-yellow-400/20 bg-gradient-to-br from-[#29200b] via-[#17140e] to-[#111114] p-6 sm:p-9">
            <div className="relative z-10 max-w-xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-yellow-400/20 bg-yellow-400/10 px-3 py-1.5 text-xs font-semibold text-yellow-300">
                <Zap size={13} />
                YOUR TRAINER JOURNEY STARTS HERE
              </div>

              <h1 className="text-3xl font-black leading-tight sm:text-4xl">
                Ready for your next
                <span className="block text-yellow-400">Pokémon adventure?</span>
              </h1>

              <p className="mt-4 max-w-md text-sm leading-6 text-gray-400">
                Manage your Pokémon collection, track your progress, and
                continue your journey to become a Pokémon Champion.
              </p>

              <button
                onClick={() =>
                  document
                    .getElementById("pokemon-collection")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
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
                {
                  title: "Pokémon Collected",
                  value: "24",
                  change: "Total collection",
                  icon: Zap,
                  color: "text-yellow-300 bg-yellow-400/10",
                },
                {
                  title: "Trainer Level",
                  value: "12",
                  change: "Keep leveling up",
                  icon: Trophy,
                  color: "text-purple-300 bg-purple-400/10",
                },
                {
                  title: "Gym Badges",
                  value: "4",
                  change: "4 badges earned",
                  icon: Shield,
                  color: "text-blue-300 bg-blue-400/10",
                },
                {
                  title: "Battles Won",
                  value: "18",
                  change: "Battle record",
                  icon: Swords,
                  color: "text-green-300 bg-green-400/10",
                },
              ].map((stat) => {
                const Icon = stat.icon;

                return (
                  <div
                    key={stat.title}
                    className="rounded-2xl border border-white/10 bg-[#111114] p-5 transition hover:border-yellow-400/20"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-xs text-gray-400">{stat.title}</p>
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.color}`}
                      >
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

          {/* Pokémon Collection */}
          <section id="pokemon-collection">
            <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-bold">My Pokémon</h2>
                <p className="mt-1 text-xs text-gray-500">
                  Your currently featured Pokémon
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative">
                  <Search
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                  />
                  <input
                    type="text"
                    placeholder="Search Pokémon..."
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#111114] py-2.5 pl-10 pr-4 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-yellow-400/50 sm:w-52"
                  />
                </div>

                <button className="flex items-center justify-center gap-2 rounded-xl bg-yellow-400 px-4 py-2.5 text-sm font-bold text-black transition hover:bg-yellow-300">
                  <Plus size={17} />
                  Add Pokémon
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {filteredPokemon.map((item) => (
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

              {filteredPokemon.length === 0 && (
                <div className="col-span-full rounded-2xl border border-dashed border-white/10 p-10 text-center">
                  <p className="text-sm text-gray-400">
                    No Pokémon found matching "{search}".
                  </p>
                </div>
              )}
            </div>
          </section>

          {/* Bottom Section */}
          <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            {/* Recent Activity */}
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
                    <div
                      key={activity.title}
                      className="flex items-start gap-4"
                    >
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${activity.color}`}
                      >
                        <Icon size={18} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="text-sm font-semibold">
                          {activity.title}
                        </h3>
                        <p className="mt-1 text-xs text-gray-500">
                          {activity.description}
                        </p>
                      </div>

                      <span className="shrink-0 text-[10px] text-gray-600">
                        {activity.time}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Trainer Profile */}
            <div className="rounded-2xl border border-white/10 bg-[#111114] p-5">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="font-bold">Trainer Profile</h2>
                <Users size={19} className="text-yellow-400" />
              </div>

              <div className="flex flex-col items-center rounded-2xl bg-gradient-to-b from-yellow-400/10 to-transparent p-5 text-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-yellow-400/30 bg-yellow-400/10 text-4xl">
                  ⚡
                </div>

                <h3 className="mt-4 text-lg font-bold">Pokémon Trainer</h3>
                <p className="mt-1 text-xs text-gray-500">
                  Beginner Trainer
                </p>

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
                    <MapPin size={15} />
                    Region
                  </span>
                  <span className="font-semibold">Kanto</span>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 text-gray-400">
                    <Trophy size={15} />
                    Rank
                  </span>
                  <span className="font-semibold text-yellow-400">
                    Beginner
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Footer */}
          <footer className="border-t border-white/10 pt-6 text-center text-xs text-gray-600">
            © 2026 PokéPortal. Your Pokémon journey starts here.
          </footer>
        </div>
      </main>
    </div>
  );
}
