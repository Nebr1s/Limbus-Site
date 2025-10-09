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
  const [selectedType, setSelectedType] = useState("All");
  const [selectedRarity, setSelectedRarity] = useState("All");
  const [selectedTyping, setSelectedTyping] = useState("All");
  const [selectedSinner, setSelectedSinner] = useState("All");
  const [selectedSpecialty, setSelectedSpecialty] = useState("All");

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
              .map((identity: any) => ({
                id: identity.id as number,
                name: identity.name as string,
                type: "ID" as const,
                rarity: (identity.rarity as number).toString(),
                typing: (identity.typing as string) || "Slash", // Default typing
                sinner: (identity.sinnerName as string) || "Unknown",
                specialty: (identity.specialty as string) || "None",
                imagePath: identity.imagePath as string,
              }));
          items.push(...identityItems);
        }

        // Process EGOs
        if (egosResponse.success) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const egoItems: DisplayItem[] = (egosResponse.data as any[]).map(
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (ego: any) => ({
              id: ego.id as number,
              name: ego.name as string,
              type: "EGO" as const,
              rarity: (ego.rarity as string) || "00", // Default rarity
              typing: (ego.typing as string) || "Slash",
              sinner: (ego.sinnerName as string) || "Unknown",
              specialty: (ego.specialty as string) || "None",
              imagePath: ego.imagePath as string,
            })
          );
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
      const matchesType = selectedType === "All" || item.type === selectedType;
      const matchesRarity =
        selectedRarity === "All" || item.rarity === selectedRarity;
      const matchesTyping =
        selectedTyping === "All" || item.typing === selectedTyping;
      const matchesSinner =
        selectedSinner === "All" || item.sinner === selectedSinner;
      const matchesSpecialty =
        selectedSpecialty === "All" || item.specialty === selectedSpecialty;

      return (
        matchesSearch &&
        matchesType &&
        matchesRarity &&
        matchesTyping &&
        matchesSinner &&
        matchesSpecialty
      );
    });
  }, [
    allItems,
    searchTerm,
    selectedType,
    selectedRarity,
    selectedTyping,
    selectedSinner,
    selectedSpecialty,
  ]);

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedType("All");
    setSelectedRarity("All");
    setSelectedTyping("All");
    setSelectedSinner("All");
    setSelectedSpecialty("All");
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100">
        <div className="max-w-7xl mx-auto p-4">
          <div className="limbus-card p-6">
            <h1 className="text-3xl font-bold text-nero mb-2">ID/EGO Search</h1>
            <div className="animate-pulse space-y-4">
              <div className="h-4 bg-gray-300 rounded w-3/4"></div>
              <div className="h-4 bg-gray-300 rounded w-1/2"></div>
              <div className="h-4 bg-gray-300 rounded w-2/3"></div>
            </div>
            <p className="text-gray-400 mt-4">Loading data from database...</p>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-gray-100">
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
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-7xl mx-auto p-4">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-nero mb-2">ID/EGO Search</h1>
          <p className="text-gray-600">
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

          {/* Filter Row 1 */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
            <div>
              <label className="block text-sm font-semibold text-ripe-lemon mb-2">
                Type
              </label>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="w-full limbus-input"
              >
                <option value="All">All Types</option>
                <option value="ID">Identities</option>
                <option value="EGO">EGOs</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-ripe-lemon mb-2">
                Rarity
              </label>
              <select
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
              <label className="block text-sm font-semibold text-ripe-lemon mb-2">
                Typing
              </label>
              <select
                value={selectedTyping}
                onChange={(e) => setSelectedTyping(e.target.value)}
                className="w-full limbus-input"
              >
                <option value="All">All Typings</option>
                {typings.map((typing) => (
                  <option key={typing} value={typing}>
                    {typing}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-ripe-lemon mb-2">
                Sinner
              </label>
              <select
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
          </div>

          {/* Filter Row 2 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-semibold text-ripe-lemon mb-2">
                Specialty
              </label>
              <select
                value={selectedSpecialty}
                onChange={(e) => setSelectedSpecialty(e.target.value)}
                className="w-full limbus-input"
              >
                <option value="All">Any Specialty</option>
                {specialties.map((specialty) => (
                  <option key={specialty} value={specialty}>
                    {specialty}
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
              className="limbus-card p-4 hover:scale-105 transition-transform duration-200"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-12 h-12 relative rounded-lg overflow-hidden">
                    <Image
                      src={`/images/${item.sinner.replace(/\s+/g, "_")}.png`}
                      alt={item.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <div className="text-xs text-ripe-lemon font-bold">
                      {item.rarity}
                    </div>
                    <div className="text-xs text-gray-400">{item.type}</div>
                  </div>
                </div>
                <div className="text-xs bg-nero text-ripe-lemon px-2 py-1 rounded">
                  {item.typing}
                </div>
              </div>

              <h3 className="text-lg font-bold text-white mb-2 line-clamp-2">
                {item.name}
              </h3>

              <div className="space-y-1 text-sm">
                <div className="text-gray-400">
                  <span className="text-ripe-lemon">Sinner:</span> {item.sinner}
                </div>
                <div className="text-gray-400">
                  <span className="text-ripe-lemon">Specialty:</span>{" "}
                  {item.specialty}
                </div>
              </div>

              <div className="mt-4 flex gap-2">
                <a
                  href={`/character/${item.id}`}
                  className="flex-1 limbus-button text-sm py-2 text-center"
                >
                  View Details
                </a>
                <button className="px-3 py-2 bg-tamarillo text-white rounded-lg hover:bg-white hover:text-tamarillo transition-colors text-sm">
                  Add to Team
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* No Results */}
        {filteredItems.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-bold text-nero mb-2">
              No Results Found
            </h3>
            <p className="text-gray-600 mb-4">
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
