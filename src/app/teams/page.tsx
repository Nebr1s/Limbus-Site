"use client";

import Image from "next/image";
import { useState } from "react";

// Mock character data
const characters = [
  {
    id: 1,
    name: "Yi Sang",
    identityName: "Blade Lineage",
    level: 9,
    title: "LCB Sinner",
    rarity: "000",
    typing: "Slash",
    image: "👤",
  },
  {
    id: 2,
    name: "Faust",
    identityName: "The One Who Grips",
    level: 9,
    title: "LCB Sinner",
    rarity: "000",
    typing: "Pierce",
    image: "👤",
  },
  {
    id: 3,
    name: "Don Quixote",
    level: 9,
    title: "LCB Sinner",
    rarity: "000",
    typing: "Blunt",
    image: "👤",
  },
  {
    id: 4,
    name: "Ryoshu",
    level: 9,
    title: "LCB Sinner",
    rarity: "000",
    typing: "Slash",
    image: "👤",
  },
  {
    id: 5,
    name: "Meursault",
    level: 9,
    title: "LCB Sinner",
    rarity: "000",
    typing: "Blunt",
    image: "👤",
  },
  {
    id: 6,
    name: "Hong Lu",
    level: 9,
    title: "LCB Sinner",
    rarity: "000",
    typing: "Pierce",
    image: "👤",
  },
  {
    id: 7,
    name: "Heathcliff",
    level: 9,
    title: "LCB Sinner",
    rarity: "000",
    typing: "Blunt",
    image: "👤",
  },
  {
    id: 8,
    name: "Ishmael",
    level: 9,
    title: "LCB Sinner",
    rarity: "000",
    typing: "Slash",
    image: "👤",
  },
  {
    id: 9,
    name: "Rodion",
    level: 9,
    title: "LCB Sinner",
    rarity: "000",
    typing: "Pierce",
    image: "👤",
  },
  {
    id: 10,
    name: "Sinclair",
    level: 9,
    title: "LCB Sinner",
    rarity: "000",
    typing: "Slash",
    image: "👤",
  },
  {
    id: 11,
    name: "Outis",
    identityName: "Molar Office Fixer",
    level: 9,
    title: "LCB Sinner",
    rarity: "000",
    typing: "Blunt",
    image: "👤",
  },
  {
    id: 12,
    name: "Gregor",
    level: 9,
    title: "LCB Sinner",
    rarity: "000",
    typing: "Pierce",
    image: "👤",
  },
];

const teams = [
  {
    id: 1,
    name: "Team #1",
    characters: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  },
  { id: 2, name: "Team #2", characters: [] },
  { id: 3, name: "Team #3", characters: [] },
  { id: 4, name: "Team #4", characters: [] },
  { id: 5, name: "Team #5", characters: [] },
];

export default function TeamsPage() {
  const [selectedTeam, setSelectedTeam] = useState(1);
  const [selectedCharacters, setSelectedCharacters] = useState<number[]>([]);
  const [isEditing, setIsEditing] = useState(false);

  const currentTeam = teams.find((team) => team.id === selectedTeam);
  const teamCharacters = characters.filter((char) =>
    currentTeam?.characters.includes(char.id)
  );

  const handleCharacterSelect = (characterId: number) => {
    if (selectedCharacters.includes(characterId)) {
      setSelectedCharacters(
        selectedCharacters.filter((id) => id !== characterId)
      );
    } else if (selectedCharacters.length < 12) {
      setSelectedCharacters([...selectedCharacters, characterId]);
    }
  };

  const handleSaveTeam = () => {
    // Here you would save the team configuration
    console.log("Saving team:", selectedCharacters);
    setIsEditing(false);
  };

  return (
    <div className="lg:h-screen bg-gray-100 lg:overflow-hidden">
      <div className="max-w-7xl mx-auto p-4 lg:max-w-none lg:p-0 lg:h-full flex flex-col">
        {/* Header */}
        <div className="mb-6 lg:pt-8">
          <h1 className="text-3xl font-bold text-nero mb-2 text-center">
            Teams
          </h1>
          <p className="text-gray-600 text-center">
            Build and manage your character teams
          </p>
        </div>

        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:px-4">
          {/* Desktop: Teams on Left */}
          <div className="hidden lg:block lg:col-span-1">
            <div className="limbus-card p-4 flex flex-col">
              <h3 className="text-lg font-bold text-ripe-lemon mb-4">Teams</h3>
              <div className="space-y-2 flex-1">
                {teams.map((team) => (
                  <button
                    key={team.id}
                    onClick={() => setSelectedTeam(team.id)}
                    className={`w-full p-3 rounded-lg border-2 transition-all duration-200 ${
                      selectedTeam === team.id
                        ? "border-ripe-lemon bg-ripe-lemon text-nero"
                        : "border-gray-600 bg-gray-700 text-gray-300 hover:border-ripe-lemon"
                    }`}
                  >
                    <div className="font-semibold">{team.name}</div>
                  </button>
                ))}
              </div>

              <div className="mt-4 pt-4 border-t border-gray-600">
                <h3 className="text-lg font-bold text-ripe-lemon mb-4">
                  Actions
                </h3>
                <div className="space-y-2">
                  <button
                    onClick={() => setIsEditing(!isEditing)}
                    className="w-full limbus-button"
                  >
                    {isEditing ? "Cancel" : "Edit Team"}
                  </button>
                  {isEditing && (
                    <button
                      onClick={handleSaveTeam}
                      className="w-full bg-tamarillo text-white border-2 border-tamarillo px-4 py-2 rounded-lg font-semibold transition-all duration-200 hover:bg-white hover:text-tamarillo"
                    >
                      Save Team
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Mobile: Teams and Actions Sidebar */}
          <div className="lg:hidden grid grid-cols-1 gap-6">
            <div className="limbus-card p-4">
              <h3 className="text-lg font-bold text-ripe-lemon mb-4">Teams</h3>
              <div className="space-y-2">
                {teams.map((team) => (
                  <button
                    key={team.id}
                    onClick={() => setSelectedTeam(team.id)}
                    className={`w-full p-3 rounded-lg border-2 transition-all duration-200 ${
                      selectedTeam === team.id
                        ? "border-ripe-lemon bg-ripe-lemon text-nero"
                        : "border-gray-600 bg-gray-700 text-gray-300 hover:border-ripe-lemon"
                    }`}
                  >
                    <div className="font-semibold">{team.name}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="limbus-card p-4">
              <h3 className="text-lg font-bold text-ripe-lemon mb-4">
                Actions
              </h3>
              <div className="space-y-2">
                <button
                  onClick={() => setIsEditing(!isEditing)}
                  className="w-full limbus-button"
                >
                  {isEditing ? "Cancel" : "Edit Team"}
                </button>
                {isEditing && (
                  <button
                    onClick={handleSaveTeam}
                    className="w-full bg-tamarillo text-white border-2 border-tamarillo px-4 py-2 rounded-lg font-semibold transition-all duration-200 hover:bg-white hover:text-tamarillo"
                  >
                    Save Team
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Character Selection - Center */}
          <div className="lg:col-span-10 flex-1">
            <div className="limbus-card p-4 flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-ripe-lemon">
                  {currentTeam?.name} - Character Selection
                </h2>
                {isEditing && (
                  <span className="text-sm text-gray-400">
                    {selectedCharacters.length}/12 selected
                  </span>
                )}
              </div>

              {/* Character Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {characters.map((character) => {
                  const isSelected = selectedCharacters.includes(character.id);
                  const isInTeam = currentTeam?.characters.includes(
                    character.id
                  );

                  return (
                    <div
                      key={character.id}
                      className={`relative cursor-pointer transition-all duration-200 ${
                        isEditing
                          ? isSelected
                            ? "ring-2 ring-ripe-lemon scale-105"
                            : "hover:scale-105"
                          : isInTeam
                          ? "ring-2 ring-ripe-lemon"
                          : "hover:scale-105"
                      }`}
                      onClick={() =>
                        isEditing && handleCharacterSelect(character.id)
                      }
                    >
                      <div className="limbus-card p-0 text-center relative overflow-hidden h-48 lg:h-80">
                        <Image
                          src={`/images/${
                            character.identityName || character.name
                          }.png`}
                          alt={character.name}
                          fill
                          className="object-cover"
                        />
                        <div className="absolute bottom-0 left-0 right-0 p-2">
                          <div className="text-sm font-semibold text-white">
                            {character.identityName || character.name}
                          </div>
                        </div>
                      </div>

                      {/* Selection indicator */}
                      {isEditing && isSelected && (
                        <div className="absolute -top-2 -right-2 w-6 h-6 bg-ripe-lemon rounded-full flex items-center justify-center">
                          <span className="text-nero font-bold text-sm">✓</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Desktop: Team Stats on Right */}
          <div className="hidden lg:block lg:col-span-1">
            <div className="limbus-card p-4">
              <h3 className="text-lg font-bold text-ripe-lemon mb-4">
                Team Statistics
              </h3>
              <div className="space-y-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-ripe-lemon">3</div>
                  <div className="text-sm text-gray-400">Element Types</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-ripe-lemon">A+</div>
                  <div className="text-sm text-gray-400">Team Rating</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile: Team Stats */}
        <div className="lg:hidden mt-6">
          <div className="limbus-card p-6">
            <h3 className="text-xl font-bold text-ripe-lemon mb-4">
              Team Statistics
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-ripe-lemon">3</div>
                <div className="text-sm text-gray-400">Element Types</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-ripe-lemon">A+</div>
                <div className="text-sm text-gray-400">Team Rating</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
