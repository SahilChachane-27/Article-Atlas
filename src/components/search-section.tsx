'use client';

import React, { useState, useTransition } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Loader2 } from 'lucide-react';
import { getArticles } from '@/lib/data';
import type { Article } from '@/lib/types';
import { ArticleCard } from './article-card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';

interface SearchSectionProps {
  initialArticles: Article[];
  journals: string[];
  years: number[];
}

export default function SearchSection({ initialArticles, journals, years }: SearchSectionProps) {
  const [isPending, startTransition] = useTransition();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Article[]>(initialArticles);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [selectedJournal, setSelectedJournal] = useState('all');
  const [selectedYear, setSelectedYear] = useState('all');

  const performSearch = (
    searchPage: number,
    searchParams: { query: string; journal: string; year: string }
  ) => {
    // If all inputs are empty/default, don't show the results section
    if (!searchParams.query.trim() && searchParams.journal === 'all' && searchParams.year === 'all') {
        setResults([]);
        setHasSearched(false);
        setHasMore(false);
        return;
    }
    
    if (!hasSearched) setHasSearched(true);

    startTransition(async () => {
      const newArticles = await getArticles({
        query: searchParams.query,
        limit: 5,
        page: searchPage,
        journal: searchParams.journal === 'all' ? undefined : searchParams.journal,
        year: searchParams.year === 'all' ? undefined : Number(searchParams.year),
      });
      setResults(prev => (searchPage === 1 ? newArticles : [...prev, ...newArticles]));
      setHasMore(newArticles.length === 5);
      setPage(searchPage);
    });
  };

  const triggerNewSearch = (params: { query: string; journal: string; year: string }) => {
    setPage(1);
    performSearch(1, params);
  };

  const onFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    triggerNewSearch({ query, journal: selectedJournal, year: selectedYear });
  };

  const handleLoadMore = () => {
    performSearch(page + 1, { query, journal: selectedJournal, year: selectedYear });
  };

  const handleJournalChange = (journal: string) => {
    setSelectedJournal(journal);
    triggerNewSearch({ query, journal, year: selectedYear });
  };

  const handleYearChange = (year: string) => {
    setSelectedYear(year);
    triggerNewSearch({ query, journal: selectedJournal, year });
  };
  
  const handleReset = () => {
    setQuery('');
    setSelectedJournal('all');
    setSelectedYear('all');
    triggerNewSearch({query: '', journal: 'all', year: 'all'});
  };

  return (
    <div className="w-full space-y-8">
      <form onSubmit={onFormSubmit} className="flex w-full items-center space-x-2">
        <div className="relative w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search for articles and press Enter..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="text-base h-14 pl-12 rounded-full shadow-lg border-transparent focus:border-primary bg-card"
            suppressHydrationWarning
          />
        </div>
        <Button type="submit" size="icon" disabled={isPending && page === 1} className="h-14 w-14 rounded-full shadow-lg shrink-0" suppressHydrationWarning>
            {isPending && page === 1 ? (
                <Loader2 className="animate-spin" />
            ) : (
                <Search />
            )}
            <span className="sr-only">Search</span>
        </Button>
      </form>

      {hasSearched && (
        <div className="mt-8 animate-in fade-in-50 duration-500">
          <div className="p-6 bg-card/50 rounded-2xl shadow-lg border mb-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                    <Label htmlFor="journal-filter" className="text-sm font-medium">Filter by Journal</Label>
                    <Select value={selectedJournal} onValueChange={handleJournalChange}>
                        <SelectTrigger id="journal-filter" className="mt-2">
                            <SelectValue placeholder="All Journals" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Journals</SelectItem>
                            {journals.map((journal) => (
                                <SelectItem key={journal} value={journal}>
                                    {journal}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                <div>
                    <Label htmlFor="year-filter" className="text-sm font-medium">Filter by Year</Label>
                    <Select value={selectedYear} onValueChange={handleYearChange}>
                        <SelectTrigger id="year-filter" className="mt-2">
                            <SelectValue placeholder="All Years" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Years</SelectItem>
                            {years.map((year) => (
                                <SelectItem key={year} value={String(year)}>
                                    {year}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                <div className="flex items-end">
                    <Button onClick={handleReset} variant="outline" className="w-full mt-2 md:mt-0">
                        Reset All
                    </Button>
                </div>
            </div>
          </div>
          
          {isPending && page === 1 ? (
            <div className="flex justify-center items-center py-10">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <>
              <div className="space-y-4">
                {results.map((article) => (
                  <ArticleCard key={article.id} article={article} />
                ))}
              </div>

              {results.length === 0 && (
                <div className="text-center py-10 border-2 border-dashed rounded-lg mt-8 bg-card/50">
                  <h3 className="text-xl font-semibold">No Articles Found</h3>
                  <p className="text-muted-foreground mt-2">Try a different search or adjust your filters.</p>
                </div>
              )}

              {hasMore && (
                <div className="mt-6 text-center">
                  <Button onClick={handleLoadMore} disabled={isPending} variant="outline" size="lg" suppressHydrationWarning>
                    {isPending ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading...</> : 'Load More Articles'}
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
