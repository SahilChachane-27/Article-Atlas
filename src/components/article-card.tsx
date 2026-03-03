import type { Article } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { CopyCitationButton } from './copy-citation-button';

interface ArticleCardProps {
  article: Article;
}

export function ArticleCard({ article }: ArticleCardProps) {
  const citationDetails = [
    article.volume_no ? `Vol. ${article.volume_no}` : '',
    article.issue_no ? `Issue ${article.issue_no}` : '',
    article.year_of_publication,
  ].filter(Boolean).join(', ');

  return (
    <Card className="w-full overflow-hidden transition-shadow hover:shadow-lg">
      <CardHeader>
        <CardTitle className="text-xl font-semibold text-primary">{article.paper_title}</CardTitle>
        <CardDescription className="text-base">{article.journal_name}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="text-sm text-muted-foreground space-y-1">
          <p>{citationDetails}</p>
          {article.doi && <p>DOI: {article.doi}</p>}
        </div>
      </CardContent>
      <CardFooter>
        {article.how_to_cite && (
          <CopyCitationButton citation={article.how_to_cite} />
        )}
      </CardFooter>
    </Card>
  );
}
