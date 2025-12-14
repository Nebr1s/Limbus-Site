"use client";

import { egoApi, identityApi } from "@/lib/api/client";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function CharacterPage() {
  const params = useParams();
  const router = useRouter();
  const characterId = parseInt(params.id as string);

  // State for database data
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [character, setCharacter] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);
  const [isLiked, setIsLiked] = useState(false);
  const [isOwned, setIsOwned] = useState<boolean | null>(null);
  const [itemType, setItemType] = useState<"identity" | "ego" | null>(null);
  const [showBackButton, setShowBackButton] = useState(false);
  const [useImg1, setUseImg1] = useState(true); // Toggle between img1 and img2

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

  // Handle scroll to show/hide back button when navbar is scrolled away
  useEffect(() => {
    const handleScroll = () => {
      // Show back button when scrolled past navbar (approximately 80px)
      setShowBackButton(window.scrollY > 80);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Fetch character data from database
  useEffect(() => {
    const fetchCharacter = async () => {
      try {
        setLoading(true);
        setError(null);

        // Try to fetch as identity first, then as EGO
        const [identityResponse, egoResponse] = await Promise.all([
          identityApi.getById(characterId),
          egoApi.getById(characterId),
        ]);

        if (identityResponse.success) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const identity = identityResponse.data as any;
          setItemType("identity");

          // Determine which image to use initially (prefer img1 if available)
          const initialImage = identity.img1 || identity.img2 || identity.identity_image_url || identity.imagePath;
          setUseImg1(!!identity.img1); // Start with img1 if it exists

          setCharacter({
            id: identity.id,
            name: identity.sinnerName || "Unknown",
            identityName: identity.name,
            sinner: identity.sinnerName || "Unknown",
            rarity: identity.rarity,
            imagePath: initialImage,
            img1: identity.img1,
            img2: identity.img2,
            identity_image_url: identity.identity_image_url,
          });
        } else if (egoResponse.success) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const ego = egoResponse.data as any;
          setItemType("ego");
          
          // Determine which image to use initially (prefer img1 if available)
          const initialImage = ego.img1 || ego.img2 || ego.pfp || ego.imagePath;
          setUseImg1(!!ego.img1); // Start with img1 if it exists
          
          setCharacter({
            id: ego.id,
            name: ego.sinnerName || "Unknown",
            identityName: ego.name,
            sinner: ego.sinnerName || "Unknown",
            rarity: ego.rarity || 2,
            imagePath: initialImage,
            img1: ego.img1,
            img2: ego.img2,
            pfp: ego.pfp,
            riskLevel: ego.riskLevel,
          });
        } else {
          setError("Character not found");
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to fetch character"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchCharacter();
  }, [characterId]);

  // Fetch like and collection status if user is logged in
  useEffect(() => {
    const fetchUserStatus = async () => {
      if (!user || !character || !itemType) return;

      try {
        const itemIdField = itemType === "identity" ? "identity_id" : "ego_id";
        
        // Check if liked
        const likesResponse = await fetch(`/api/likes?userId=${user.id}&${itemIdField}=${character.id}`);
        if (likesResponse.ok) {
          const likesData = await likesResponse.json();
          setIsLiked(likesData.success && likesData.data && likesData.data.length > 0);
        }

        // Check collection status
        const collectionResponse = await fetch(`/api/collection?userId=${user.id}&${itemIdField}=${character.id}`);
        if (collectionResponse.ok) {
          const collectionData = await collectionResponse.json();
          if (collectionData.success && collectionData.data && collectionData.data.length > 0) {
            setIsOwned(collectionData.data[0].owned);
          } else {
            setIsOwned(null);
          }
        }
      } catch (error) {
        console.error("Failed to fetch user status:", error);
      }
    };

    fetchUserStatus();
  }, [user, character, itemType]);

  // Handle like button
  const handleLike = async () => {
    if (!user || !character || !itemType) return;

    // Optimistic update - change state immediately
    const newLikedState = !isLiked;
    setIsLiked(newLikedState);

    try {
      const itemIdField = itemType === "identity" ? "identity_id" : "ego_id";
      const body: any = {
        user_id: user.id,
        [itemIdField]: character.id,
      };

      if (isLiked) {
        // Unlike
        const response = await fetch("/api/likes", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        const data = await response.json();
        if (!response.ok) {
          console.error("Failed to unlike:", data);
          // Revert on error
          setIsLiked(true);
        } else {
          console.log("Successfully unliked:", data);
        }
      } else {
        // Like
        const response = await fetch("/api/likes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        const data = await response.json();
        if (!response.ok) {
          console.error("Failed to like:", data);
          // Revert on error
          setIsLiked(false);
        } else {
          console.log("Successfully liked:", data);
        }
      }
    } catch (error) {
      console.error("Failed to toggle like:", error);
      // Revert on error
      setIsLiked(!newLikedState);
    }
  };

  // Handle collection button
  const handleCollection = async () => {
    if (!user || !character || !itemType) return;

    // Optimistic update - change state immediately
    const previousOwnedState = isOwned;
    let newOwnedState: boolean;
    
    if (isOwned === null) {
      // First time adding to collection, default to owned
      newOwnedState = true;
    } else {
      // Toggle between owned and unowned
      newOwnedState = !isOwned;
    }
    
    setIsOwned(newOwnedState);

    try {
      const itemIdField = itemType === "identity" ? "identity_id" : "ego_id";
      const body: any = {
        user_id: user.id,
        [itemIdField]: character.id,
        owned: newOwnedState,
      };

      if (previousOwnedState === null) {
        // Create new collection entry
        const response = await fetch("/api/collection", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        const data = await response.json();
        if (!response.ok) {
          console.error("Failed to add to collection:", data);
          // Revert on error
          setIsOwned(null);
        } else {
          console.log("Successfully added to collection:", data);
        }
      } else {
        // Update existing collection entry
        const response = await fetch("/api/collection", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        const data = await response.json();
        if (!response.ok) {
          console.error("Failed to update collection:", data);
          // Revert on error
          setIsOwned(previousOwnedState);
        } else {
          console.log("Successfully updated collection:", data);
        }
      }
    } catch (error) {
      console.error("Failed to toggle collection:", error);
      // Revert on error
      setIsOwned(previousOwnedState);
    }
  };

  // Toggle between img1 and img2
  const toggleImage = () => {
    if (!character) return;
    
    if (useImg1 && character.img2) {
      // Switch to img2
      setUseImg1(false);
      setCharacter({
        ...character,
        imagePath: character.img2,
      });
    } else if (!useImg1 && character.img1) {
      // Switch to img1
      setUseImg1(true);
      setCharacter({
        ...character,
        imagePath: character.img1,
      });
    }
  };

  // Helper to map numeric rarity to display string
  const mapRarityToDisplay = (numRarity: number): string => {
    switch (numRarity) {
      case 1: return "0";
      case 2: return "00";
      case 3: return "000";
      default: return numRarity.toString();
    }
  };

  // Check if image toggle should be available (both img1 and img2 exist)
  // For identities: rarity must be 2 or 3
  // For EGOs: always allow toggle if both images exist
  const canToggleImage = character?.img1 && character?.img2 && (
    itemType === "ego" || 
    (itemType === "identity" && (character.rarity === 2 || character.rarity === 3))
  );

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-ripe-lemon mx-auto mb-4"></div>
          <p className="text-accent-text">Loading character data...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !character) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-nero mb-4">
            Character Not Found
          </h1>
          <p className="text-gray-600 mb-4">{error || "Character not found"}</p>
          <Link href="/search" className="limbus-button">
            Back to Search
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative">
      {/* Back Button - Only visible when scrolled */}
      {showBackButton && (
        <div className="fixed top-4 left-4 z-30 transition-opacity duration-300">
          <Link
            href="/search"
            className="bg-nero text-ripe-lemon border-2 border-ripe-lemon px-4 py-2 rounded-lg font-semibold transition-all duration-200 hover:bg-ripe-lemon hover:text-nero"
          >
            ← Back
          </Link>
        </div>
      )}

      {/* Fullscreen Image Container */}
      <div className={`fixed inset-0 w-full h-full z-0 ${
        itemType === "ego" 
          ? "flex items-center justify-center p-4" 
          : ""
      }`}>
        {/* Background image for EGOs only */}
        {itemType === "ego" && (
          <div 
            className="absolute inset-0 w-full h-full bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: 'url(/images/Back.png)' }}
          />
        )}
        {character.imagePath ? (
          itemType === "ego" ? (
            <>
              {/* Mobile: Smaller, centered image */}
              <div className="relative w-full h-[100vh] md:h-full z-10">
                <Image
                  src={character.imagePath}
                  alt={character.name}
                  fill
                  className="object-contain"
                  priority
                  unoptimized
                />
              </div>
            </>
          ) : (
            <Image
              src={character.imagePath}
              alt={character.name}
              fill
              className="object-cover"
              priority
              unoptimized
            />
          )
        ) : (
          <div className="w-full h-full bg-gray-800 flex items-center justify-center">
            <span className="text-6xl">👤</span>
          </div>
        )}
        {/* Dark overlay for text readability - matching card style (for identities only) */}
        {itemType !== "ego" && (
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent"></div>
        )}
      </div>

      {/* Content Overlay */}
      <div className="relative z-10 min-h-screen flex flex-col justify-between p-4 md:p-8">
        {/* Top Right - Image Toggle Button */}
        {canToggleImage && (
          <div className="absolute top-4 right-4 md:top-8 md:right-8">
            <button
              onClick={toggleImage}
              className="bg-black bg-opacity-70 text-ripe-lemon border-2 border-ripe-lemon px-4 py-3 rounded-lg font-semibold transition-all duration-200 hover:bg-ripe-lemon hover:text-nero hover:bg-opacity-90"
              title={useImg1 ? "Switch to alternate art" : "Switch to base art"}
            >
              {useImg1 ? "🔄 Alt Art" : "🔄 Base Art"}
            </button>
          </div>
        )}

        {/* Empty top section - just for spacing */}
        <div></div>

        {/* Bottom Section - Info Box and Action Buttons */}
        <div className="mb-8 md:mb-12">
          {user ? (
            <div className="flex flex-col md:flex-row gap-4 items-center md:items-end justify-center md:justify-start">
              {/* Character Info Box - Smaller */}
              <div className="bg-black bg-opacity-70 rounded-lg p-2 md:p-4 max-w-xs w-full md:w-auto">
                <h1 className="text-lg md:text-2xl font-bold text-ripe-lemon mb-0.5 md:mb-1 line-clamp-1">
                  {character.identityName}
                </h1>
                <p className="text-sm md:text-lg text-white mb-1 md:mb-1 line-clamp-1">
                  {character.name}
                </p>
                <div className="flex flex-row md:flex-col gap-2 md:gap-2 text-white flex-wrap">
                  <span className="text-xs md:text-sm whitespace-nowrap">Rarity: {mapRarityToDisplay(character.rarity)}</span>
                  <div className="flex items-center gap-1 md:gap-2 text-xs md:text-sm whitespace-nowrap">
                    <span>Type:</span>
                    <span className="text-xs font-bold text-white">
                      {itemType === "identity" ? "ID" : "E.G.O"}
                    </span>
                  </div>
                  {itemType === "ego" && character.riskLevel && (
                    <span className="text-xs md:text-sm whitespace-nowrap">Risk: {character.riskLevel}</span>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4">
                <button
                  onClick={handleLike}
                  className={`px-6 py-3 rounded-lg font-semibold text-lg transition-all duration-200 transform active:scale-95 ${
                    isLiked
                      ? "bg-ripe-lemon text-nero border-2 border-ripe-lemon shadow-lg shadow-ripe-lemon/50"
                      : "bg-nero text-ripe-lemon border-2 border-ripe-lemon hover:bg-ripe-lemon hover:text-nero"
                  }`}
                >
                  {isLiked ? "❤️ Liked" : "🤍 Like"}
                </button>
                <button
                  onClick={handleCollection}
                  className={`px-6 py-3 rounded-lg font-semibold text-lg transition-all duration-200 transform active:scale-95 ${
                    isOwned === true
                      ? "bg-green-600 text-white border-2 border-green-600 hover:bg-green-700 shadow-lg shadow-green-600/50"
                      : isOwned === false
                      ? "bg-gray-600 text-white border-2 border-gray-600 hover:bg-gray-700 shadow-lg shadow-gray-600/50"
                      : "bg-nero text-ripe-lemon border-2 border-ripe-lemon hover:bg-ripe-lemon hover:text-nero"
                  }`}
                >
                  {isOwned === true
                    ? "✓ Owned"
                    : isOwned === false
                    ? "✗ Unowned"
                    : "📦 Add to Collection"}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col md:flex-row gap-4 items-center md:items-end justify-center md:justify-start">
              {/* Character Info Box - Smaller */}
              <div className="bg-black bg-opacity-70 rounded-lg p-2 md:p-4 max-w-xs w-full md:w-auto">
                <h1 className="text-lg md:text-2xl font-bold text-ripe-lemon mb-0.5 md:mb-1 line-clamp-1">
                  {character.identityName}
                </h1>
                <p className="text-sm md:text-lg text-white mb-1 md:mb-1 line-clamp-1">
                  {character.name}
                </p>
                <div className="flex flex-row md:flex-col gap-2 md:gap-2 text-white flex-wrap">
                  <span className="text-xs md:text-sm whitespace-nowrap">Rarity: {mapRarityToDisplay(character.rarity)}</span>
                  <div className="flex items-center gap-1 md:gap-2 text-xs md:text-sm whitespace-nowrap">
                    <span>Type:</span>
                    <span className="text-xs font-bold text-white">
                      {itemType === "identity" ? "ID" : "E.G.O"}
                    </span>
                  </div>
                  {itemType === "ego" && character.riskLevel && (
                    <span className="text-xs md:text-sm whitespace-nowrap">Risk: {character.riskLevel}</span>
                  )}
                </div>
              </div>

              {/* Login Prompt */}
              <div className="text-center">
                <p className="text-white text-lg mb-4 bg-black bg-opacity-70 rounded-lg p-4 inline-block">
                  Login to like and track your collection
                </p>
                <div className="mt-4">
                  <Link
                    href="/login"
                    className="limbus-button inline-block"
                  >
                    Login / Sign Up
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
