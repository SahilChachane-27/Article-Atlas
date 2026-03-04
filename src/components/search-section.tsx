'use client';

import React, { useState, useTransition } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Loader2, FilterX } from 'lucide-react';
import { getArticles, getDistinctJournals, getDistinctYears } from '@/lib/data';
import type { Article } from '@/lib/types';
import { ArticleCard } from './article-card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';

interface SearchSectionProps {
  initialArticles: Article[];
}

export default function SearchSection({ initialArticles }: SearchSectionProps) {
  const [isPending, startTransition] = useTransition();
  const [query, setQuery] = useState('');
  const [year, setYear] = useState<string>('');
  const [journal, setJournal] = useState<string>('');
  const [results, setResults] = useState<Article[]>(initialArticles);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(initialArticles.length > 0);
  const [journals, setJournals] = useState<string[]>([]);
  const [years, setYears] = useState<number[]>([]);
  const [hasSearched, setHasSearched] = useState(initialArticles.length > 0);

  React.useEffect(() => {
    getDistinctJournals().then(setJournals);
    getDistinctYears().then(setYears);
  }, []);

  const handleSearch = (currentPage = 1) => {
    if (!hasSearched) {
      setHasSearched(true);
    }
    startTransition(async () => {
      const newArticles = await getArticles({ 
        query, 
        year: year ? parseInt(year) : undefined,
        journal: journal || undefined,
        limit: 5, 
        page: currentPage 
      });
      setResults(prev => currentPage === 1 ? newArticles : [...prev, ...newArticles]);
      setHasMore(newArticles.length === 5);
      setPage(currentPage);
    });
  };

  const handleLoadMore = () => {
    handleSearch(page + 1);
  };
  
  const onFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    handleSearch(1);
  };

  const onResetFilters = () => {
    setQuery('');
    setYear('');
    setJournal('');
    setResults([]);
    setPage(1);
    setHasMore(false);
    setHasSearched(false);
  }

  return (
    <div className="w-full space-y-8">
      <div className="p-6 sm:p-8 bg-card rounded-2xl shadow-xl border">
        <form onSubmit={onFormSubmit} className="space-y-6">
          <div className="flex w-full flex-col sm:flex-row items-center space-y-2 sm:space-y-0 sm:space-x-2">
            <div className="relative w-full">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search articles by title, journal, or DOI..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="text-base h-14 pl-12 shadow-sm bg-background/50"
                suppressHydrationWarning
              />
            </div>
            <Button type="submit" size="lg" disabled={isPending} className="h-14 w-full sm:w-auto px-8 shadow-sm">
              {isPending && page === 1 ? (
                <Loader2 className="animate-spin" />
              ) : (
                <Search className="sm:hidden" />
              )}
              <span className="hidden sm:block">Search</span>
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              <div className="space-y-2">
                <Label htmlFor="journal-filter">Filter by Journal</Label>
                <Select value={journal} onValueChange={(v) => setJournal(v === 'all' ? '' : v)}>
                    <SelectTrigger id="journal-filter" suppressHydrationWarning><SelectValue placeholder="All Journals" /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Journals</SelectItem>
                        {journals.map(j => <SelectItem key={j} value={j}>{j}</SelectItem>)}
                    </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="year-filter">Filter by Year</Label>
                <Select value={year} onValueChange={(v) => setYear(v === 'all' ? '' : v)}>
                    <SelectTrigger id="year-filter" suppressHydrationWarning><SelectValue placeholder="All Years" /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Years</SelectItem>
                        {years.map(y => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}
                    </SelectContent>
                </Select>
              </div>
              <div className="flex items-end">
                 <Button onClick={onResetFilters} variant="ghost" className="w-full text-muted-foreground hover:bg-muted" type="button">
                    <FilterX className="mr-2 h-4 w-4" />
                    Reset All
                 </Button>
              </div>
          </div>
        </form>
      </div>
      
      <div className="mt-8">
        {isPending && page === 1 ? (
          <div className="flex justify-center items-center mt-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <>
            <div className="space-y-4">
              {results.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>

            {hasSearched && results.length === 0 && (
              <div className="text-center py-10 border-2 border-dashed rounded-lg mt-8 bg-card/50">
                <h3 className="text-xl font-semibold">No Articles Found</h3>
                <p className="text-muted-foreground mt-2">Try adjusting your search or filters.</p>
              </div>
            )}
            
            {hasMore && (
              <div className="mt-6 text-center">
                <Button onClick={handleLoadMore} disabled={isPending} variant="outline" size="lg">
                  {isPending ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading...</> : 'Load More Articles'}
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
