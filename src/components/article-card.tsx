import type { Article } from '@/lib/types';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { CopyCitationButton } from './copy-citation-button';
import { Badge } from '@/components/ui/badge';
import { CalendarDays, Hash, Library } from 'lucide-react';

interface ArticleCardProps {
  article: Article;
}

export function ArticleCard({ article }: ArticleCardProps) {
  return (
    <Card className="w-full overflow-hidden transition-all duration-300 border-l-4 border-transparent hover:shadow-xl hover:border-primary bg-card/80 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="text-xl font-semibold text-primary">{article.paper_title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-2 text-base text-muted-foreground">
            <Library className="h-5 w-5 shrink-0 text-primary/70" />
            <span className="font-medium">{article.journal_name}</span>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
            <div className="flex items-center gap-1.5">
                <CalendarDays className="h-4 w-4" />
                <Badge variant="outline">{article.year_of_publication}</Badge>
            </div>
             {article.volume_no && <Badge variant="secondary">Volume {article.volume_no}</Badge>}
             {article.issue_no && <Badge variant="secondary">Issue {article.issue_no}</Badge>}
        </div>

         {article.doi && (
            <div className="text-sm text-muted-foreground flex items-center gap-1.5">
                <Hash className="h-4 w-4" />
                <span className="font-mono text-xs tracking-wider">DOI: {article.doi}</span>
            </div>
        )}
      </CardContent>
      <CardFooter>
        {article.how_to_cite && (
          <CopyCitationButton citation={article.how_to_cite} />
        )}
      </CardFooter>
    </Card>
  );
}
