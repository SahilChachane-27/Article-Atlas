'use client';

import { useState } from 'react';
import { useFormStatus } from 'react-dom';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { bulkAddArticles } from '@/lib/actions';
import { Loader2, Upload } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}
      Process Upload
    </Button>
  );
}

export default function BulkUploadPage() {
  const [csvData, setCsvData] = useState('');
  const { toast } = useToast();

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const data = formData.get('csvData') as string;

    const { pending } = useFormStatus();
    if (pending) return;

    const result = await bulkAddArticles(data);

    if (result.success) {
      toast({
        title: 'Upload Processed',
        description: result.message,
      });
      setCsvData('');
    } else {
      toast({
        title: 'Upload Failed',
        description: result.message,
        variant: 'destructive',
      });
    }
  };

  const csvTemplate = `paper_title,journal_name,volume_no,issue_no,year_of_publication,doi,how_to_cite
"Example Title 1","Example Journal A","10","1","2023","10.123/ex1","Citation for ex1"
"Example Title 2","Example Journal B","","Special","2024","10.123/ex2","Citation for ex2"`;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Bulk Article Upload</h1>
        <p className="text-muted-foreground">Upload multiple articles using CSV format.</p>
      </div>

      <Alert>
        <AlertTitle>Instructions</AlertTitle>
        <AlertDescription>
          <p>Paste your data in CSV (Comma-Separated Values) format below. The first line must be a header row with the exact column names in order:</p>
          <code className="block bg-muted text-muted-foreground rounded-sm px-2 py-1 my-2 text-xs">
            paper_title,journal_name,volume_no,issue_no,year_of_publication,doi,how_to_cite
          </code>
          <p>Leave fields empty for optional values (e.g., `volume_no`). Do not include quotes unless they are part of the data.</p>
        </AlertDescription>
      </Alert>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>CSV Data</CardTitle>
            <CardDescription>Paste your article data below.</CardDescription>
          </CardHeader>
          <CardContent>
            <Textarea
              name="csvData"
              value={csvData}
              onChange={(e) => setCsvData(e.target.value)}
              placeholder={csvTemplate}
              rows={15}
              className="font-mono text-xs"
            />
          </CardContent>
          <CardFooter className="flex justify-end">
            <SubmitButton />
          </CardFooter>
        </Card>
      </form>
    </div>
  );
}
