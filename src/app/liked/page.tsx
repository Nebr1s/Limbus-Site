"use client";

import { egoApi, identityApi } from "@/lib/api/client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

interface DisplayItem {
  id: number;
  name: string;
  type: "ID" | "EGO";
  rarity: string;
  typing: string;
  sinner: string;
  specialty: string;
  imagePath?: string;
  likedAt?: string;
}

export default function LikedPage() {
  const [user, setUser] = useState<any>(null);
  const [likedItems, setLikedItems] = useState<DisplayItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Check authentication
  useEffect(() => {
    const checkAuth = () => {
      try {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
          const userData = JSON.parse(storedUser);
          setUser(userData);
        }
      } catch (error) {
        console.error("Failed to load user:", error);
      }
    };

    checkAuth();
  }, []);

  // Fetch liked items
  useEffect(() => {
    const fetchLikedItems = async () => {
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        // Fetch all liked items for the user
        const response = await fetch(`/api/likes?userId=${user.id}`);
        if (!response.ok) {
          throw new Error("Failed to fetch liked items");
        }

        const data = await response.json();
        if (!data.success || !data.data) {
          setLikedItems([]);
          setLoading(false);
          return;
        }

        // Fetch full details for each liked item
        const items: DisplayItem[] = [];
        
        for (const like of data.data) {
          try {
            if (like.identity_id) {
              // Fetch identity details
              const identityResponse = await identityApi.getById(like.identity_id);
              if (identityResponse.success) {
                const identity = identityResponse.data as any;
                items.push({
                  id: identity.id,
                  name: identity.name,
                  type: "ID",
                  rarity: identity.rarity.toString(),
                  typing: identity.typing || "Slash",
                  sinner: identity.sinnerName || "Unknown",
                  specialty: identity.specialty || "None",
                  imagePath: identity.imagePath,
                  likedAt: like.created_at,
                });
              }
            } else if (like.egoskill_id) {
              // Fetch EGO details
              const egoResponse = await egoApi.getById(like.egoskill_id);
              if (egoResponse.success) {
                const ego = egoResponse.data as any;
                items.push({
                  id: ego.id,
                  name: ego.name,
                  type: "EGO",
                  rarity: ego.rarity || "00",
                  typing: ego.typing || "Slash",
                  sinner: ego.sinnerName || "Unknown",
                  specialty: ego.specialty || "None",
                  imagePath: ego.imagePath,
                  likedAt: like.created_at,
                });
              }
            }
          } catch (err) {
            console.error("Failed to fetch item details:", err);
          }
        }

        setLikedItems(items);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load liked items");
      } finally {
        setLoading(false);
      }
    };

    fetchLikedItems();
  }, [user]);

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-ripe-lemon mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your favorites...</p>
        </div>
      </div>
    );
  }

  // Not logged in
  if (!user) {
    return (
      <div className="min-h-screen bg-gray-100">
        <div className="max-w-7xl mx-auto p-4 md:p-4 lg:p-6 flex flex-col">
          <div className="mb-4 md:mb-6">
            <h1 className="text-2xl md:text-3xl font-bold text-nero mb-2 text-center">
              Liked Items
            </h1>
            <p className="text-sm md:text-base text-gray-600 text-center">
              Your favorite characters and EGOs
            </p>
          </div>
          <div className="limbus-card p-8 text-center">
            <h2 className="text-2xl font-bold text-ripe-lemon mb-4">
              Login Required
            </h2>
            <p className="text-gray-400 mb-6">
              You need to be logged in to view your liked items.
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

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-gray-100">
        <div className="max-w-7xl mx-auto p-4 md:p-4 lg:p-6">
          <div className="limbus-card p-8 text-center">
            <h2 className="text-2xl font-bold text-ripe-lemon mb-4">
              Error Loading Liked Items
            </h2>
            <p className="text-gray-400 mb-6">{error}</p>
            <Link href="/" className="limbus-button">
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-7xl mx-auto p-4 md:p-4 lg:p-6">
        {/* Header */}
        <div className="mb-4 md:mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-nero mb-2 text-center">
            ❤️ Liked Items
          </h1>
          <p className="text-sm md:text-base text-gray-600 text-center">
            Your favorite characters and EGOs ({likedItems.length} items)
          </p>
        </div>

        {/* Results Grid */}
        {likedItems.length === 0 ? (
          <div className="limbus-card p-12 text-center">
            <div className="text-6xl mb-4">🤍</div>
            <h3 className="text-xl font-bold text-nero mb-2">
              No Liked Items Yet
            </h3>
            <p className="text-gray-400 mb-6">
              Start liking characters and EGOs to see them here!
            </p>
            <Link href="/search" className="limbus-button">
              Browse Characters
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {likedItems.map((item) => (
              <div
                key={`${item.type}-${item.id}`}
                className="limbus-card p-4 hover:scale-105 transition-transform duration-200"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-12 h-12 relative rounded-lg overflow-hidden">
                      {item.imagePath ? (
                        <Image
                          src={item.imagePath}
                          alt={item.name}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-gray-700 flex items-center justify-center">
                          <span className="text-2xl">👤</span>
                        </div>
                      )}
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

                <div className="space-y-1 text-sm mb-4">
                  <div className="text-gray-400">
                    <span className="text-ripe-lemon">Sinner:</span> {item.sinner}
                  </div>
                  <div className="text-gray-400">
                    <span className="text-ripe-lemon">Specialty:</span>{" "}
                    {item.specialty}
                  </div>
                </div>

                <Link
                  href={`/character/${item.id}`}
                  className="w-full limbus-button text-sm py-2 text-center block"
                >
                  View Details
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

