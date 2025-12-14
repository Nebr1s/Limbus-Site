"use client";

import { egoApi, identityApi } from "@/lib/api/client";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";

// Combined item type for display
interface DisplayItem {
  id: number;
  name: string;
  type: "ID" | "EGO";
  rarity: string;
  typing: string;
  sinner: string;
  specialty: string;
  imagePath?: string;
}

const typings = ["Slash", "Pierce", "Blunt"];
const rarities = ["0", "00", "000"];
const sinners = [
  "Yi Sang",
  "Faust",
  "Don Quixote",
  "Ryoshu",
  "Meursault",
  "Hong Lu",
  "Heathcliff",
  "Ishmael",
  "Rodion",
  "Sinclair",
  "Outis",
  "Gregor",
];
const specialties = [
  "Tremor",
  "Sinking",
  "Bleed",
  "Burn",
  "Paralyze",
  "Poise",
  "Charge",
  "Count",
];

export default function SearchPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRarity, setSelectedRarity] = useState("All");
  const [selectedSinner, setSelectedSinner] = useState("All");
  const [selectedType, setSelectedType] = useState("All");

  // State for database data
  const [allItems, setAllItems] = useState<DisplayItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch data from database
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch identities and EGOs from API routes
        const [identitiesResponse, egosResponse] = await Promise.all([
          identityApi.getAll(),
          egoApi.getAll(),
        ]);

        const items: DisplayItem[] = [];

        // Process identities
        if (identitiesResponse.success) {
          const identityItems: DisplayItem[] =
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (identitiesResponse.data as any[])
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              .map((identity: any) => {
                // Convert database rarity (1, 2, 3) to display format ("0", "00", "000")
                const rarityMap: Record<number, string> = { 1: "0", 2: "00", 3: "000" };
                const rarity = rarityMap[identity.rarity as number] || "0";
                
                return {
                  id: identity.id as number,
                  name: identity.name as string,
                  type: "ID" as const,
                  rarity: rarity,
                  typing: (identity.typing as string) || "Slash",
                  sinner: ((identity.sinnerName as string) || "Unknown").trim(),
                  specialty: (identity.specialty as string) || "None",
                  imagePath: identity.imagePath as string,
                };
              });
          items.push(...identityItems);
        }

        // Process EGOs
        if (egosResponse.success) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const egoItems: DisplayItem[] = (egosResponse.data as any[])
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            .map((ego: any) => {
              // Convert database rarity (1, 2, 3) to display format ("0", "00", "000")
              const rarityMap: Record<number, string> = { 1: "0", 2: "00", 3: "000" };
              const rarity = rarityMap[ego.rarity as number] || "00";
              
              return {
                id: ego.id as number,
                name: ego.name as string,
                type: "EGO" as const,
                rarity: rarity,
                typing: (ego.typing as string) || "Slash",
                sinner: ((ego.sinnerName as string) || "Unknown").trim(),
                specialty: (ego.specialty as string) || "None",
                imagePath: ego.img1 || ego.imagePath || ego.pfp,
              };
            });
          items.push(...egoItems);
        }

        setAllItems(items);

        // Check for errors
        const errors = [identitiesResponse, egosResponse]
          .filter((response) => !response.success)
          .map((response) => response.error);

        if (errors.length > 0) {
          setError(errors.join(", "));
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to fetch data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const filteredItems = useMemo(() => {
    return allItems.filter((item) => {
      const matchesSearch =
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.sinner.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesRarity =
        selectedRarity === "All" || item.rarity === selectedRarity;
      const matchesSinner =
        selectedSinner === "All" || item.sinner.trim().toLowerCase() === selectedSinner.trim().toLowerCase();
      const matchesType =
        selectedType === "All" || item.type === selectedType;

      return (
        matchesSearch &&
        matchesRarity &&
        matchesSinner &&
        matchesType
      );
    });
  }, [
    allItems,
    searchTerm,
    selectedRarity,
    selectedSinner,
    selectedType,
  ]);

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedRarity("All");
    setSelectedSinner("All");
    setSelectedType("All");
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen">
        <div className="max-w-7xl mx-auto p-4">
          <div className="limbus-card p-6">
            <h1 className="text-3xl font-bold text-accent-text mb-2">ID/EGO Search</h1>
            <div className="animate-pulse space-y-4">
              <div className="h-4 bg-gray-300 rounded w-3/4"></div>
              <div className="h-4 bg-gray-300 rounded w-1/2"></div>
              <div className="h-4 bg-gray-300 rounded w-2/3"></div>
            </div>
            <p className="text-gray-ripe-lemon mt-4">Loading data from database...</p>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen">
        <div className="max-w-7xl mx-auto p-4">
          <div className="limbus-card p-6">
            <h1 className="text-3xl font-bold text-nero mb-2">ID/EGO Search</h1>
            <div className="text-red-500 mb-4">
              <strong>Error loading data:</strong> {error}
            </div>
            <div className="text-sm text-gray-400">
              <p>Make sure your database is running and accessible.</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto p-4">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-ripe-lemon mb-2 text-center">ID/EGO Search</h1>
          <p className="text-accent-text text-center">
            Find the perfect identities and EGOs for your team
          </p>
        </div>

        {/* Search and Filters */}
        <div className="limbus-card p-6 mb-6">
          {/* Search Bar */}
          <div className="mb-6">
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Search identities and EGOs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-1 limbus-input"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-500 transition-colors"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Filters */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            <div>
              <label htmlFor="filter-type" className="block text-sm font-semibold text-ripe-lemon mb-2">
                Type
              </label>
              <select
                id="filter-type"
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="w-full limbus-input"
              >
                <option value="All">All Types</option>
                <option value="ID">ID</option>
                <option value="EGO">E.G.O</option>
              </select>
            </div>

            <div>
              <label htmlFor="filter-rarity" className="block text-sm font-semibold text-ripe-lemon mb-2">
                Rarity
              </label>
              <select
                id="filter-rarity"
                value={selectedRarity}
                onChange={(e) => setSelectedRarity(e.target.value)}
                className="w-full limbus-input"
              >
                <option value="All">All Rarities</option>
                {rarities.map((rarity) => (
                  <option key={rarity} value={rarity}>
                    {rarity}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="filter-sinner" className="block text-sm font-semibold text-ripe-lemon mb-2">
                Sinner
              </label>
              <select
                id="filter-sinner"
                value={selectedSinner}
                onChange={(e) => setSelectedSinner(e.target.value)}
                className="w-full limbus-input"
              >
                <option value="All">Any Sinner</option>
                {sinners.map((sinner) => (
                  <option key={sinner} value={sinner}>
                    {sinner}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end">
              <button
                onClick={clearFilters}
                className="w-full bg-gray-600 text-white border-2 border-gray-600 px-4 py-2 rounded-lg font-semibold transition-all duration-200 hover:bg-gray-500"
              >
                Reset Filters
              </button>
            </div>
          </div>

          {/* Results Count */}
          <div className="text-sm text-gray-400">
            Showing {filteredItems.length} of {allItems.length} items
          </div>
        </div>

        {/* Results Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="limbus-card p-0 overflow-hidden hover:scale-105 transition-transform duration-200 cursor-pointer relative h-64"
            >
              {/* Type Badge - Top Right Corner */}
              <div className="absolute top-2 right-2 z-10">
                <span className={`px-2 py-1 rounded text-xs font-bold ${
                  item.type === "ID" 
                    ? "bg-blue-600 text-white" 
                    : "bg-purple-600 text-white"
                }`}>
                  {item.type === "ID" ? "ID" : "E.G.O"}
                </span>
              </div>

              {/* Background Image */}
              {item.imagePath ? (
                <Image
                  src={item.imagePath}
                  alt={item.name}
                  fill
                  className="object-cover"
                  unoptimized
                />
              ) : (
                <div className="w-full h-full bg-gray-700 flex items-center justify-center">
                  <span className="text-6xl">👤</span>
                </div>
              )}
              
              {/* Dark overlay for text readability */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent"></div>
              
              {/* Text Overlay */}
              <div className="absolute bottom-0 left-0 right-0 p-4">
                <h3 className="text-xl font-bold text-white mb-1 line-clamp-2">
                  {item.name}
                </h3>
                <p className="text-sm text-ripe-lemon mb-3">
                  {item.sinner}
                </p>
                <a
                  href={`/character/${item.id}`}
                  className="w-full limbus-button text-sm py-2 text-center block"
                  onClick={(e) => e.stopPropagation()}
                >
                  View Details
                </a>
              </div>
            </div>
          ))}
        </div>

        {/* No Results */}
        {filteredItems.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-bold text-ripe-lemon mb-2">
              No Results Found
            </h3>
            <p className="text-accent-text mb-4">
              Try adjusting your search terms or filters
            </p>
            <button onClick={clearFilters} className="limbus-button">
              Clear All Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
