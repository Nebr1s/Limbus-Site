"use client";

import Image from "next/image";
import { useMemo, useState } from "react";

// Mock data for IDs and EGOs
const identities = [
  {
    id: 1,
    name: "Yi Sang - Blade Lineage",
    type: "ID",
    rarity: "000",
    typing: "Slash",
    sinner: "Yi Sang",
    specialty: "Tremor",
  },
  {
    id: 2,
    name: "Faust - Lobotomy Corp",
    type: "ID",
    rarity: "00",
    typing: "Pierce",
    sinner: "Faust",
    specialty: "Sinking",
  },
  {
    id: 3,
    name: "Don Quixote - W Corp",
    type: "ID",
    rarity: "000",
    typing: "Blunt",
    sinner: "Don Quixote",
    specialty: "Charge",
  },
  {
    id: 4,
    name: "Ryoshu - Seven Association",
    type: "ID",
    rarity: "00",
    typing: "Slash",
    sinner: "Ryoshu",
    specialty: "Bleed",
  },
  {
    id: 5,
    name: "Meursault - R Corp",
    type: "ID",
    rarity: "000",
    typing: "Blunt",
    sinner: "Meursault",
    specialty: "Tremor",
  },
  {
    id: 6,
    name: "Hong Lu - Liu Association",
    type: "ID",
    rarity: "00",
    typing: "Pierce",
    sinner: "Hong Lu",
    specialty: "Sinking",
  },
  {
    id: 7,
    name: "Heathcliff - LCB",
    type: "ID",
    rarity: "0",
    typing: "Blunt",
    sinner: "Heathcliff",
    specialty: "Bleed",
  },
  {
    id: 8,
    name: "Ishmael - LCB",
    type: "ID",
    rarity: "0",
    typing: "Slash",
    sinner: "Ishmael",
    specialty: "Burn",
  },
  {
    id: 9,
    name: "Rodion - LCB",
    type: "ID",
    rarity: "0",
    typing: "Pierce",
    sinner: "Rodion",
    specialty: "Sinking",
  },
  {
    id: 10,
    name: "Sinclair - LCB",
    type: "ID",
    rarity: "0",
    typing: "Slash",
    sinner: "Sinclair",
    specialty: "Tremor",
  },
  {
    id: 11,
    name: "Outis - Molar Office Fixer",
    type: "ID",
    rarity: "000",
    typing: "Blunt",
    sinner: "Outis",
    specialty: "Tremor",
  },
  {
    id: 12,
    name: "Gregor - LCB",
    type: "ID",
    rarity: "0",
    typing: "Pierce",
    sinner: "Gregor",
    specialty: "Bleed",
  },
];

const egos = [
  {
    id: 13,
    name: "4th Match Flame",
    type: "EGO",
    rarity: "000",
    typing: "Slash",
    sinner: "Yi Sang",
    specialty: "Tremor",
  },
  {
    id: 14,
    name: "Telepole",
    type: "EGO",
    rarity: "00",
    typing: "Pierce",
    sinner: "Faust",
    specialty: "Sinking",
  },
  {
    id: 15,
    name: "Legerdemain",
    type: "EGO",
    rarity: "000",
    typing: "Blunt",
    sinner: "Don Quixote",
    specialty: "Charge",
  },
  {
    id: 16,
    name: "Red Eyes",
    type: "EGO",
    rarity: "00",
    typing: "Slash",
    sinner: "Ryoshu",
    specialty: "Bleed",
  },
  {
    id: 17,
    name: "Pursuance",
    type: "EGO",
    rarity: "000",
    typing: "Blunt",
    sinner: "Meursault",
    specialty: "Tremor",
  },
  {
    id: 18,
    name: "Land of Illusion",
    type: "EGO",
    rarity: "00",
    typing: "Pierce",
    sinner: "Hong Lu",
    specialty: "Sinking",
  },
];

const allItems = [...identities, ...egos];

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
