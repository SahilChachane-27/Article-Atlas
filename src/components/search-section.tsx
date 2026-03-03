'use client';

import React, { useState, useTransition } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Loader2 } from 'lucide-react';
import { getArticles, getDistinctJournals, getDistinctYears } from '@/lib/data';
import type { Article } from '@/lib/types';
import { ArticleCard } from './article-card';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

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

  React.useEffect(() => {
    getDistinctJournals().then(setJournals);
    getDistinctYears().then(setYears);
  }, []);

  const handleSearch = (currentPage = 1) => {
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
    setYear('');
    setJournal('');
    startTransition(async () => {
        const newArticles = await getArticles({ query, limit: 5, page: 1 });
        setResults(newArticles);
        setHasMore(newArticles.length === 5);
        setPage(1);
    });
  }

  return (
    <div className="w-full">
      <form onSubmit={onFormSubmit}>
        <div className="flex w-full items-center space-x-2">
          <Input
            type="text"
            placeholder="Search by title, journal, DOI..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="text-base h-12 shadow-md"
          />
          <Button type="submit" size="lg" disabled={isPending} className="h-12 shadow-md">
            {isPending && page === 1 ? (
              <Loader2 className="animate-spin" />
            ) : (
              <Search />
            )}
            <span className="sr-only sm:not-sr-only sm:ml-2">Search</span>
          </Button>
        </div>
      </form>

      <Collapsible className="mt-4">
        <CollapsibleTrigger asChild>
          <Button variant="link" className="p-0 h-auto">Advanced filters</Button>
        </CollapsibleTrigger>
        <CollapsibleContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-2 p-4 border rounded-lg bg-card">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Journal</label>
                <Select value={journal} onValueChange={setJournal}>
                    <SelectTrigger><SelectValue placeholder="Filter by journal..." /></SelectTrigger>
                    <SelectContent>
                        {journals.map(j => <SelectItem key={j} value={j}>{j}</SelectItem>)}
                    </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Year</label>
                <Select value={year} onValueChange={setYear}>
                    <SelectTrigger><SelectValue placeholder="Filter by year..." /></SelectTrigger>
                    <SelectContent>
                        {years.map(y => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}
                    </SelectContent>
                </Select>
              </div>
              <div className="flex items-end gap-2">
                 <Button onClick={() => handleSearch(1)} className="w-full">Apply Filters</Button>
                 <Button onClick={onResetFilters} variant="outline" className="w-full">Reset</Button>
              </div>
            </div>
        </CollapsibleContent>
      </Collapsible>
      
      <div className="mt-8">
        <div className="space-y-4">
          {results.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
        {isPending && page === 1 && results.length === 0 && (
          <div className="flex justify-center items-center mt-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        )}
        {!isPending && results.length === 0 && (
          <div className="text-center py-10 border-2 border-dashed rounded-lg mt-8">
            <p className="text-muted-foreground">No articles found. Try a different search.</p>
          </div>
        )}
        {hasMore && (
          <div className="mt-6 text-center">
            <Button onClick={handleLoadMore} disabled={isPending} variant="outline">
              {isPending ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading...</> : 'Load More'}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
