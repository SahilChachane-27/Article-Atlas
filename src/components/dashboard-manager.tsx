'use client';

import React, { useState, useEffect, useTransition } from 'react';
import { getArticles } from '@/lib/data';
import ArticleTable from '@/components/article-table';
import { Button } from '@/components/ui/button';
import { Plus, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import type { Article } from '@/lib/types';

interface DashboardManagerProps {
  journals: string[];
  years: number[];
}

const ARTICLES_PER_PAGE = 10;

export default function DashboardManager({ journals, years }: DashboardManagerProps) {
  const [isPending, startTransition] = useTransition();
  const [articles, setArticles] = useState<Article[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [selectedJournal, setSelectedJournal] = useState('all');
  const [selectedYear, setSelectedYear] = useState('all');

  const fetchArticles = (fetchPage: number, journal: string, year: string, append: boolean) => {
    startTransition(async () => {
      const newArticles = await getArticles({
        limit: ARTICLES_PER_PAGE,
        page: fetchPage,
        journal: journal === 'all' ? undefined : journal,
        year: year === 'all' ? undefined : Number(year),
      });
      setArticles((prev) => (append ? [...prev, ...newArticles] : newArticles));
      setHasMore(newArticles.length === ARTICLES_PER_PAGE);
      setPage(fetchPage);
    });
  };

  useEffect(() => {
    fetchArticles(1, selectedJournal, selectedYear, false);
  }, [selectedJournal, selectedYear]);

  const handleLoadMore = () => {
    fetchArticles(page + 1, selectedJournal, selectedYear, true);
  };

  const refreshList = () => {
    fetchArticles(1, selectedJournal, selectedYear, false);
  };

  const handleReset = () => {
    setSelectedJournal('all');
    setSelectedYear('all');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Article Dashboard</h1>
          <p className="text-muted-foreground">Manage your research articles here.</p>
        </div>
        <Button asChild>
          <Link href="/admin/add">
            <Plus className="mr-2 h-4 w-4" />
            Add Article
          </Link>
        </Button>
      </div>

       <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t">
            <div>
                <Label htmlFor="journal-filter" className="text-sm font-medium">Filter by Journal</Label>
                <Select value={selectedJournal} onValueChange={setSelectedJournal}>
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
                <Select value={selectedYear} onValueChange={setSelectedYear}>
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
                    Reset Filters
                </Button>
            </div>
        </div>

      {isPending && articles.length === 0 ? (
        <div className="flex justify-center items-center py-10">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <ArticleTable articles={articles} onArticleDeleted={refreshList} />
      )}

      {hasMore && (
        <div className="mt-6 text-center">
          <Button onClick={handleLoadMore} disabled={isPending} variant="outline" size="lg">
            {isPending ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading...</> : 'Load More Articles'}
          </Button>
        </div>
      )}
    </div>
  );
}
