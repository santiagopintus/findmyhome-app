import Link from "next/link";
import { Heart, Home, PlusCircle } from "lucide-react";

export default function Header() {
  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">

        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 flex-shrink-0">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: "#FF385C" }}>
            <Home className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-lg text-gray-900 hidden sm:block">
            Earthbnb
          </span>
        </Link>

        {/* Nav */}
        <nav className="flex items-center gap-1">
          <Link
            href="/"
            className="flex items-center gap-1.5 text-sm font-medium text-gray-700 hover:text-gray-900 px-3 py-2 rounded-full hover:bg-gray-100 transition-colors"
          >
            <Home className="w-4 h-4" />
            <span className="hidden sm:inline">Propiedades</span>
          </Link>

          <Link
            href="/favoritos"
            className="flex items-center gap-1.5 text-sm font-medium text-gray-700 hover:text-gray-900 px-3 py-2 rounded-full hover:bg-gray-100 transition-colors"
          >
            <Heart className="w-4 h-4" />
            <span className="hidden sm:inline">Favoritos</span>
          </Link>

          <Link
            href="/add"
            className="flex items-center gap-1.5 text-sm font-medium text-white px-4 py-2 rounded-full transition-colors"
            style={{ backgroundColor: "#FF385C" }}
          >
            <PlusCircle className="w-4 h-4" />
            <span className="hidden sm:inline">Agregar</span>
          </Link>
        </nav>

      </div>
    </header>
  );
}
