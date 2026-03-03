import ArticleForm from '@/components/article-form';

export default function AddArticlePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Add New Article</h1>
        <p className="text-muted-foreground">Fill in the details for the new article.</p>
      </div>
      <ArticleForm />
    </div>
  );
}
