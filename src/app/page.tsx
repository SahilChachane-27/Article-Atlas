import { BookMarked } from 'lucide-react';
import SearchSection from '@/components/search-section';
import { getArticles } from '@/lib/data';

export default async function Home() {
  const initialArticles = await getArticles({ limit: 5 });

  return (
    <div className="flex flex-col min-h-screen">
      <header className="container mx-auto px-4 py-4">
        <div className="flex items-center gap-2 text-primary">
          <BookMarked className="h-7 w-7" />
          <span className="text-xl font-bold">Article Atlas</span>
        </div>
      </header>
      <main className="flex-1 flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-4xl">
          <div className="text-center mb-12">
            <h1 className="font-bold text-4xl sm:text-5xl md:text-6xl text-primary tracking-tight">
              Article Atlas
            </h1>
            <p className="mt-3 text-lg text-muted-foreground max-w-2xl mx-auto">
              Your gateway to a world of research. Search by title, journal, or DOI.
            </p>
          </div>
          <SearchSection initialArticles={initialArticles} />
        </div>
      </main>
      <footer className="w-full py-4 text-center text-sm text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} Article Atlas. All rights reserved.</p>
      </footer>
    </div>
  );
}
