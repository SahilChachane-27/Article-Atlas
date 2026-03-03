'use client';

import { Clipboard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

interface CopyCitationButtonProps {
  citation: string;
}

export function CopyCitationButton({ citation }: CopyCitationButtonProps) {
  const { toast } = useToast();

  const handleCopy = () => {
    navigator.clipboard.writeText(citation).then(() => {
      toast({
        title: 'Copied to clipboard!',
        description: 'The citation has been copied.',
      });
    });
  };

  return (
    <Button variant="outline" size="sm" onClick={handleCopy}>
      <Clipboard className="mr-2 h-4 w-4" />
      Copy citation
    </Button>
  );
}
