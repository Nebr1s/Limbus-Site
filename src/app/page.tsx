import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-100 to-gray-200">
      {/* Hero Section */}
      <section className="relative py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <div className="mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-ripe-lemon rounded-full mb-6">
              <span className="text-nero font-bold text-3xl">L</span>
            </div>
            <h1 className="text-4xl sm:text-6xl font-bold text-nero mb-6">
              Limbus Database
            </h1>
            <p className="text-xl sm:text-2xl text-gray-700 mb-8 max-w-3xl mx-auto">
              Your comprehensive guide to Limbus Company characters, teams, and identities. 
              Build the perfect team and discover powerful ID/EGO combinations.
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              href="/teams" 
              className="limbus-button text-lg px-8 py-4"
            >
              Build Teams
            </Link>
            <Link 
              href="/search" 
              className="bg-tamarillo text-white border-2 border-tamarillo px-8 py-4 rounded-lg font-semibold text-lg transition-all duration-200 hover:bg-white hover:text-tamarillo"
            >
              Search ID/EGO
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-bold text-center text-nero mb-12">
            What You Can Do
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Teams Feature */}
            <div className="limbus-card p-6 text-center">
              <div className="text-4xl mb-4">👥</div>
              <h3 className="text-xl font-bold text-ripe-lemon mb-4">Team Builder</h3>
              <p className="text-gray-300 mb-6">
                Create and manage your character teams with an interface inspired by the game&apos;s team selection screen.
              </p>
              <Link href="/teams" className="limbus-button">
                Build Teams
              </Link>
            </div>

            {/* Search Feature */}
            <div className="limbus-card p-6 text-center">
              <div className="text-4xl mb-4">🔍</div>
              <h3 className="text-xl font-bold text-ripe-lemon mb-4">ID/EGO Search</h3>
              <p className="text-gray-300 mb-6">
                Find the perfect identities and EGOs with advanced filtering and search capabilities.
              </p>
              <Link href="/search" className="limbus-button">
                Start Searching
              </Link>
            </div>

            {/* Database Feature */}
            <div className="limbus-card p-6 text-center">
              <div className="text-4xl mb-4">📊</div>
              <h3 className="text-xl font-bold text-ripe-lemon mb-4">Comprehensive Database</h3>
              <p className="text-gray-300 mb-6">
                Access detailed information about characters, their abilities, and optimal team compositions.
              </p>
              <Link href="/search" className="limbus-button">
                Explore Database
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Game Info Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-nero mb-8">
            About Limbus Company
          </h2>
          <div className="bg-gray-800 border-2 border-ripe-lemon rounded-lg p-8">
            <p className="text-lg text-gray-300 leading-relaxed">
              Limbus Company is a turn-based RPG where you lead a team of Sinners through the dangerous City. 
              Each character can equip different Identities (IDs) and EGOs to change their abilities and appearance. 
              This database helps you discover the best combinations and build powerful teams for your journey.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-nero">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-ripe-lemon mb-8">
            Ready to Build Your Team?
          </h2>
          <p className="text-xl text-gray-300 mb-8">
            Start exploring characters and building the perfect team for your Limbus Company adventure.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/teams" className="limbus-button text-lg px-8 py-4">
              Get Started
            </Link>
            <Link href="/search" className="bg-tamarillo text-white border-2 border-tamarillo px-8 py-4 rounded-lg font-semibold text-lg transition-all duration-200 hover:bg-white hover:text-tamarillo">
              Browse Database
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}