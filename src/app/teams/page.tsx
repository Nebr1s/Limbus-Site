"use client";

import Image from "next/image";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { identityApi } from "@/lib/api/client";

// Base 12 sinners (sinner_id 1-12)
const BASE_SINNERS = [
  { sinnerId: 1, name: "Yi Sang" },
  { sinnerId: 2, name: "Faust" },
  { sinnerId: 3, name: "Don Quixote" },
  { sinnerId: 4, name: "Ryoshu" },
  { sinnerId: 5, name: "Meursault" },
  { sinnerId: 6, name: "Hong Lu" },
  { sinnerId: 7, name: "Heathcliff" },
  { sinnerId: 8, name: "Ishmael" },
  { sinnerId: 9, name: "Rodion" },
  { sinnerId: 10, name: "Sinclair" },
  { sinnerId: 11, name: "Outis" },
  { sinnerId: 12, name: "Gregor" },
];

interface Team {
  id: number;
  name: string;
  // Maps sinner_id to identity_id
  characters: Record<number, number | null>;
  dbId?: number; // Database ID if saved
}

// Map sinner IDs to database column names
const SINNER_TO_COLUMN: Record<number, string> = {
  1: "yisang_id",
  2: "faust_id",
  3: "don_id",
  4: "ryoshu_id",
  5: "meursault_id",
  6: "hong_lu_id",
  7: "heathcliff_id",
  8: "ishmael_id",
  9: "rodion_id",
  10: "sinclair_id",
  11: "outis_id",
  12: "gregor_id",
};

export default function TeamsPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [teams, setTeams] = useState<Team[]>([]);
  const [selectedTeam, setSelectedTeam] = useState<number | null>(null);
  const [showAddTeamModal, setShowAddTeamModal] = useState(false);
  const [newTeamName, setNewTeamName] = useState("");
  const [showRenameModal, setShowRenameModal] = useState(false);
  const [renameValue, setRenameValue] = useState("");
  const [showIdentityModal, setShowIdentityModal] = useState(false);
  const [selectedSinner, setSelectedSinner] = useState<number | null>(null);
  const [availableIdentities, setAvailableIdentities] = useState<any[]>([]);
  const [loadingIdentities, setLoadingIdentities] = useState(false);
  const [identityData, setIdentityData] = useState<Record<number, any>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const currentTeam = teams.find((team) => team.id === selectedTeam);

  // Check authentication and load teams
  useEffect(() => {
    const checkAuth = async () => {
      try {
        // Check localStorage for user
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
          const userData = JSON.parse(storedUser);
          setUser(userData);
          
          // Load teams from database
          const response = await fetch(`/api/teams?userId=${userData.id}`);
          if (response.ok) {
            const data = await response.json();
            if (data.success && data.data) {
              // Convert database teams to local format
              const convertedTeams: Team[] = data.data.map((dbTeam: any, idx: number) => {
                const characters: Record<number, number | null> = {};
                BASE_SINNERS.forEach((sinner) => {
                  const colName = SINNER_TO_COLUMN[sinner.sinnerId];
                  characters[sinner.sinnerId] = dbTeam[colName] || null;
                });
                
                return {
                  id: Date.now() + idx, // Temporary local ID
                  dbId: dbTeam.id,
                  name: dbTeam.name,
                  characters,
                };
              });
              
              setTeams(convertedTeams);
              if (convertedTeams.length > 0) {
                setSelectedTeam(convertedTeams[0].id);
              }
            }
          }
        }
      } catch (error) {
        console.error("Failed to load teams:", error);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  // Fetch identity data for display
  useEffect(() => {
    const fetchIdentityData = async () => {
      if (!currentTeam) return;
      
      const identityIds = Object.values(currentTeam.characters).filter(
        (id): id is number => id !== null
      );
      
      const uniqueIds = [...new Set(identityIds)];
      
      // Fetch all identities - React will handle deduplication via functional updates
      const fetchPromises = uniqueIds.map(async (id) => {
        try {
          const response = await identityApi.getById(id);
          if (response.success && response.data) {
            return { id, data: response.data };
          }
        } catch (error) {
          console.error(`Failed to fetch identity ${id}:`, error);
        }
        return null;
      });
      
      const results = await Promise.all(fetchPromises);
      const newData: Record<number, any> = {};
      results.forEach((result) => {
        if (result) {
          newData[result.id] = result.data;
        }
      });
      
      // Update state only with new data (functional update ensures we don't overwrite)
      if (Object.keys(newData).length > 0) {
        setIdentityData((prev) => {
          const updated = { ...prev };
          let hasNew = false;
          Object.entries(newData).forEach(([id, data]) => {
            const numId = Number(id);
            if (!updated[numId]) {
              updated[numId] = data;
              hasNew = true;
            }
          });
          return hasNew ? updated : prev;
        });
      }
    };

    fetchIdentityData();
  }, [currentTeam]);

  const handleAddTeam = () => {
    setNewTeamName("");
    setShowAddTeamModal(true);
  };

  const handleCreateTeam = async () => {
    if (!newTeamName.trim()) return;
    if (!user) {
      router.push("/login");
      return;
    }

    const newTeam: Team = {
      id: Date.now(),
      name: newTeamName.trim(),
      // Initialize with all 12 sinners, but no identities selected yet (null)
      characters: BASE_SINNERS.reduce((acc, sinner) => {
        acc[sinner.sinnerId] = null;
        return acc;
      }, {} as Record<number, number | null>),
    };

    setTeams([...teams, newTeam]);
    setSelectedTeam(newTeam.id);
    setShowAddTeamModal(false);
    setNewTeamName("");

    // Save to database
    await saveTeamToDatabase(newTeam);
  };

  const saveTeamToDatabase = async (team: Team) => {
    if (!user || saving) return;

    setSaving(true);
    try {
      // Convert characters to database format
      const teamData: any = {
        name: team.name,
        visibility: "private",
        user_id: user.id,
      };

      BASE_SINNERS.forEach((sinner) => {
        const colName = SINNER_TO_COLUMN[sinner.sinnerId];
        teamData[colName] = team.characters[sinner.sinnerId] || null;
      });

      if (team.dbId) {
        // Update existing team
        const response = await fetch(`/api/teams/${team.dbId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(teamData),
        });

        if (!response.ok) {
          throw new Error("Failed to update team");
        }
      } else {
        // Create new team
        const response = await fetch("/api/teams", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(teamData),
        });

        if (response.ok) {
          const data = await response.json();
          if (data.success && data.data) {
            // Update team with database ID
            setTeams((prevTeams) =>
              prevTeams.map((t) =>
                t.id === team.id ? { ...t, dbId: data.data.id } : t
              )
            );
          }
        } else {
          throw new Error("Failed to create team");
        }
      }
    } catch (error) {
      console.error("Failed to save team:", error);
      alert("Failed to save team. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleRenameTeam = async () => {
    if (!renameValue.trim() || !selectedTeam) return;
    if (!user) {
      router.push("/login");
      return;
    }

    const updatedTeam = {
      ...currentTeam!,
      name: renameValue.trim(),
    };

    setTeams(
      teams.map((team) =>
        team.id === selectedTeam ? updatedTeam : team
      )
    );
    setShowRenameModal(false);
    setRenameValue("");

    // Save to database
    await saveTeamToDatabase(updatedTeam);
  };

  const handleOpenRename = () => {
    if (!currentTeam) return;
    setRenameValue(currentTeam.name);
    setShowRenameModal(true);
  };

  const handleSinnerClick = async (sinnerId: number) => {
    setSelectedSinner(sinnerId);
    setLoadingIdentities(true);
    setShowIdentityModal(true);

    try {
      const response = await identityApi.getAll({ sinner: sinnerId });
      console.log("API Response for sinner", sinnerId, ":", response);
      if (response.success && response.data) {
        console.log("Identities found:", response.data.length, response.data);
        setAvailableIdentities(response.data);
      } else {
        console.log("No identities - success:", response.success, "data:", response.data);
        setAvailableIdentities([]);
      }
    } catch (error) {
      console.error("Failed to fetch identities:", error);
      setAvailableIdentities([]);
    } finally {
      setLoadingIdentities(false);
    }
  };

  const handleSelectIdentity = async (identityId: number) => {
    if (!selectedTeam || !selectedSinner) return;

    const updatedTeam = {
      ...currentTeam!,
      characters: {
        ...currentTeam!.characters,
        [selectedSinner]: identityId,
      },
    };

    setTeams(
      teams.map((team) =>
        team.id === selectedTeam ? updatedTeam : team
      )
    );

    // Fetch the new identity data
    identityApi.getById(identityId).then((response) => {
      if (response.success && response.data) {
        setIdentityData({
          ...identityData,
          [identityId]: response.data,
        });
      }
    });

    setShowIdentityModal(false);
    setSelectedSinner(null);

    // Auto-save to database if user is logged in
    if (user) {
      await saveTeamToDatabase(updatedTeam);
    }
  };

  const handleRemoveIdentity = async (sinnerId: number) => {
    if (!selectedTeam) return;

    const updatedTeam = {
      ...currentTeam!,
      characters: {
        ...currentTeam!.characters,
        [sinnerId]: null,
      },
    };

    setTeams(
      teams.map((team) =>
        team.id === selectedTeam ? updatedTeam : team
      )
    );

    // Auto-save to database if user is logged in
    if (user) {
      await saveTeamToDatabase(updatedTeam);
    }
  };

  const handleDeleteTeam = async () => {
    if (!selectedTeam || !currentTeam) return;
    if (!user) {
      router.push("/login");
      return;
    }

    // Delete from database if it exists
    if (currentTeam.dbId) {
      try {
        const response = await fetch(`/api/teams/${currentTeam.dbId}?userId=${user.id}`, {
          method: "DELETE",
        });
        if (!response.ok) {
          throw new Error("Failed to delete team");
        }
      } catch (error) {
        console.error("Failed to delete team:", error);
        alert("Failed to delete team. Please try again.");
        return;
      }
    }

    const newTeams = teams.filter((team) => team.id !== selectedTeam);
    setTeams(newTeams);
    setSelectedTeam(newTeams.length > 0 ? newTeams[0].id : null);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="text-2xl font-bold text-ripe-lemon mb-4">Loading...</div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-100">
        <div className="max-w-7xl mx-auto p-4 md:p-4 lg:p-6 flex flex-col">
          <div className="mb-4 md:mb-6">
            <h1 className="text-2xl md:text-3xl font-bold text-nero mb-2 text-center">
              Teams
            </h1>
            <p className="text-sm md:text-base text-gray-600 text-center">
              Build and manage your character teams
            </p>
          </div>
          <div className="limbus-card p-8 text-center">
            <h2 className="text-2xl font-bold text-ripe-lemon mb-4">
              Login Required
            </h2>
            <p className="text-gray-400 mb-6">
              You need to be logged in to save and manage your teams.
            </p>
            <div className="flex gap-4 justify-center">
              <Link href="/login" className="limbus-button">
                Login / Sign Up
              </Link>
              <Link href="/" className="bg-gray-600 text-white border-2 border-gray-600 px-6 py-2 rounded-lg font-semibold transition-all duration-200 hover:bg-gray-500">
                Back to Home
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-7xl mx-auto p-4 md:p-4 lg:p-6 flex flex-col">
        {/* Header - always visible */}
        <div className="mb-4 md:mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-nero mb-2 text-center">
            Teams
          </h1>
          <p className="text-sm md:text-base text-gray-600 text-center">
            Build and manage your character teams
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-3 lg:gap-4">
          {/* Desktop/Laptop: Teams on Left - wider */}
          <div className="hidden md:block md:col-span-3 lg:col-span-2">
            <div className="limbus-card p-2 md:p-3 lg:p-4 flex flex-col sticky top-20 md:top-24">
              <h3 className="text-sm md:text-base lg:text-lg font-bold text-ripe-lemon mb-2 md:mb-3 lg:mb-4">
                Teams
              </h3>
              <div className="space-y-1.5 md:space-y-2">
                {teams.map((team) => (
                  <button
                    key={team.id}
                    onClick={() => setSelectedTeam(team.id)}
                    className={`w-full p-2 md:p-2.5 lg:p-3 rounded-lg border-2 transition-all duration-200 text-xs md:text-sm ${
                      selectedTeam === team.id
                        ? "border-ripe-lemon bg-ripe-lemon text-nero"
                        : "border-gray-600 bg-gray-700 text-gray-300 hover:border-ripe-lemon"
                    }`}
                  >
                    <div className="font-semibold truncate">{team.name}</div>
                  </button>
                ))}
                <button
                  onClick={handleAddTeam}
                  className="w-full p-2 md:p-2.5 lg:p-3 rounded-lg border-2 border-dashed border-gray-600 bg-gray-700 text-gray-300 hover:border-ripe-lemon hover:text-ripe-lemon transition-all duration-200 text-xs md:text-sm"
                >
                  + Add a Team
                </button>
              </div>

              {currentTeam && (
                <div className="mt-3 md:mt-4 pt-3 md:pt-4 border-t border-gray-600">
                  <h3 className="text-sm md:text-base lg:text-lg font-bold text-ripe-lemon mb-2 md:mb-3 lg:mb-4">
                    Actions
                  </h3>
                  <div className="space-y-2">
                    <button
                      onClick={handleOpenRename}
                      className="w-full limbus-button text-xs md:text-sm py-1.5 md:py-2"
                    >
                      Rename Team
                    </button>
                    <button
                      onClick={handleDeleteTeam}
                      className="w-full bg-red-600 text-white border-2 border-red-600 px-3 md:px-4 py-1.5 md:py-2 rounded-lg font-semibold text-xs md:text-sm transition-all duration-200 hover:bg-white hover:text-red-600"
                    >
                      Delete Team
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Mobile: Teams and Actions Sidebar */}
          <div className="md:hidden grid grid-cols-1 gap-4 md:gap-6">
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
                <button
                  onClick={handleAddTeam}
                  className="w-full p-3 rounded-lg border-2 border-dashed border-gray-600 bg-gray-700 text-gray-300 hover:border-ripe-lemon hover:text-ripe-lemon transition-all duration-200"
                >
                  + Add a Team
                </button>
              </div>
            </div>

            {currentTeam && (
              <div className="limbus-card p-4">
                <h3 className="text-lg font-bold text-ripe-lemon mb-4">
                  Actions
                </h3>
                <div className="space-y-2">
                  <button
                    onClick={handleOpenRename}
                    className="w-full limbus-button"
                  >
                    Rename Team
                  </button>
                  <button
                    onClick={handleDeleteTeam}
                    className="w-full bg-red-600 text-white border-2 border-red-600 px-4 py-2 rounded-lg font-semibold transition-all duration-200 hover:bg-white hover:text-red-600"
                  >
                    Delete Team
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Character Selection - Center - narrower */}
          <div className="md:col-span-6 lg:col-span-8 min-w-0">
            {currentTeam ? (
              <div className="limbus-card p-2 md:p-3 lg:p-4 flex flex-col">
                <div className="flex items-center justify-between mb-2 md:mb-3 lg:mb-4">
                  <h2 className="text-base md:text-lg lg:text-xl xl:text-2xl font-bold text-ripe-lemon truncate">
                    {currentTeam.name}
                  </h2>
                </div>

                {/* Character Grid - Show 12 sinners */}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-2 md:gap-2.5 lg:gap-3">
                  {BASE_SINNERS.map((sinner) => {
                    const identityId = currentTeam.characters[sinner.sinnerId];
                    const identity = identityId ? identityData[identityId] : null;

                    return (
                      <div
                        key={sinner.sinnerId}
                        className="relative cursor-pointer transition-all duration-200 hover:scale-105"
                        onClick={() => handleSinnerClick(sinner.sinnerId)}
                      >
                        <div className="limbus-card p-0 text-center relative overflow-hidden aspect-square w-full">
                          {identity?.imagePath ? (
                            <Image
                              src={identity.imagePath}
                              alt={identity.name || sinner.name}
                              fill
                              className="object-cover object-center"
                              unoptimized
                            />
                          ) : (
                            <div className="w-full h-full bg-gray-700 flex items-center justify-center">
                              <span className="text-4xl">👤</span>
                            </div>
                          )}
                          {identity && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRemoveIdentity(sinner.sinnerId);
                              }}
                              className="absolute top-1 right-1 w-6 h-6 bg-red-600 rounded-full flex items-center justify-center text-white text-sm font-bold hover:bg-red-700 z-10"
                              title="Remove identity"
                            >
                              ×
                            </button>
                          )}
                          <div className="absolute bottom-0 left-0 right-0 p-1.5 md:p-2 bg-gradient-to-t from-black/80 to-transparent">
                            <div className="text-xs md:text-sm font-semibold text-white truncate">
                              {identity?.name || sinner.name}
                            </div>
                          </div>
                        </div>
                        {!identity && (
                          <div className="absolute inset-0 border-2 border-dashed border-gray-500 flex items-center justify-center pointer-events-none">
                            <span className="text-gray-400 text-xs">Click to select</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="limbus-card p-2 md:p-3 lg:p-4 flex flex-col items-center justify-center min-h-[400px]">
                <p className="text-gray-400 text-center mb-4">
                  No team selected. Create a new team to get started.
                </p>
                <button onClick={handleAddTeam} className="limbus-button">
                  + Add a Team
                </button>
              </div>
            )}
          </div>

          {/* Desktop/Laptop: Team Stats on Right - wider */}
          <div className="hidden md:block md:col-span-3 lg:col-span-2">
            <div className="flex flex-col gap-3 md:gap-4">
              {/* User Info Box */}
              <div className="limbus-card p-2 md:p-3 lg:p-4">
                <h3 className="text-sm md:text-base lg:text-lg font-bold text-ripe-lemon mb-2 md:mb-3 lg:mb-4">
                  User Info
                </h3>
                <div className="space-y-2">
                  <div className="w-full limbus-button text-xs md:text-sm py-1.5 md:py-2 text-center">
                    {user.username}
                  </div>
                  <button
                    onClick={async () => {
                      await fetch("/api/auth/logout", { method: "POST" });
                      localStorage.removeItem("user");
                      router.push("/login");
                    }}
                    className="w-full bg-red-600 text-white border-2 border-red-600 px-3 md:px-4 py-1.5 md:py-2 rounded-lg font-semibold text-xs md:text-sm transition-all duration-200 hover:bg-white hover:text-red-600"
                  >
                    Logout
                  </button>
                </div>
              </div>

              {/* Team Statistics Box */}
              <div className="limbus-card p-2 md:p-3 lg:p-4 sticky top-20 md:top-24">
                <h3 className="text-sm md:text-base lg:text-lg font-bold text-ripe-lemon mb-2 md:mb-3 lg:mb-4">
                  Team Statistics
                </h3>
              <div className="space-y-3 md:space-y-4">
                <div className="text-center">
                  <div className="text-xl md:text-2xl font-bold text-ripe-lemon">
                    {currentTeam
                      ? Object.values(currentTeam.characters).filter((id) => id !== null).length
                      : 0}
                  </div>
                  <div className="text-xs md:text-sm text-gray-400">
                    Characters
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-xl md:text-2xl font-bold text-ripe-lemon">
                    {currentTeam
                      ? new Set(
                          Object.values(currentTeam.characters)
                            .filter((id): id is number => id !== null)
                            .map((id) => identityData[id]?.typing)
                            .filter(Boolean)
                        ).size
                      : 0}
                  </div>
                  <div className="text-xs md:text-sm text-gray-400">
                    Element Types
                  </div>
                </div>
              </div>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile: User Info */}
        <div className="md:hidden mt-4 md:mt-6">
          <div className="limbus-card p-6">
            <h3 className="text-xl font-bold text-ripe-lemon mb-4">
              User Info
            </h3>
            <div className="space-y-3">
              <div className="w-full limbus-button text-center py-2">
                {user.username}
              </div>
              <button
                onClick={async () => {
                  await fetch("/api/auth/logout", { method: "POST" });
                  localStorage.removeItem("user");
                  router.push("/login");
                }}
                className="w-full bg-red-600 text-white border-2 border-red-600 px-4 py-2 rounded-lg font-semibold transition-all duration-200 hover:bg-white hover:text-red-600"
              >
                Logout
              </button>
            </div>
          </div>
        </div>

        {/* Mobile: Team Stats */}
        {currentTeam && (
          <div className="md:hidden mt-4 md:mt-6">
            <div className="limbus-card p-6">
              <h3 className="text-xl font-bold text-ripe-lemon mb-4">
                Team Statistics
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-ripe-lemon">
                    {Object.values(currentTeam.characters).filter((id) => id !== null).length}
                  </div>
                  <div className="text-sm text-gray-400">Characters</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-ripe-lemon">
                    {new Set(
                      Object.values(currentTeam.characters)
                        .filter((id): id is number => id !== null)
                        .map((id) => identityData[id]?.typing)
                        .filter(Boolean)
                    ).size}
                  </div>
                  <div className="text-sm text-gray-400">Element Types</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Add Team Modal */}
      {showAddTeamModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="limbus-card p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-bold text-ripe-lemon mb-4">
              Create New Team
            </h3>
            <input
              type="text"
              value={newTeamName}
              onChange={(e) => setNewTeamName(e.target.value)}
              placeholder="Enter team name..."
              className="w-full p-3 bg-gray-700 border-2 border-gray-600 rounded-lg text-white mb-4 focus:border-ripe-lemon focus:outline-none"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleCreateTeam();
                } else if (e.key === "Escape") {
                  setShowAddTeamModal(false);
                }
              }}
              autoFocus
            />
            <div className="flex gap-2">
              <button
                onClick={handleCreateTeam}
                className="flex-1 limbus-button"
                disabled={!newTeamName.trim()}
              >
                Create
              </button>
              <button
                onClick={() => {
                  setShowAddTeamModal(false);
                  setNewTeamName("");
                }}
                className="flex-1 bg-gray-600 text-white border-2 border-gray-600 px-4 py-2 rounded-lg font-semibold transition-all duration-200 hover:bg-gray-500"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rename Team Modal */}
      {showRenameModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="limbus-card p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-bold text-ripe-lemon mb-4">
              Rename Team
            </h3>
            <input
              type="text"
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              placeholder="Enter new team name..."
              className="w-full p-3 bg-gray-700 border-2 border-gray-600 rounded-lg text-white mb-4 focus:border-ripe-lemon focus:outline-none"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleRenameTeam();
                } else if (e.key === "Escape") {
                  setShowRenameModal(false);
                }
              }}
              autoFocus
            />
            <div className="flex gap-2">
              <button
                onClick={handleRenameTeam}
                className="flex-1 limbus-button"
                disabled={!renameValue.trim()}
              >
                Save
              </button>
              <button
                onClick={() => {
                  setShowRenameModal(false);
                  setRenameValue("");
                }}
                className="flex-1 bg-gray-600 text-white border-2 border-gray-600 px-4 py-2 rounded-lg font-semibold transition-all duration-200 hover:bg-gray-500"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Identity Selection Modal */}
      {showIdentityModal && selectedSinner && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 overflow-y-auto">
          <div className="limbus-card p-6 max-w-4xl w-full mx-4 my-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-ripe-lemon">
                Select Identity for {BASE_SINNERS.find((s) => s.sinnerId === selectedSinner)?.name}
              </h3>
              <button
                onClick={() => {
                  setShowIdentityModal(false);
                  setSelectedSinner(null);
                }}
                className="text-gray-400 hover:text-white text-2xl"
              >
                ×
              </button>
            </div>
            {loadingIdentities ? (
              <div className="text-center py-8 text-gray-400">Loading identities...</div>
            ) : availableIdentities.length === 0 ? (
              <div className="text-center py-8 text-gray-400">No identities found</div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 max-h-[60vh] overflow-y-auto">
                {availableIdentities.map((identity) => (
                  <div
                    key={identity.id}
                    onClick={() => handleSelectIdentity(identity.id)}
                    className="cursor-pointer transition-all duration-200 hover:scale-105"
                  >
                    <div className="limbus-card p-0 text-center relative overflow-hidden aspect-square">
                      {identity.imagePath ? (
                        <Image
                          src={identity.imagePath}
                          alt={identity.name}
                          fill
                          className="object-cover object-center"
                          unoptimized
                        />
                      ) : (
                        <div className="w-full h-full bg-gray-700 flex items-center justify-center">
                          <span className="text-4xl">👤</span>
                        </div>
                      )}
                      <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/80 to-transparent">
                        <div className="text-xs font-semibold text-white truncate">
                          {identity.name}
                        </div>
                        {identity.rarity && (
                          <div className="text-xs text-gray-300">
                            Rarity: {identity.rarity}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
