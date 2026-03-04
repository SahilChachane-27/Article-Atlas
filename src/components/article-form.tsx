'use client';

import { useEffect, useState, useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { useRouter } from 'next/navigation';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { saveArticle, generateCitationAction } from '@/lib/actions';
import type { Article } from '@/lib/types';
import { Loader2, Wand2 } from 'lucide-react';

const ArticleFormSchema = z.object({
  id: z.string().optional(),
  paper_title: z.string().min(1, 'Paper title is required'),
  journal_name: z.string().min(1, 'Journal name is required'),
  volume_no: z.string().optional(),
  issue_no: z.string().optional(),
  year_of_publication: z.coerce.number().min(1800, 'Invalid year').max(new Date().getFullYear() + 5, 'Invalid year'),
  doi: z.string().optional(),
  how_to_cite: z.string().optional(),
});

type ArticleFormValues = z.infer<typeof ArticleFormSchema>;

const initialState = {
  message: '',
  success: false,
};

function SubmitButton({ isEditing }: { isEditing: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} suppressHydrationWarning>
      {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
      {isEditing ? 'Save Changes' : 'Create Article'}
    </Button>
  );
}

export default function ArticleForm({ article }: { article?: Article }) {
  const [formState, formAction] = useActionState(saveArticle, initialState);
  const [isGenerating, setIsGenerating] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const form = useForm<ArticleFormValues>({
    resolver: zodResolver(ArticleFormSchema),
    defaultValues: article || {
      paper_title: '',
      journal_name: '',
      year_of_publication: new Date().getFullYear(),
      volume_no: '',
      issue_no: '',
      doi: '',
      how_to_cite: '',
    },
  });

  const { watch } = form;

  useEffect(() => {
    if (formState.message) {
      if (formState.success) {
        toast({ title: 'Success!', description: formState.message });
        router.push('/admin/dashboard');
      } else {
        toast({
          title: 'Error',
          description: formState.message,
          variant: 'destructive',
        });
      }
    }
  }, [formState, router, toast]);

  const handleGenerateCitation = async () => {
    const data = {
      paper_title: watch('paper_title'),
      journal_name: watch('journal_name'),
      volume_no: watch('volume_no') || undefined,
      issue_no: watch('issue_no') || undefined,
      year_of_publication: watch('year_of_publication'),
      doi: watch('doi') || undefined,
    };

    if (!data.paper_title || !data.journal_name || !data.year_of_publication) {
      toast({
        title: 'Missing Information',
        description: 'Title, Journal, and Year are required to generate a citation.',
        variant: 'destructive',
      });
      return;
    }

    setIsGenerating(true);
    const result = await generateCitationAction(data);
    setIsGenerating(false);

    if (result.howToCite) {
      form.setValue('how_to_cite', result.howToCite);
      toast({ title: 'Success', description: 'Citation generated.' });
    } else {
      toast({ title: 'Error', description: result.error, variant: 'destructive' });
    }
  };

  return (
    <FormProvider {...form}>
      <form action={formAction}>
        <Card>
          <CardHeader>
            <CardTitle>Article Details</CardTitle>
            <CardDescription>
              {article ? 'Edit the information for this article.' : 'Provide the information for the new article.'}
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6">
            <input type="hidden" {...form.register('id')} />

            <div className="grid md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="paper_title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Paper Title</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., The Future of AI" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="journal_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Journal Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Journal of Modern Technology" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid md:grid-cols-3 gap-6">
               <FormField
                control={form.control}
                name="volume_no"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Volume No.</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., 14" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="issue_no"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Issue No.</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., 3s" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="year_of_publication"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Year of Publication</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g., 2025" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

             <FormField
                control={form.control}
                name="doi"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>DOI</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., 10.xxxx/journal.xxxx" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

            <FormField
              control={form.control}
              name="how_to_cite"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center justify-between">
                    <FormLabel>How to Cite</FormLabel>
                    <Button type="button" variant="ghost" size="sm" onClick={handleGenerateCitation} disabled={isGenerating}>
                      {isGenerating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wand2 className="mr-2 h-4 w-4" />}
                      Generate with AI
                    </Button>
                  </div>
                  <FormControl>
                    <Textarea placeholder="A professionally formatted citation..." {...field} rows={4} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
          <CardFooter className="flex justify-end">
            <SubmitButton isEditing={!!article} />
          </CardFooter>
        </Card>
      </form>
    </FormProvider>
  );
}
