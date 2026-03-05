'use server';

import { BookMarked } from 'lucide-react';
import SearchSection from '@/components/search-section';
import { getDistinctJournals, getDistinctYears } from '@/lib/data';

export default async function Home() {
  const journals = await getDistinctJournals();
  const years = await getDistinctYears();

  return (
    <div className="flex flex-col min-h-screen">
      <div className="absolute inset-0 -z-10 h-full w-full bg-background bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
      <div className="absolute inset-0 -z-20 h-full w-full bg-background [background:radial-gradient(125%_125%_at_50%_10%,hsl(var(--background))_40%,hsl(var(--primary))_100%)] opacity-20"></div>

      <header className="container mx-auto px-4 py-4">
        <div className="flex items-center gap-2 text-primary">
          <BookMarked className="h-7 w-7" />
          <span className="text-xl font-bold">Article Atlas</span>
        </div>
      </header>
      <main className="flex-1 flex flex-col items-center justify-start p-4 pt-12 sm:pt-16">
        <div className="w-full max-w-4xl">
          <div className="text-center mb-12">
            <h1 className="font-extrabold text-4xl sm:text-5xl md:text-6xl text-primary tracking-tight">
              Explore the Article Atlas
            </h1>
            <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
              Your gateway to a universe of research. Powerful, fast, and intuitive search.
            </p>
          </div>
          <SearchSection initialArticles={[]} journals={journals} years={years} />
        </div>
      </main>
      <footer className="w-full py-4 text-center text-sm text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} Article Atlas. All rights reserved.</p>
      </footer>
    </div>
  );
}
