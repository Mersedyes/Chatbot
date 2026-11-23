import { ArrowUpRight, Calendar, RotateCcw, Send, ShieldAlert } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { BookDemoModal } from './components/BookDemoModal';
import { ChatMessage, type Message } from './components/ChatMessage';
import { MaplewickLogo } from './components/MaplewickLogo';
import { SupportSidebar } from './components/SupportSidebar';

interface QuickQuestion {
  id: string;
  label: string;
  prompt: string;
}

const QUICK_QUESTIONS: QuickQuestion[] = [
  {
    id: 'plans',
    label: 'Plans & pricing',
    prompt: 'What are the plans and pricing for Maplewick Desk?',
  },
  {
    id: 'hours',
    label: 'Support hours & contact',
    prompt: 'What are your support hours and how can I contact support?',
  },
  {
    id: 'refunds',
    label: 'Refunds & cancellations',
    prompt: 'What is your policy on refunds and cancellations?',
  },
];

function formatTimeNow(): string {
  return new Date().toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  });
}

function createWelcomeMessage(): Message {
  return {
    id: 'welcome',
    role: 'assistant',
    content:
      "Hello! Welcome to **Maplewick Software** customer support. I'm your virtual receptionist for **Maplewick Desk**.\n\nAsk me about our plans and pricing, support hours, cancellations and refunds, or integrations—or pick one of the quick topics below to get started.",
    timestamp: formatTimeNow(),
  };
}

export default function App() {
  const [messages, setMessages] = useState<Message[]>(() => [createWelcomeMessage()]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isDemoModalOpen, setIsDemoModalOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);

  const threadEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  const hasUserMessages = messages.some((m) => m.role === 'user');

  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isLoading]);

  const sendMessage = async (text: string, isRetry = false) => {
    const trimmed = text.trim();
    if (!trimmed || isLoading) {
      return;
    }

    setErrorMessage(null);
    setLastFailedPrompt(null);

    let nextHistory = messages;
    if (!isRetry) {
      const userMsg: Message = {
        id: `user-${Date.now()}`,
        role: 'user',
        content: trimmed,
        timestamp: formatTimeNow(),
      };
      nextHistory = [...messages, userMsg];
      setMessages(nextHistory);
      setInputValue('');
      if (inputRef.current) {
        inputRef.current.style.height = 'auto';
      }
    }

    setIsLoading(true);
    try {
      const payloadMessages = nextHistory
        .filter((m) => m.id !== 'welcome')
        .map((m) => ({ role: m.role, content: m.content }));

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: payloadMessages }),
      });

      const rawText = await response.text();
      let data: { reply?: string; error?: string } = {};
      try {
        data = JSON.parse(rawText) as { reply?: string; error?: string };
      } catch {
        data = {};
      }
      if (!response.ok || !data.reply) {
        throw new Error(data.error || 'Unable to reach support right now.');
      }

      const assistantMsg: Message = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: data.reply,
        timestamp: formatTimeNow(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Something went wrong while contacting support. Please try again.';
      setErrorMessage(message);
      setLastFailedPrompt(trimmed);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(inputValue);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void sendMessage(inputValue);
    }
  };

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputValue(e.target.value);
    const el = e.target;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 132)}px`;
  };

  const handleResetChat = () => {
    if (isLoading) {
      return;
    }
    setMessages([createWelcomeMessage()]);
    setErrorMessage(null);
    setLastFailedPrompt(null);
    setInputValue('');
    inputRef.current?.focus();
  };

  return (
    <div className="flex h-dvh flex-col bg-[#F6F7F9] text-[#1F2A44]">
      {/* Top Bar: Maple Red (#A23B2A) brand surface */}
      <header className="shrink-0 border-b border-[#8B3122] bg-[#A23B2A] text-white">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 sm:gap-8 px-4 sm:px-6">
          <div className="flex items-center gap-2.5 shrink-0">
            <MaplewickLogo className="h-7 w-7 shrink-0" inverted />
            <span className="font-display text-base sm:text-lg font-bold tracking-tight whitespace-nowrap shrink-0">
              Maplewick Software
            </span>
          </div>

          <div className="hidden md:flex items-center gap-6 text-sm text-white/90">
            <span className="whitespace-nowrap shrink-0">Maplewick Desk Support</span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsDemoModalOpen(true)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#1F2A44] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#161F33] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Book a demo</span>
            </button>
            <button
              type="button"
              onClick={handleResetChat}
              disabled={isLoading || !hasUserMessages}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/30 bg-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/20 disabled:opacity-45 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">New chat</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Support Workspace */}
      <main className="mx-auto flex min-h-0 w-full max-w-6xl flex-1 overflow-hidden bg-[#F6F7F9] sm:px-6 sm:py-6">
        <div className="flex min-h-0 w-full flex-1 overflow-hidden bg-white sm:rounded-xl sm:border sm:border-slate-200">
          <SupportSidebar />

          {/* Primary Chat Panel */}
          <section
            className="flex min-h-0 flex-1 flex-col bg-[#F8F9FB]"
            aria-label="Customer support chat"
          >
            {/* Conversation Thread */}
            <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-7 sm:py-6">
              <div className="mx-auto max-w-2xl space-y-5">
                {messages.map((message, index) => (
                  <div key={message.id} className="space-y-4">
                    <ChatMessage message={message} />
                    {index === 0 && (
                      <div className="pl-11">
                        <p className="mb-2 text-xs font-medium text-[#4A556E]">
                          Quick questions
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {QUICK_QUESTIONS.map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => void sendMessage(item.prompt)}
                              disabled={isLoading}
                              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#1F2A44] bg-[#1F2A44] px-3.5 py-2 text-sm font-medium text-white hover:border-[#161F33] hover:bg-[#161F33] disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A23B2A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              <span>{item.label}</span>
                              <ArrowUpRight className="h-3.5 w-3.5 opacity-80" aria-hidden="true" />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}

                {/* Typing indicator while bot prepares an answer */}
                {isLoading && (
                  <div
                    className="flex items-start gap-3"
                    role="status"
                    aria-live="polite"
                    aria-label="Maplewick Desk Support is typing"
                  >
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white">
                      <MaplewickLogo className="h-5 w-5" />
                    </div>
                    <div className="rounded-2xl rounded-tl-sm border border-slate-200 bg-white px-4 py-3 text-sm text-[#4A556E]">
                      <div className="flex items-center gap-2.5">
                        <span className="inline-flex items-center gap-1" aria-hidden="true">
                          <span className="animate-typing-dot h-2 w-2 rounded-full bg-[#A23B2A] [animation-delay:0ms]" />
                          <span className="animate-typing-dot h-2 w-2 rounded-full bg-[#A23B2A] [animation-delay:160ms]" />
                          <span className="animate-typing-dot h-2 w-2 rounded-full bg-[#A23B2A] [animation-delay:320ms]" />
                        </span>
                        <span className="text-xs font-medium text-[#4A556E]">Typing…</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Error state with retry */}
                {errorMessage && (
                  <div
                    role="alert"
                    className="ml-11 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#A23B2A]/30 bg-[#FDF3F1] px-4 py-3 text-sm text-[#1F2A44]"
                  >
                    <div className="flex items-center gap-2">
                      <ShieldAlert className="h-4 w-4 shrink-0 text-[#A23B2A]" aria-hidden="true" />
                      <span>{errorMessage}</span>
                    </div>
                    {lastFailedPrompt && (
                      <button
                        type="button"
                        onClick={() => void sendMessage(lastFailedPrompt, true)}
                        className="rounded-md bg-[#A23B2A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#8B3122] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Retry
                      </button>
                    )}
                  </div>
                )}

                <div ref={threadEndRef} />
              </div>
            </div>

            {/* Composer Input Bar */}
            <div className="shrink-0 border-t border-slate-200 bg-white px-4 py-3.5 sm:px-7">
              <form onSubmit={handleFormSubmit} className="mx-auto max-w-2xl">
                <div className="flex items-end gap-2.5 rounded-xl border border-slate-300 bg-white p-1.5 focus-within:border-[#1F2A44] focus-within:ring-2 focus-within:ring-[#1F2A44]/10 transition-shadow">
                  <textarea
                    ref={inputRef}
                    rows={1}
                    value={inputValue}
                    onChange={handleTextareaChange}
                    onKeyDown={handleKeyDown}
                    placeholder="Ask a question about Maplewick Desk..."
                    aria-label="Ask a question about Maplewick Desk"
                    disabled={isLoading}
                    maxLength={2000}
                    className="max-h-32 min-h-[40px] flex-1 resize-none bg-transparent px-2.5 py-2 text-[15px] leading-snug text-[#1F2A44] placeholder:text-slate-400 focus:outline-none disabled:opacity-60"
                  />
                  <button
                    type="submit"
                    disabled={isLoading || !inputValue.trim()}
                    className="inline-flex h-10 min-w-[44px] items-center justify-center gap-1.5 rounded-lg bg-[#A23B2A] px-4 text-sm font-semibold text-white hover:bg-[#8B3122] disabled:bg-slate-200 disabled:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A23B2A] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
                    aria-label="Send message"
                  >
                    <span className="hidden sm:inline">Send</span>
                    <Send className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
                <p className="mt-2 text-center text-[11px] text-slate-500">
                  For your security, never enter passwords, API keys, license keys, or card numbers.
                </p>
              </form>
            </div>
          </section>
        </div>
      </main>

      <BookDemoModal
        isOpen={isDemoModalOpen}
        onClose={() => setIsDemoModalOpen(false)}
      />
    </div>
  );
}
