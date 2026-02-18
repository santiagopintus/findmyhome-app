import Header from "@/app/components/Header";

export default function Home() {
  return (
    <>
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* TODO: search bar + filters */}
        {/* TODO: property grid */}
        <p className="text-center text-gray-400 py-24 text-sm">
          Las propiedades aparecerán aquí.
        </p>
      </main>
    </>
  );
}
