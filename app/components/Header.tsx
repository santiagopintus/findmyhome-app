import Link from "next/link";
import { Heart, Home } from "lucide-react";

export default function Header() {
  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">

        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 flex-shrink-0">
          <div className="w-8 h-8 bg-rose-500 rounded-lg flex items-center justify-center">
            <Home className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-lg text-gray-900 hidden sm:block">
            Encontremos Casa
          </span>
        </Link>

        {/* Search bar — placeholder */}
        <div className="flex-1 max-w-xl hidden md:block">
          <div className="flex items-center border border-gray-300 rounded-full px-4 py-2 shadow-sm hover:shadow-md transition-shadow bg-white cursor-text">
            <span className="text-sm text-gray-400">Buscar por zona, barrio o ciudad…</span>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex items-center gap-2">
          <Link
            href="/favoritos"
            className="flex items-center gap-1.5 text-sm font-medium text-gray-700 hover:text-gray-900 px-3 py-2 rounded-full hover:bg-gray-100 transition-colors"
          >
            <Heart className="w-4 h-4" />
            <span className="hidden sm:inline">Favoritos</span>
          </Link>

          {/* Placeholder auth buttons */}
          <button className="text-sm font-medium text-gray-700 hover:text-gray-900 px-3 py-2 rounded-full hover:bg-gray-100 transition-colors">
            Ingresar
          </button>
          <button className="bg-rose-500 hover:bg-rose-600 text-white text-sm font-medium px-4 py-2 rounded-full transition-colors">
            Registrarse
          </button>
        </nav>

      </div>
    </header>
  );
}
