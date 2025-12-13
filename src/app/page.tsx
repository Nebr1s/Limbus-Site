import Link from "next/link";
import Image from "next/image";

export default function Home() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <div className="mb-8">
            <div className="inline-flex items-center justify-center mb-6">
              <Image
                src="/images/favicon.png"
                alt="Limbus Database Logo"
                width={150}
                height={150}
                className="w-32 h-32"
              />
            </div>
            <h1 className="text-4xl sm:text-6xl font-bold mb-6 text-ripe-lemon">
              Limbus Company Database
            </h1>
            <p className="text-xl sm:text-2xl text-accent-text mb-8 max-w-3xl mx-auto">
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
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-ripe-lemon">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-bold text-center text-nero mb-12">
            What Can You Do?
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Teams Feature */}
            <div className="limbus-card p-6 text-center">
              <div className="text-4xl mb-4">👥</div>
              <h3 className="text-xl font-bold text-ripe-lemon mb-4">Team Builder</h3>
              <p className="text-accent-text mb-6">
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
              <p className="text-accent-text mb-6">
                Find the perfect identities and EGOs with advanced filtering and search capabilities.
              </p>
              <Link href="/search" className="limbus-button">
                Start Searching
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Game Info Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-background">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-ripe-lemon mb-8">
            About Limbus Company
          </h2>
          <div className="bg-gray-800 border-2 border-ripe-lemon rounded-lg p-8">
            <p className="text-lg text-accent-text leading-relaxed">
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
          <p className="text-xl text-accent-text mb-8">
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