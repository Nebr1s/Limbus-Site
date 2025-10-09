"use client";

import { egoApi, identityApi, sinnerApi } from "@/lib/api/client";
import { useEffect, useState } from "react";

export default function TestDatabasePage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<{
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    sinners: any[];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    identities: any[];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    egos: any[];
  }>({
    sinners: [],
    identities: [],
    egos: [],
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const [sinnersResponse, identitiesResponse, egosResponse] =
          await Promise.all([
            sinnerApi.getAll(),
            identityApi.getAll(),
            egoApi.getAll(),
          ]);

        setData({
          sinners: sinnersResponse.success ? sinnersResponse.data : [],
          identities: identitiesResponse.success ? identitiesResponse.data : [],
          egos: egosResponse.success ? egosResponse.data : [],
        });

        // Check for errors
        const errors = [sinnersResponse, identitiesResponse, egosResponse]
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 p-8">
        <div className="max-w-4xl mx-auto">
          <div className="limbus-card p-6">
            <h1 className="text-2xl font-bold text-ripe-lemon mb-4">
              Database Connection Test
            </h1>
            <div className="animate-pulse space-y-4">
              <div className="h-4 bg-gray-300 rounded w-3/4"></div>
              <div className="h-4 bg-gray-300 rounded w-1/2"></div>
              <div className="h-4 bg-gray-300 rounded w-2/3"></div>
            </div>
            <p className="text-gray-400 mt-4">
              Connecting to MySQL database...
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 p-8">
        <div className="max-w-4xl mx-auto">
          <div className="limbus-card p-6">
            <h1 className="text-2xl font-bold text-ripe-lemon mb-4">
              Database Connection Test
            </h1>
            <div className="text-red-500 mb-4">
              <strong>Error:</strong> {error}
            </div>
            <div className="text-sm text-gray-400">
              <p>Make sure:</p>
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li>Your MySQL database is running on 127.27.160.1:3306</li>
                <li>Database &apos;LimbusTest&apos; exists</li>
                <li>
                  User &apos;faust&apos; has access with password
                  &apos;swei&apos;
                </li>
                <li>Tables have been created and populated</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="limbus-card p-6 mb-6">
          <h1 className="text-2xl font-bold text-ripe-lemon mb-4">
            Database Connection Test
          </h1>
          <div className="text-green-500 mb-4">
            ✅ Successfully connected to MySQL database!
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gray-800 p-4 rounded-lg">
              <h3 className="text-lg font-bold text-ripe-lemon mb-2">
                Sinners
              </h3>
              <p className="text-3xl font-bold text-white">
                {data.sinners.length}
              </p>
              <p className="text-sm text-gray-400">Characters</p>
            </div>

            <div className="bg-gray-800 p-4 rounded-lg">
              <h3 className="text-lg font-bold text-ripe-lemon mb-2">
                Identities
              </h3>
              <p className="text-3xl font-bold text-white">
                {data.identities.length}
              </p>
              <p className="text-sm text-gray-400">ID Variants</p>
            </div>

            <div className="bg-gray-800 p-4 rounded-lg">
              <h3 className="text-lg font-bold text-ripe-lemon mb-2">EGOs</h3>
              <p className="text-3xl font-bold text-white">
                {data.egos.length}
              </p>
              <p className="text-sm text-gray-400">EGO Skills</p>
            </div>
          </div>
        </div>

        {/* Sample Data Display */}
        {data.sinners.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Sinners */}
            <div className="limbus-card p-4">
              <h3 className="text-lg font-bold text-ripe-lemon mb-3">
                Sample Sinners
              </h3>
              <div className="space-y-2">
                {data.sinners.slice(0, 5).map(
                  (
                    sinner: any // eslint-disable-line @typescript-eslint/no-explicit-any
                  ) => (
                    <div key={sinner.id} className="text-sm text-gray-300">
                      {sinner.name}
                    </div>
                  )
                )}
              </div>
            </div>

            {/* Identities */}
            <div className="limbus-card p-4">
              <h3 className="text-lg font-bold text-ripe-lemon mb-3">
                Sample Identities
              </h3>
              <div className="space-y-2">
                {data.identities.slice(0, 5).map(
                  (
                    identity: any // eslint-disable-line @typescript-eslint/no-explicit-any
                  ) => (
                    <div key={identity.id} className="text-sm text-gray-300">
                      {identity.name} (Rarity: {identity.rarity})
                    </div>
                  )
                )}
              </div>
            </div>

            {/* EGOs */}
            <div className="limbus-card p-4">
              <h3 className="text-lg font-bold text-ripe-lemon mb-3">
                Sample EGOs
              </h3>
              <div className="space-y-2">
                {data.egos.slice(0, 5).map(
                  (
                    ego: any // eslint-disable-line @typescript-eslint/no-explicit-any
                  ) => (
                    <div key={ego.id} className="text-sm text-gray-300">
                      {ego.name} (Class: {ego.riskLevel})
                    </div>
                  )
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
