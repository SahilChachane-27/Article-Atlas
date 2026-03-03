import ArticleForm from '@/components/article-form';
import { getArticleById } from '@/lib/data';
import { notFound } from 'next/navigation';

export default async function EditArticlePage({ params }: { params: { id: string } }) {
  const article = await getArticleById(params.id);

  if (!article) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Edit Article</h1>
        <p className="text-muted-foreground">Update the details for this article.</p>
      </div>
      <ArticleForm article={article} />
    </div>
  );
}
