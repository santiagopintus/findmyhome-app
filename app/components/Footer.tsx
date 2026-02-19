import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-gray-200 bg-white mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col items-center gap-4">
        <nav className="flex items-center gap-6">
          <Link href="/" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">
            Propiedades
          </Link>
          <Link href="/favoritos" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">
            Favoritos
          </Link>
          <Link href="/add" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">
            Agregar
          </Link>
        </nav>
        <p className="text-sm text-gray-400">© 2025 Santiago Pintus</p>
      </div>
    </footer>
  );
}
