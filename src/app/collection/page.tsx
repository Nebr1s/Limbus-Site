"use client";

import { egoApi, identityApi } from "@/lib/api/client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, useMemo } from "react";

interface DisplayItem {
  id: number;
  name: string;
  type: "ID" | "EGO";
  rarity: string;
  typing: string;
  sinner: string;
  specialty: string;
  imagePath?: string;
  owned: boolean;
  updatedAt?: string;
}

export default function CollectionPage() {
  const [user, setUser] = useState<any>(null);
  const [collectionItems, setCollectionItems] = useState<DisplayItem[]>([]);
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

  // Fetch collection items
  useEffect(() => {
    const fetchCollectionItems = async () => {
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        // Fetch all collection items for the user
        const response = await fetch(`/api/collection?userId=${user.id}`);
        if (!response.ok) {
          throw new Error("Failed to fetch collection items");
        }

        const data = await response.json();
        if (!data.success || !data.data) {
          setCollectionItems([]);
          setLoading(false);
          return;
        }

        // Fetch full details for each collection item
        const items: DisplayItem[] = [];
        
        for (const collection of data.data) {
          try {
            if (collection.identity_id) {
              // Fetch identity details
              const identityResponse = await identityApi.getById(collection.identity_id);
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
                  owned: collection.owned === 1 || collection.owned === true,
                  updatedAt: collection.updated_at,
                });
              }
            } else if (collection.egoskill_id) {
              // Fetch EGO details
              const egoResponse = await egoApi.getById(collection.egoskill_id);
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
                  owned: collection.owned === 1 || collection.owned === true,
                  updatedAt: collection.updated_at,
                });
              }
            }
          } catch (err) {
            console.error("Failed to fetch item details:", err);
          }
        }

        setCollectionItems(items);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load collection");
      } finally {
        setLoading(false);
      }
    };

    fetchCollectionItems();
  }, [user]);

  // Filter items to only show owned items
  const ownedItems = useMemo(() => {
    return collectionItems.filter(item => item.owned);
  }, [collectionItems]);

  // Calculate statistics (only owned count)
  const ownedCount = useMemo(() => {
    return ownedItems.length;
  }, [ownedItems]);

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-ripe-lemon mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your collection...</p>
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
              Collection
            </h1>
            <p className="text-sm md:text-base text-gray-600 text-center">
              Track your owned and wanted items
            </p>
          </div>
          <div className="limbus-card p-8 text-center">
            <h2 className="text-2xl font-bold text-ripe-lemon mb-4">
              Login Required
            </h2>
            <p className="text-gray-400 mb-6">
              You need to be logged in to view your collection.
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
              Error Loading Collection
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
            📦 Collection
          </h1>
          <p className="text-sm md:text-base text-gray-600 text-center">
            Your owned characters and EGOs ({ownedCount} items)
          </p>
        </div>

        {/* Statistics */}
        <div className="limbus-card p-4 mb-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-green-500">{ownedCount}</div>
            <div className="text-sm text-gray-400">Owned Items</div>
          </div>
        </div>

        {/* Results Grid */}
        {ownedItems.length === 0 ? (
          <div className="limbus-card p-12 text-center">
            <div className="text-6xl mb-4">📦</div>
            <h3 className="text-xl font-bold text-nero mb-2">
              No Owned Items Yet
            </h3>
            <p className="text-gray-400 mb-6">
              Start marking items as owned in your collection!
            </p>
            <Link href="/search" className="limbus-button">
              Browse Characters
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {ownedItems.map((item) => (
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
                  <div className="text-xs px-2 py-1 rounded bg-green-600 text-white">
                    ✓ Owned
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

