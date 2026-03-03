import { getArticles } from '@/lib/data';
import ArticleTable from '@/components/article-table';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const articles = await getArticles();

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
      <ArticleTable articles={articles} />
    </div>
  );
}
