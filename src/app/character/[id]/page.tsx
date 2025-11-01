"use client";

import { TooltipRegistry, detectTooltipType, extractStacks } from "@/components/tooltips";
import { egoApi, identityApi } from "@/lib/api/client";
import Image from "next/image";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

// Mock character data with detailed information (kept for reference)
/*
const characterData = {
  1: {
    id: 1,
    name: "Yi Sang",
    identityName: "Blade Lineage",
    sinner: "Yi Sang",
    rarity: "000",
    typing: "Slash",
    specialty: "Tremor",
    level: 55,
    hp: 191,
    sanity: 0,
    speed: "4-7",
    defense: 54,
    resistances: {
      slash: "Fatal [x2]",
      blunt: "Normal [x1]",
      pierce: "Ineff. [x0.5]",
    },
    art: "🎭",
    skills: [
      {
        name: "The Gripping",
        basePower: 8,
        coinPower: 3,
        weight: 4,
        typing: "Slash",
        power: 59,
        coinCount: 2,
        effects: [
          "[On Hit] Inflict 3 Nails",
          "[Heads Hit] Inflict 1 Paralyze next turn",
          "[On Hit] Inflict Gaze next turn",
        ],
        icon: "⚔️",
      },
      {
        name: "Blade Lineage: Pierce",
        basePower: 6,
        coinPower: 2,
        typing: "Pierce",
        power: 12,
        weight: 4,
        coinCount: 2,
        effects: ["Tremor +2", "Pierce Damage"],
        icon: "🗡️",
      },
      {
        name: "Blade Lineage: Blunt",
        basePower: 8,
        coinPower: 3,
        typing: "Blunt",
        power: 16,
        weight: 4,
        coinCount: 1,
        effects: ["Tremor +3", "Blunt Damage"],
        icon: "🔨",
      },
      {
        name: "DEFENSE",
        basePower: 0,
        coinPower: 0,
        typing: "Defense",
        power: 0,
        weight: 4,
        coinCount: 1,
        effects: ["Damage Reduction"],
        icon: "🛡️",
      },
    ],
    passives: [
      {
        name: "Blade Lineage Resonance",
        effects: ["Damage Boost", "Tremor Synergy"],
      },
      {
        name: "Sharp Edge",
        effects: ["Bleed Chance", "Slash Enhancement"],
      },
    ],
    egos: [
      {
        name: "4th Match Flame",
        riskLevel: "ALEPH",
        basePower: 12,
        coinPower: 8,
        typing: "Slash",
        power: 68,
        weight: 4,
        coinCount: 3,
        effects: ["High Damage", "Burn Application", "Slash Focus"],
        sanityConsumption: 45,
        resources: {
          wrath: 0,
          lust: 2,
          sloth: 0,
          gluttony: 0,
          gloom: 4,
          pride: 0,
          envy: 3,
        },
        passives: [
          {
            name: "Flame Resonance",
            effects: [
              "Burn effects deal 20% more damage",
              "When Burn is applied, gain +1 Offense Level",
            ],
          },
        ],
        corrosion:
          "Corrosion version deals 200% damage but costs 2x resources.",
      },
      {
        name: "Telepole",
        riskLevel: "WAW",
        basePower: 8,
        coinPower: 4,
        typing: "Pierce",
        power: 32,
        weight: 3,
        coinCount: 2,
        effects: ["Team Buff", "Tremor Support", "Pierce Damage"],
        sanityConsumption: 30,
        resources: {
          wrath: 1,
          lust: 0,
          sloth: 2,
          gluttony: 0,
          gloom: 0,
          pride: 1,
          envy: 0,
        },
        passives: [
          {
            name: "Tremor Amplification",
            effects: [
              "Tremor Count effects are 25% more effective",
              "When Tremor Burst triggers, gain +2 SP",
            ],
          },
        ],
        corrosion:
          "Corrosion version affects all enemies but has 50% chance to fail.",
      },
    ],
  },
  2: {
    id: 2,
    name: "Faust",
    identityName: "The One Who Grips",
    sinner: "Faust",
    rarity: "000",
    typing: "Pierce",
    specialty: "Sinking",
    level: 55,
    hp: 191,
    sanity: 0,
    speed: "4-7",
    defense: 54,
    resistances: {
      slash: "Fatal [x2]",
      blunt: "Normal [x1]",
      pierce: "Ineff. [x0.5]",
    },
    art: "🧠",
    skills: [
      {
        name: "Lobotomy: Analysis",
        cost: 2,
        power: 6,
        weight: 4,
        coinCount: 1,
        effects: ["Sinking +1", "Pierce Damage"],
        icon: "🔬",
      },
      {
        name: "Lobotomy: Experiment",
        basePower: 6,
        coinPower: 2,
        typing: "Pierce",
        power: 10,
        weight: 4,
        coinCount: 1,
        effects: ["Sinking +2", "Pierce Damage"],
        icon: "🧪",
      },
      {
        name: "Lobotomy: Research",
        basePower: 8,
        coinPower: 3,
        typing: "Blunt",
        power: 14,
        weight: 6,
        effects: ["Sinking +3", "Pierce Damage"],
        icon: "📊",
      },
      {
        name: "DEFENSE",
        basePower: 0,
        coinPower: 0,
        typing: "Defense",
        power: 0,
        weight: 4,
        coinCount: 1,
        effects: ["Damage Reduction"],
        icon: "🛡️",
      },
    ],
    passives: [
      {
        name: "Research Notes",
        effects: ["Damage Scaling", "Sinking Synergy"],
      },
      {
        name: "Scientific Method",
        effects: ["Sinking Chance", "Pierce Enhancement"],
      },
    ],
    egos: [
      {
        name: "Fluid Sac",
        riskLevel: "HE",
        basePower: 6,
        coinPower: 2,
        typing: "Pierce",
        power: 18,
        weight: 2,
        coinCount: 1,
        effects: [
          "[After Attack] Heal 10 SP for all allies",
          "[After Attack] Heal all allies for 10% of Max HP",
        ],
        sanityConsumption: 20,
        resources: {
          wrath: 0,
          lust: 0,
          sloth: 0,
          gluttony: 0,
          gloom: 4,
          pride: 0,
          envy: 0,
        },
        passives: [
          {
            name: "Healing Resonance",
            effects: [
              "All healing effects are 15% more effective",
              "When healing an ally, gain +1 SP",
            ],
          },
        ],
        corrosion: "Corrosion version heals enemies instead of allies.",
      },
    ],
  },
  11: {
    id: 11,
    name: "Outis",
    identityName: "Molar Office Fixer",
    sinner: "Outis",
    rarity: "000",
    typing: "Blunt",
    specialty: "Tremor",
    level: 55,
    hp: 199,
    sanity: 0,
    speed: "3-7",
    defense: 52,
    resistances: {
      slash: "Ineff. [x0.5]",
      blunt: "Normal [x1]",
      pierce: "Fatal [x2]",
    },
    art: "🎭",
    skills: [
      {
        name: "Wait Up!",
        basePower: 4,
        coinPower: 7,
        typing: "Slash",
        power: 56,
        weight: 1,
        coinCount: 1,
        effects: [
          "If this Skill is Discarded, gain +4 Tremor Count",
          "[On Use] Gain +2 Tremor Count",
          "At 6+ Tremor Count, gain Final Power +2",
          "{Coin}[On Hit]  Lower user's Stagger Threshold for every Tremor Count on Self (Max 10)",
        ],
        icon: "⚔️",
      },
      {
        name: "Slice",
        basePower: 3,
        coinPower: 5,
        typing: "Blunt",
        power: 59,
        weight: 1,
        coinCount: 3,
        effects: [
          "If this Skill is Discarded, gain 1 Offense Level Up",
          "[On Use] Discard the Skill of lowest rank in all of this unit's Skill Slots",
          "If this Skill is Discarded, gain +4 Tremor Count",
          "{Coin}[On Hit] Inflict 2 Tremor",
          "{Coin}[On Hit] Inflict 2 Tremor",
          "{Coin}[On Hit] At 6+ Tremor Count, trigger Tremor Burst. Reduce target's Tremor Count by 1",
        ],
        icon: "🗡️",
      },
      {
        name: "Daring Decision",
        basePower: 4,
        coinPower: 3,
        typing: "Blunt",
        power: 60,
        weight: 1,
        coinCount: 4,
        effects: [
          "[On Use] Discard this unit's Skills in descending order of rank from all its Skill Slots",
          "Spend 10 Tremor Count to gain Coin Power +2",
          "{Coin}[On Hit] Inflict 4 Tremor",
          "[On Hit] If the Skill spent Tremor Count, inflict +3 Tremor Count",
          "{Coin}[On Hit] Trigger Tremor Burst; after Tremor Burst, reduce target's Tremor Count by 1",
          "{Coin}[On Hit] Trigger Tremor Burst; after Tremor Burst, reduce target's Tremor Count by 1",
          "{Coin}[On Hit] Trigger Tremor Burst; after Tremor Burst, reduce target's Tremor Count by 1",
        ],
        icon: "🔨",
      },
      {
        name: "Hangover Cure",
        basePower: 12,
        coinPower: 5,
        typing: "Defense",
        power: 55,
        weight: 1,
        coinCount: 1,
        effects: [
          "[On Use] Discard the Skill of lowest rank in all of this unit's Skill Slots",
        ],
        icon: "🛡️",
      },
    ],
    passives: [
      {
        name: "Drinking Boast",
        effects: [
          "Upon triggering Tremor Burst on an enemy, inflict 30% of Raised Stagger Threshold as Sloth damage (Max 20; rounded down)",
        ],
      },
      {
        name: "Carrot & Stick",
        effects: [
          "1 ally with the most Tremor Count gains +1 more Tremor Count from Skill effects",
        ],
      },
    ],
    egos: [
      {
        name: "To Páthos Máthos",
        riskLevel: "ZAYIN",
        basePower: 20,
        coinPower: 3,
        typing: "Pierce",
        power: 58,
        weight: 1,
        coinCount: 1,
        effects: [
          "If target's HP is below 50%, +30% Damage",
          "[On Hit] Inflict 4 Rupture",
          "[On Hit] Give 1 Damage Up Up to a random ally",
        ],
        sanityConsumption: 10,
        resources: {
          sloth: 2,
          pride: 2,
        },
        passives: [
          {
            name: "Tactical Perfection",
            effects: [
              "If the unit did not get hit at all during a turn, gain 1 Damage Up next turn. (Max 3 stacks)",
            ],
          },
        ],
        corrosion: "N/A",
      },
    ],
  },
};
*/

export default function CharacterPage() {
  const params = useParams();
  const characterId = parseInt(params.id as string);
  const [activeTab, setActiveTab] = useState("summary");

  // State for database data
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [character, setCharacter] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch character data from database
  useEffect(() => {
    const fetchCharacter = async () => {
      try {
        setLoading(true);
        setError(null);

        // Try to fetch as identity first, then as EGO
        const [identityResponse, egoResponse, skillsResponse] = await Promise.all([
          identityApi.getById(characterId),
          egoApi.getById(characterId),
          identityApi.getSkills(characterId),
        ]);

        if (identityResponse.success) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const identity = identityResponse.data as any;
          
          // Process skills data
          const skills = skillsResponse.success ? (skillsResponse.data as any[]).map(skill => ({
            name: skill.name,
            basePower: skill.basePower,
            coinPower: skill.coinPower,
            weight: skill.weight,
            typing: skill.typing,
            power: skill.basePower + skill.coinPower,
            coinCount: skill.coinCount,
            effects: skill.description ? [skill.description] : [],
            icon: getSkillIcon(skill.typing),
          })) : [];

          setCharacter({
            id: identity.id,
            name: identity.sinnerName || "Unknown",
            identityName: identity.name,
            sinner: identity.sinnerName || "Unknown",
            rarity: identity.rarity.toString(),
            typing: identity.typing || "Slash",
            specialty: identity.specialty || "None",
            level: 1, // Default level
            hp: identity.hp || 100,
            sanity: 0,
            speed: `${identity.speedMin || 4}-${identity.speedMax || 7}`,
            defense: identity.defense || 0,
            resistances: {
              slash: getResistanceText(identity.slash),
              blunt: getResistanceText(identity.blunt),
              pierce: getResistanceText(identity.pierce),
            },
            art: "🎭",
            skills: skills,
            passives: [], // Will need to fetch passives separately
            egos: [], // Will need to fetch EGOs separately
            imagePath: identity.imagePath,
          });
        } else if (egoResponse.success) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const ego = egoResponse.data as any;
          setCharacter({
            id: ego.id,
            name: ego.sinnerName || "Unknown",
            identityName: ego.name,
            sinner: ego.sinnerName || "Unknown",
            rarity: ego.rarity || "00",
            typing: ego.typing || "Slash",
            specialty: ego.specialty || "None",
            level: 1,
            hp: 100,
            sanity: ego.sanityConsumption || 0,
            speed: "4-7",
            defense: 0,
            resistances: {
              slash: "Normal [x1]",
              blunt: "Normal [x1]",
              pierce: "Normal [x1]",
            },
            art: "🎭",
            skills: [], // Will need to fetch skills separately
            passives: [],
            egos: [],
            imagePath: ego.imagePath,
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

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-ripe-lemon mx-auto mb-4"></div>
          <p className="text-gray-600">Loading character data...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !character) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-nero mb-4">
            Character Not Found
          </h1>
          <p className="text-gray-600 mb-4">{error || "Character not found"}</p>
          <a href="/search" className="limbus-button">
            Back to Search
          </a>
        </div>
      </div>
    );
  }

  return (
    <div
      className="w-screen bg-tamarillo overflow-hidden flex flex-col"
      style={{
        height: "100vh",
        maxHeight: "100vh",
        overflow: "hidden",
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
      }}
    >
      {/* Navigation Header */}
      <div className="absolute top-4 left-4 z-10">
        <a
          href="/search"
          className="text-tamarillo hover:text-white transition-colors"
        >
          ← Back
        </a>
      </div>

      {/* Desktop Layout */}
      <div
        className="hidden lg:flex h-full overflow-hidden"
        style={{ height: "100vh", maxHeight: "100vh" }}
      >
        {/* Left Side - Character Art and Status */}
        <div className="w-1/2 relative bg-gradient-to-br from-gray-800 to-gray-900 pt-16">
          {/* Character Art */}
          <div className="absolute inset-0 flex items-center justify-center">
            <Image
              src={`/images/${character.identityName}.png`}
              alt={character.name}
              fill
              className="object-cover"
            />
          </div>

          {/* Status Overlay */}
          <div className="absolute bottom-4 left-4 bg-black bg-opacity-70 p-4 rounded-lg">
            <div className="text-white mb-3">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-red-400">❤️</span>
                <span>{character.hp}</span>
              </div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-blue-400">👢</span>
                <span>{character.speed}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-yellow-400">🛡️</span>
                <span>{character.defense}</span>
              </div>
            </div>

            <div className="text-white">
              <div className="text-sm mb-2">Resistances:</div>
              <div className="text-xs space-y-1">
                <div className="flex items-center gap-2">
                  <span>⚔️</span>
                  <span>{character.resistances.slash}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span>👊</span>
                  <span>{character.resistances.blunt}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span>💥</span>
                  <span>{character.resistances.pierce}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Character Info and Tabs */}
        <div className="w-1/2 bg-gray-800 p-6 pt-22 flex flex-col overflow-hidden">
          {/* Character Header */}
          <div className="mb-4">
            <div className="flex items-center gap-4 mb-2">
              <div className="w-16 h-16 bg-nero rounded-full flex items-center justify-center border-2 border-ripe-lemon">
                <span className="text-2xl">{character.art}</span>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-ripe-lemon">
                  {character.name}
                </h1>
                <p className="text-xl text-white">{character.identityName}</p>
              </div>
              <div className="ml-auto text-right">
                <div className="text-ripe-lemon font-bold text-lg">
                  {character.rarity}
                </div>
                <div className="text-sm text-gray-400">
                  LV {character.level} III
                </div>
                <div className="text-sm text-gray-400">HP {character.hp}</div>
              </div>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="flex space-x-1 mb-4 bg-gray-700 p-1 rounded-lg">
            <button
              onClick={() => setActiveTab("summary")}
              className={`flex-1 py-2 px-4 rounded-md font-semibold transition-colors ${
                activeTab === "summary"
                  ? "bg-ripe-lemon text-nero"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              Summary
            </button>
            <button
              onClick={() => setActiveTab("skill")}
              className={`flex-1 py-2 px-4 rounded-md font-semibold transition-colors ${
                activeTab === "skill"
                  ? "bg-ripe-lemon text-nero"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              Skill
            </button>
            <button
              onClick={() => setActiveTab("ego")}
              className={`flex-1 py-2 px-4 rounded-md font-semibold transition-colors ${
                activeTab === "ego"
                  ? "bg-ripe-lemon text-nero"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              E.G.O
            </button>
          </div>

          {/* Tab Content */}
          <div className="flex-1 overflow-y-auto">
            {activeTab === "summary" && (
              <div>
                <h3 className="text-xl font-bold text-ripe-lemon mb-4">
                  Character Summary
                </h3>

                {/* EGO Slots */}
                <div className="mb-4">
                  <h4 className="text-lg font-semibold text-white mb-3">
                    E.G.O Slots
                  </h4>
                  <div className="grid grid-cols-5 gap-2 w-full">
                    {character.egos.map((ego: any, index: number) => (
                      <div
                        key={index}
                        className="bg-gray-700 p-2 rounded-lg text-center"
                      >
                        <div className="text-xs text-ripe-lemon font-bold mb-1">
                          {ego.riskLevel}
                        </div>
                        <div className="text-xs text-white">{ego.name}</div>
                      </div>
                    ))}
                    {/* Empty slots */}
                    {Array.from({ length: 5 - character.egos.length }).map(
                      (_, index) => (
                        <div
                          key={index + character.egos.length}
                          className="bg-gray-600 p-2 rounded-lg text-center"
                        >
                          <div className="text-xs text-gray-400">Empty</div>
                        </div>
                      )
                    )}
                  </div>
                </div>

                {/* Skills Overview */}
                <div>
                  <h4 className="text-lg font-semibold text-white mb-3">
                    Skills
                  </h4>
                  <div className="grid grid-cols-4 gap-2 w-full">
                    {character.skills.map((skill: any, index: number) => (
                      <div
                        key={index}
                        className="bg-gray-700 p-2 rounded-lg text-center"
                      >
                        <div className="text-xl mb-1">{skill.icon}</div>
                        <div className="text-xs text-white">{skill.name}</div>
                        <div className="text-xs text-ripe-lemon">
                          +{skill.coinPower}
                        </div>
                        <div className="text-xs text-gray-400">
                          {skill.weight}
                        </div>
                        <div className="text-xs text-gray-400"></div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === "skill" && (
              <div>
                <h3 className="text-xl font-bold text-ripe-lemon mb-4">
                  Skills
                </h3>
                <div className="space-y-3">
                  {character.skills.map((skill: any, index: number) => (
                    <div key={index} className="bg-gray-700 p-3 rounded-lg">
                      <div className="flex items-start gap-3">
                        <div className="w-12 h-12 bg-nero rounded-lg flex items-center justify-center border-2 border-ripe-lemon">
                          <span className="text-lg">{skill.icon}</span>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-ripe-lemon font-bold text-sm">
                              +{skill.coinPower}
                            </span>
                            <h4 className="text-base font-semibold text-white">
                              {skill.name}
                            </h4>
                            <span className="text-white text-sm">
                              ×{skill.coinCount}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-ripe-lemon">⚔️</span>
                            <span className="text-white text-sm">
                              {skill.basePower}
                            </span>
                            <span className="text-ripe-lemon text-sm">
                              +{skill.coinPower}
                            </span>
                            <span className="text-white text-xs">
                              {skill.typing}
                            </span>
                            <span className="text-white text-xs">
                              Weight {skill.weight}
                            </span>
                          </div>
                          <div className="space-y-1">
                            {skill.effects.map(
                              (effect: any, effectIndex: number) => (
                                <div
                                  key={effectIndex}
                                  className="flex items-center gap-2 text-xs"
                                >
                                  <div className="w-4 h-4 bg-gray-600 rounded flex items-center justify-center text-xs text-white">
                                    {effectIndex + 1}
                                  </div>
                                  <span className="text-green-400 text-xs">
                                    {renderEffectText(effect)}
                                  </span>
                                </div>
                              )
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "ego" && (
              <div>
                <h3 className="text-xl font-bold text-ripe-lemon mb-4">
                  E.G.O
                </h3>
                <div className="space-y-3">
                  {character.egos.map((ego: any, index: number) => (
                    <div key={index} className="bg-gray-700 p-3 rounded-lg">
                      <div className="flex items-start gap-3">
                        <div className="w-12 h-12 bg-nero rounded-lg flex items-center justify-center border-2 border-ripe-lemon">
                          <span className="text-lg">{character.art}</span>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-ripe-lemon font-bold text-sm">
                              {ego.riskLevel}
                            </span>
                            <h4 className="text-base font-semibold text-white">
                              {ego.name}
                            </h4>
                          </div>
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-ripe-lemon">⚔️</span>
                            <span className="text-white text-sm">
                              {ego.basePower}
                            </span>
                            <span className="text-ripe-lemon text-sm">
                              +{ego.coinPower}
                            </span>
                            <span className="text-white text-xs">
                              {ego.typing}
                            </span>
                            <span className="text-white text-xs">
                              Weight {ego.weight}
                            </span>
                            <span className="text-white text-xs">
                              ×{ego.coinCount}
                            </span>
                            <span className="text-white text-xs">
                              {ego.sanityConsumption} SP
                            </span>
                          </div>
                          <div className="space-y-1 mb-2">
                            {ego.effects.map(
                              (effect: any, effectIndex: number) => (
                                <div
                                  key={effectIndex}
                                  className="flex items-center gap-2 text-xs"
                                >
                                  <div className="w-4 h-4 bg-gray-600 rounded-full flex items-center justify-center text-xs text-white">
                                    {effectIndex + 1}
                                  </div>
                                  <span className="text-green-400 text-xs">
                                    {renderEffectText(effect)}
                                  </span>
                                </div>
                              )
                            )}
                          </div>
                          {ego.passives && ego.passives.length > 0 && (
                            <div className="mt-2">
                              <h5 className="text-xs font-semibold text-ripe-lemon mb-1">
                                Passives:
                              </h5>
                              <div className="space-y-1">
                                {ego.passives.map(
                                  (passive: any, passiveIndex: number) => (
                                    <div key={passiveIndex} className="text-xs">
                                      <div className="font-semibold text-white mb-1">
                                        {passive.name}
                                      </div>
                                      <div className="space-y-1">
                                        {passive.effects.map(
                                          (
                                            effect: any,
                                            effectIndex: number
                                          ) => (
                                            <div
                                              key={effectIndex}
                                              className="flex items-center gap-2 text-xs"
                                            >
                                              <div className="w-3 h-3 bg-gray-600 rounded-full flex items-center justify-center text-xs text-white">
                                                {effectIndex + 1}
                                              </div>
                                              <span className="text-blue-400 text-xs">
                                                {renderEffectText(effect)}
                                              </span>
                                            </div>
                                          )
                                        )}
                                      </div>
                                    </div>
                                  )
                                )}
                              </div>
                            </div>
                          )}
                          <div className="mt-2">
                            <h5 className="text-xs font-semibold text-ripe-lemon mb-1">
                              Resources Required:
                            </h5>
                            <div className="flex gap-1">
                              {Object.entries(ego.resources).map(
                                ([resource, amount]) => (
                                  <div
                                    key={resource}
                                    className="flex items-center gap-1"
                                  >
                                    <span className="text-xs">
                                      {getResourceIcon(resource)}
                                    </span>
                                    <span className="text-xs text-white">
                                      {String(amount)}
                                    </span>
                                  </div>
                                )
                              )}
                            </div>
                          </div>
                          <div className="mt-2">
                            <h5 className="text-xs font-semibold text-ripe-lemon mb-1">
                              Corrosion:
                            </h5>
                            <div className="p-2 bg-gray-600 rounded">
                              <p className="text-xs text-gray-300">
                                {ego.corrosion}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Layout */}
      <div
        className="lg:hidden flex flex-col overflow-hidden"
        style={{ height: "100vh", maxHeight: "100vh" }}
      >
        {/* Character Art and Status - Top */}
        <div className="h-1/2 relative bg-gradient-to-br from-gray-800 to-gray-900">
          {/* Character Art */}
          <div className="absolute inset-0 flex items-center justify-center">
            <Image
              src={`/images/${character.identityName}.png`}
              alt={character.name}
              fill
              className="object-cover"
              onLoad={() =>
                console.log(
                  "Image loaded successfully:",
                  `/images/${character.identityName}.png`
                )
              }
              onError={() =>
                console.log(
                  "Image failed to load:",
                  `/images/${character.identityName}.png`
                )
              }
            />
          </div>

          {/* Status Overlay */}
          <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-70 p-3 rounded-lg min-w-fit">
            <div className="flex flex-col gap-2 text-white">
              {/* Base Stats Row */}
              <div className="flex items-center justify-center gap-6">
                <div className="flex items-center gap-1">
                  <span className="text-red-400">❤️</span>
                  <span className="text-sm">{character.hp}</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-blue-400">👢</span>
                  <span className="text-sm">{character.speed}</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-yellow-400">🛡️</span>
                  <span className="text-sm">{character.defense}</span>
                </div>
              </div>

              {/* Resistances Row */}
              <div className="flex items-center justify-center gap-4">
                <span className="text-xs text-gray-300">Resistances:</span>
                <div className="flex items-center gap-1">
                  <span>⚔️</span>
                  <span className="text-xs">{character.resistances.slash}</span>
                </div>
                <div className="flex items-center gap-1">
                  <span>👊</span>
                  <span className="text-xs">{character.resistances.blunt}</span>
                </div>
                <div className="flex items-center gap-1">
                  <span>💥</span>
                  <span className="text-xs">
                    {character.resistances.pierce}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Character Info and Tabs - Bottom */}
        <div className="h-1/2 bg-gray-800 p-4 flex flex-col overflow-hidden">
          {/* Character Header */}
          <div className="mb-3">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-12 h-12 bg-nero rounded-full flex items-center justify-center border-2 border-ripe-lemon">
                <span className="text-lg">{character.art}</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-ripe-lemon">
                  {character.name}
                </h1>
                <p className="text-sm text-white">{character.identityName}</p>
              </div>
              <div className="ml-auto text-right">
                <div className="text-ripe-lemon font-bold text-sm">
                  {character.rarity}
                </div>
                <div className="text-xs text-gray-400">
                  LV {character.level} III
                </div>
                <div className="text-xs text-gray-400">HP {character.hp}</div>
              </div>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="flex space-x-1 mb-3 bg-gray-700 p-1 rounded-lg">
            <button
              onClick={() => setActiveTab("summary")}
              className={`flex-1 py-2 px-2 rounded-md font-semibold text-sm transition-colors ${
                activeTab === "summary"
                  ? "bg-ripe-lemon text-nero"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              Summary
            </button>
            <button
              onClick={() => setActiveTab("skill")}
              className={`flex-1 py-2 px-2 rounded-md font-semibold text-sm transition-colors ${
                activeTab === "skill"
                  ? "bg-ripe-lemon text-nero"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              Skill
            </button>
            <button
              onClick={() => setActiveTab("ego")}
              className={`flex-1 py-2 px-2 rounded-md font-semibold text-sm transition-colors ${
                activeTab === "ego"
                  ? "bg-ripe-lemon text-nero"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              E.G.O
            </button>
          </div>

          {/* Tab Content */}
          <div className="flex-1 overflow-y-auto overflow-x-hidden">
            {activeTab === "summary" && (
              <div>
                <h3 className="text-lg font-bold text-ripe-lemon mb-3">
                  Character Summary
                </h3>

                {/* EGO Slots */}
                <div className="mb-4">
                  <h4 className="text-sm font-semibold text-white mb-2">
                    E.G.O Slots
                  </h4>
                  <div className="grid grid-cols-5 gap-1 w-full">
                    {character.egos.map((ego: any, index: number) => (
                      <div
                        key={index}
                        className="bg-gray-700 p-2 rounded-lg text-center"
                      >
                        <div className="text-xs text-ripe-lemon font-bold mb-1">
                          {ego.riskLevel}
                        </div>
                        <div className="text-xs text-white">{ego.name}</div>
                      </div>
                    ))}
                    {/* Empty slots */}
                    {Array.from({ length: 5 - character.egos.length }).map(
                      (_, index) => (
                        <div
                          key={index + character.egos.length}
                          className="bg-gray-600 p-2 rounded-lg text-center"
                        >
                          <div className="text-xs text-gray-400">Empty</div>
                        </div>
                      )
                    )}
                  </div>
                </div>

                {/* Skills Overview */}
                <div>
                  <h4 className="text-sm font-semibold text-white mb-2">
                    Skills
                  </h4>
                  <div className="grid grid-cols-4 gap-1 w-full">
                    {character.skills.map((skill: any, index: number) => (
                      <div
                        key={index}
                        className="bg-gray-700 p-2 rounded-lg text-center"
                      >
                        <div className="text-lg mb-1">{skill.icon}</div>
                        <div className="text-xs text-white">{skill.name}</div>
                        <div className="text-xs text-ripe-lemon">
                          +{skill.coinPower}
                        </div>
                        <div className="text-xs text-gray-400">
                          {skill.weight}
                        </div>
                        <div className="text-xs text-gray-400"></div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === "skill" && (
              <div>
                <h3 className="text-lg font-bold text-ripe-lemon mb-3">
                  Skills
                </h3>
                <div className="space-y-2">
                  {character.skills.map((skill: any, index: number) => (
                    <div key={index} className="bg-gray-700 p-2 rounded-lg">
                      <div className="flex items-start gap-2">
                        <div className="w-8 h-8 bg-nero rounded-lg flex items-center justify-center border-2 border-ripe-lemon">
                          <span className="text-sm">{skill.icon}</span>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-ripe-lemon font-bold text-xs">
                              +{skill.coinPower}
                            </span>
                            <h4 className="text-sm font-semibold text-white">
                              {skill.name}
                            </h4>
                            <span className="text-white text-xs">
                              ×{skill.coinCount}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-ripe-lemon">⚔️</span>
                            <span className="text-white text-xs">
                              {skill.basePower}
                            </span>
                            <span className="text-ripe-lemon text-xs">
                              +{skill.coinPower}
                            </span>
                            <span className="text-white text-xs">
                              {skill.typing}
                            </span>
                            <span className="text-white text-xs">
                              W{skill.weight}
                            </span>
                          </div>
                          <div className="space-y-1">
                            {skill.effects.map(
                              (effect: any, effectIndex: number) => (
                                <div
                                  key={effectIndex}
                                  className="flex items-center gap-2 text-xs"
                                >
                                  <div className="w-3 h-3 bg-gray-600 rounded flex items-center justify-center text-xs text-white">
                                    {effectIndex + 1}
                                  </div>
                                  <span className="text-green-400 text-xs">
                                    {renderEffectText(effect)}
                                  </span>
                                </div>
                              )
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "ego" && (
              <div>
                <h3 className="text-lg font-bold text-ripe-lemon mb-3">
                  E.G.O
                </h3>
                <div className="space-y-2">
                  {character.egos.map((ego: any, index: number) => (
                    <div key={index} className="bg-gray-700 p-2 rounded-lg">
                      <div className="flex items-start gap-2">
                        <div className="w-8 h-8 bg-nero rounded-lg flex items-center justify-center border-2 border-ripe-lemon">
                          <span className="text-sm">{character.art}</span>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-ripe-lemon font-bold text-xs">
                              {ego.riskLevel}
                            </span>
                            <h4 className="text-sm font-semibold text-white">
                              {ego.name}
                            </h4>
                          </div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-ripe-lemon">⚔️</span>
                            <span className="text-white text-xs">
                              {ego.basePower}
                            </span>
                            <span className="text-ripe-lemon text-xs">
                              +{ego.coinPower}
                            </span>
                            <span className="text-white text-xs">
                              {ego.typing}
                            </span>
                            <span className="text-white text-xs">
                              W{ego.weight}
                            </span>
                            <span className="text-white text-xs">
                              ×{ego.coinCount}
                            </span>
                            <span className="text-white text-xs">
                              {ego.sanityConsumption} SP
                            </span>
                          </div>
                          <div className="space-y-1 mb-2">
                            {ego.effects.map(
                              (effect: any, effectIndex: number) => (
                                <div
                                  key={effectIndex}
                                  className="flex items-center gap-2 text-xs"
                                >
                                  <div className="w-3 h-3 bg-gray-600 rounded-full flex items-center justify-center text-xs text-white">
                                    {effectIndex + 1}
                                  </div>
                                  <span className="text-green-400 text-xs">
                                    {renderEffectText(effect)}
                                  </span>
                                </div>
                              )
                            )}
                          </div>
                          {ego.passives && ego.passives.length > 0 && (
                            <div className="mt-1">
                              <h5 className="text-xs font-semibold text-ripe-lemon mb-1">
                                Passives:
                              </h5>
                              <div className="space-y-1">
                                {ego.passives.map(
                                  (passive: any, passiveIndex: number) => (
                                    <div key={passiveIndex} className="text-xs">
                                      <div className="font-semibold text-white mb-1">
                                        {passive.name}
                                      </div>
                                      <div className="space-y-1">
                                        {passive.effects.map(
                                          (
                                            effect: any,
                                            effectIndex: number
                                          ) => (
                                            <div
                                              key={effectIndex}
                                              className="flex items-center gap-2 text-xs"
                                            >
                                              <div className="w-2 h-2 bg-gray-600 rounded-full flex items-center justify-center text-xs text-white">
                                                {effectIndex + 1}
                                              </div>
                                              <span className="text-blue-400 text-xs">
                                                {renderEffectText(effect)}
                                              </span>
                                            </div>
                                          )
                                        )}
                                      </div>
                                    </div>
                                  )
                                )}
                              </div>
                            </div>
                          )}
                          <div className="mt-1">
                            <h5 className="text-xs font-semibold text-ripe-lemon mb-1">
                              Resources Required:
                            </h5>
                            <div className="flex gap-1">
                              {Object.entries(ego.resources).map(
                                ([resource, amount]) => (
                                  <div
                                    key={resource}
                                    className="flex items-center gap-1"
                                  >
                                    <span className="text-xs">
                                      {getResourceIcon(resource)}
                                    </span>
                                    <span className="text-xs text-white">
                                      {String(amount)}
                                    </span>
                                  </div>
                                )
                              )}
                            </div>
                          </div>
                          <div className="mt-1">
                            <h5 className="text-xs font-semibold text-ripe-lemon mb-1">
                              Corrosion:
                            </h5>
                            <div className="p-1 bg-gray-600 rounded">
                              <p className="text-xs text-gray-300">
                                {ego.corrosion}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Helper function to get resource icons
function getResourceIcon(resource: string): string {
  const icons: { [key: string]: string } = {
    wrath: "😡",
    lust: "💋",
    sloth: "😴",
    gluttony: "🍽️",
    gloom: "😞",
    pride: "😤",
    envy: "😒",
  };
  return icons[resource] || "❓";
}

// Helper function to get skill icons based on typing
function getSkillIcon(typing: string): string {
  const icons: { [key: string]: string } = {
    Slash: "⚔️",
    Pierce: "🗡️",
    Blunt: "🔨",
    Evade: "🛡️",
    Defense: "🛡️",
  };
  return icons[typing] || "⚔️";
}

// Helper function to convert resistance values to text
function getResistanceText(value: number): string {
  if (value >= 2) return "Fatal [x2]";
  if (value === 1) return "Normal [x1]";
  if (value === 0) return "Ineff. [x0.5]";
  return "Normal [x1]";
}

// Helper function to render effect text with appropriate tooltips
function renderEffectText(effect: string) {
  // Define patterns for different effect types
  const patterns = [
    { regex: /(Tremor)/g, type: "tremor" as const },
    { regex: /(Sinking)/g, type: "sinking" as const },
    { regex: /(Bleed)/g, type: "bleed" as const },
    { regex: /(Burn)/g, type: "burn" as const },
    { regex: /(Attack Up|Offense Level)/g, type: "attack-up" as const },
    { regex: /(Defense Down|Defense Level)/g, type: "defense-down" as const },
  ];
  
  // Check if the entire effect matches a single tooltip type
  const fullTooltipType = detectTooltipType(effect);
  if (fullTooltipType) {
    const stacks = extractStacks(effect);
    return (
      <TooltipRegistry type={fullTooltipType} stacks={stacks}>
        {effect}
      </TooltipRegistry>
    );
  }
  
  // Split the effect by patterns and apply tooltips to individual terms
  let parts: (string | JSX.Element)[] = [effect];
  
  patterns.forEach(({ regex, type }) => {
    const newParts: (string | JSX.Element)[] = [];
    
    parts.forEach((part, index) => {
      if (typeof part === "string") {
        const matches = Array.from(part.matchAll(regex));
        if (matches.length > 0) {
          let lastIndex = 0;
          matches.forEach((match) => {
            if (match.index !== undefined) {
              // Add text before the match
              if (match.index > lastIndex) {
                newParts.push(part.slice(lastIndex, match.index));
              }
              
              // Add the tooltip for the match
              const stacks = extractStacks(match[0]);
              newParts.push(
                <TooltipRegistry key={`${type}-${index}-${match.index}`} type={type} stacks={stacks}>
                  {match[0]}
                </TooltipRegistry>
              );
              
              lastIndex = match.index + match[0].length;
            }
          });
          
          // Add remaining text after the last match
          if (lastIndex < part.length) {
            newParts.push(part.slice(lastIndex));
          }
        } else {
          newParts.push(part);
        }
      } else {
        newParts.push(part);
      }
    });
    
    parts = newParts;
  });
  
  // If no tooltips were applied, return the original effect
  if (parts.length === 1 && typeof parts[0] === "string") {
    return effect;
  }
  
  return <>{parts}</>;
}
