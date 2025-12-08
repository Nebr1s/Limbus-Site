'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';

export default function Navbar() {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [user, setUser] = useState<any>(null);

  // Check authentication
  useEffect(() => {
    const checkAuth = () => {
      try {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
          const userData = JSON.parse(storedUser);
          setUser(userData);
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error("Failed to load user:", error);
        setUser(null);
      }
    };

    checkAuth();
    // Check on pathname changes (when navigating between pages)
    // Also listen for storage changes (when user logs in/out in another tab)
    window.addEventListener('storage', checkAuth);
    return () => window.removeEventListener('storage', checkAuth);
  }, [pathname]); // Re-check when pathname changes

  const publicNavItems = [
    { href: '/', label: 'Home', icon: '🏠' },
    { href: '/teams', label: 'Teams', icon: '👥' },
    { href: '/search', label: 'ID/EGO Search', icon: '🔍' },
  ];

  const privateNavItems = [
    { href: '/liked', label: 'Liked', icon: '❤️' },
    { href: '/collection', label: 'Collection', icon: '📦' },
  ];

  const navItems = user ? [...publicNavItems, ...privateNavItems] : publicNavItems;

  return (
    <nav className="bg-nero border-b-2 border-ripe-lemon sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-ripe-lemon rounded-full flex items-center justify-center">
              <span className="text-nero font-bold text-lg">L</span>
            </div>
            <span className="text-ripe-lemon font-bold text-xl hidden sm:block">
              Limbus Database
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex space-x-8">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-all duration-200 ${
                  pathname === item.href
                    ? 'bg-ripe-lemon text-nero'
                    : 'text-ripe-lemon hover:bg-ripe-lemon hover:text-nero'
                }`}
              >
                <span>{item.icon}</span>
                <span className="font-semibold">{item.label}</span>
              </Link>
            ))}
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden text-ripe-lemon hover:text-white transition-colors"
            aria-label="Toggle menu"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              {isMenuOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden border-t border-ripe-lemon">
            <div className="px-2 pt-2 pb-3 space-y-1">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsMenuOpen(false)}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-all duration-200 ${
                    pathname === item.href
                      ? 'bg-ripe-lemon text-nero'
                      : 'text-ripe-lemon hover:bg-ripe-lemon hover:text-nero'
                  }`}
                >
                  <span>{item.icon}</span>
                  <span className="font-semibold">{item.label}</span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
