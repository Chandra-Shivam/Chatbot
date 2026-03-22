import { useState, useCallback } from 'react';
import { Check, Clipboard } from 'lucide-react';
import { clsx } from 'clsx';
import { copyToClipboard } from '../../utils/clipboard';

interface CopyButtonProps {
  text: string;
  className?: string;
}

export default function CopyButton({ text, className }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [text]);

  return (
    <button
      onClick={handleCopy}
      className={clsx(
        'inline-flex items-center gap-1 text-xs transition-colors',
        copied ? 'text-green-400' : 'text-slate-400 hover:text-slate-50',
        className,
      )}
      title="Copy to clipboard"
    >
      {copied ? (
        <>
          <Check size={14} />
          <span>Copied!</span>
        </>
      ) : (
        <Clipboard size={14} />
      )}
    </button>
  );
}
