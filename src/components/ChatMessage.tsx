import { Check, Copy } from 'lucide-react';
import { Fragment, useState } from 'react';
import { MaplewickLogo } from './MaplewickLogo';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

interface ChatMessageProps {
  message: Message;
}

function renderInlineFormatted(text: string): React.ReactNode[] {
  // Safely tokenize bold (**...**) and Maplewick emails without raw HTML injection
  const tokenPattern = /(\*\*[^*]+\*\*|(?:support|sales)@maplewick\.example)/g;
  const parts = text.split(tokenPattern);

  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-[#1F2A44]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part === 'support@maplewick.example' || part === 'sales@maplewick.example') {
      return (
        <a
          key={idx}
          href={`mailto:${part}`}
          className="font-medium text-[#A23B2A] underline decoration-[#A23B2A]/40 underline-offset-2 hover:decoration-[#A23B2A] transition-colors"
        >
          {part}
        </a>
      );
    }
    return <Fragment key={idx}>{part}</Fragment>;
  });
}

function renderStructuredContent(content: string): React.ReactNode {
  const lines = content.split('\n');
  const blocks: Array<{ type: 'paragraph' | 'list'; items: string[] }> = [];

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      continue;
    }

    const bulletMatch = line.match(/^[-*•]\s+(.*)$/);
    if (bulletMatch) {
      const last = blocks[blocks.length - 1];
      if (last && last.type === 'list') {
        last.items.push(bulletMatch[1]);
      } else {
        blocks.push({ type: 'list', items: [bulletMatch[1]] });
      }
    } else {
      const last = blocks[blocks.length - 1];
      if (last && last.type === 'paragraph') {
        last.items.push(line);
      } else {
        blocks.push({ type: 'paragraph', items: [line] });
      }
    }
  }

  return (
    <div className="space-y-2.5 text-[15px] leading-[1.6] text-[#1F2A44]">
      {blocks.map((block, blockIdx) => {
        if (block.type === 'list') {
          return (
            <ul key={blockIdx} className="space-y-1.5 pl-4">
              {block.items.map((item, itemIdx) => (
                <li
                  key={itemIdx}
                  className="relative pl-2.5 before:content-[''] before:absolute before:left-0 before:top-[0.62em] before:w-1.5 before:h-1.5 before:rounded-full before:bg-[#A23B2A]"
                >
                  {renderInlineFormatted(item)}
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={blockIdx}>
            {block.items.map((line, lineIdx) => (
              <Fragment key={lineIdx}>
                {lineIdx > 0 ? ' ' : ''}
                {renderInlineFormatted(line)}
              </Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}

export function ChatMessage({ message }: ChatMessageProps) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === 'user';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  if (isUser) {
    return (
      <div className="flex justify-end">
        <div className="max-w-[82%] sm:max-w-[72%]">
          <div className="rounded-2xl rounded-br-sm bg-[#1F2A44] px-4 py-3 text-[15px] leading-[1.55] text-white">
            <p className="whitespace-pre-wrap break-words">{message.content}</p>
          </div>
          <div className="mt-1 flex justify-end text-[11px] text-slate-400 tabular-nums">
            <span>You</span>
            <span className="mx-1.5" aria-hidden="true">
              ·
            </span>
            <span>{message.timestamp}</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white">
        <MaplewickLogo className="h-5 w-5" />
      </div>
      <div className="min-w-0 flex-1 max-w-[88%] sm:max-w-[80%]">
        <div className="rounded-2xl rounded-tl-sm border border-slate-200 bg-white px-4 py-3.5">
          {renderStructuredContent(message.content)}
        </div>
        <div className="mt-1.5 flex items-center gap-2 text-[11px] text-slate-400 tabular-nums">
          <span className="font-medium text-slate-500">Maplewick Desk Support</span>
          <span aria-hidden="true">·</span>
          <span>{message.timestamp}</span>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium text-slate-500 hover:bg-slate-100 hover:text-[#1F2A44] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A23B2A] transition-colors"
            aria-label="Copy response"
          >
            {copied ? (
              <>
                <Check className="h-3 w-3 text-[#A23B2A]" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
