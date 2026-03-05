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
      
      <main className="flex-1 flex flex-col items-center p-4">
        <div className="w-full max-w-4xl pt-20 sm:pt-28">
            <div className="flex flex-col items-center text-center mb-10">
              <div className="flex items-center gap-3 text-primary mb-6">
                <BookMarked className="h-10 w-10 sm:h-12 sm:w-12" />
                <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">Article Atlas</h1>
              </div>
              <p className="text-lg text-muted-foreground max-w-md">
                  Your gateway to a universe of research.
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
