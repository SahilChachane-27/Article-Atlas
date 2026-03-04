'use client';

import { useState } from 'react';
import { useFormStatus } from 'react-dom';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { bulkAddArticles } from '@/lib/actions';
import { Loader2, Upload, FileUp } from 'lucide-react';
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
  const { toast } = useToast();
  const [fileName, setFileName] = useState('');

  const handleFormAction = async (formData: FormData) => {
    const file = formData.get('file') as File;
    if (!file || file.size === 0) {
      toast({
        title: 'No File Selected',
        description: 'Please select an Excel file to upload.',
        variant: 'destructive',
      });
      return;
    }

    const result = await bulkAddArticles(formData);

    if (result.success) {
      toast({
        title: 'Upload Processed',
        description: result.message,
      });
      const form = document.getElementById('bulk-upload-form') as HTMLFormElement;
      form?.reset();
      setFileName('');
    } else {
      toast({
        title: 'Upload Failed',
        description: result.message,
        variant: 'destructive',
      });
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    setFileName(file ? file.name : '');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Bulk Article Upload</h1>
        <p className="text-muted-foreground">Upload multiple articles from an Excel file (.xlsx, .xls, .csv).</p>
      </div>

      <Alert>
        <AlertTitle>Instructions</AlertTitle>
        <AlertDescription>
          <p>Upload an Excel or CSV file. The first sheet and first row will be treated as the header. Ensure the column names match the required fields:</p>
          <code className="block bg-muted text-muted-foreground rounded-sm px-2 py-1 my-2 text-xs">
            paper_title, journal_name, volume_no, issue_no, year_of_publication, doi, how_to_cite
          </code>
          <p>The order of columns does not matter, but the names must be exact. Optional fields can have empty cells.</p>
        </AlertDescription>
      </Alert>

      <form action={handleFormAction} id="bulk-upload-form">
        <Card>
          <CardHeader>
            <CardTitle>Excel or CSV File</CardTitle>
            <CardDescription>Select a file from your computer to upload.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-4 rounded-md border p-4">
              <FileUp className="h-8 w-8 text-muted-foreground" />
              <div className="flex-1 space-y-1">
                <label htmlFor="file-upload" className="cursor-pointer text-sm font-medium text-primary hover:underline">
                  Click to upload a file
                </label>
                <Input id="file-upload" name="file" type="file" className="sr-only" onChange={handleFileChange} accept=".xlsx, .xls, .csv" />
                <p className="text-sm text-muted-foreground">
                  {fileName || 'No file selected. Supported formats: .xlsx, .xls, .csv'}
                </p>
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex justify-end">
            <SubmitButton />
          </CardFooter>
        </Card>
      </form>
    </div>
  );
}
