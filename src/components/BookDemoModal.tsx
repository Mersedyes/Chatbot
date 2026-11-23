import { Calendar, Clock, Mail, X } from 'lucide-react';
import { useEffect } from 'react';

interface BookDemoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function BookDemoModal({ isOpen, onClose }: BookDemoModalProps) {
  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F2A44]/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-demo-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-xl border border-slate-200 bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <Calendar className="h-5 w-5 text-[#A23B2A]" aria-hidden="true" />
            <h2 id="book-demo-title" className="text-lg font-bold tracking-tight text-[#1F2A44]">
              Book a Demo
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close demo booking instructions"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#1F2A44] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A23B2A] transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-4 px-6 py-5 text-sm leading-relaxed text-[#1F2A44]">
          <div className="flex items-start gap-2.5 rounded-lg border border-slate-200 bg-[#F8F9FB] p-3.5">
            <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#A23B2A]" aria-hidden="true" />
            <p className="text-[#4A556E]">
              Free <strong className="font-semibold text-[#1F2A44]">30-minute live demos</strong>{' '}
              are held on weekdays between{' '}
              <strong className="font-semibold text-[#1F2A44]">9:00 a.m. and 4:00 p.m. Central</strong>.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-wide text-[#4A556E]">
              How to book your demo
            </h3>
            <ol className="mt-2.5 space-y-2.5">
              <li className="flex items-start gap-3">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#1F2A44] text-xs font-semibold text-white tabular-nums">
                  1
                </span>
                <span>
                  Email{' '}
                  <a
                    href="mailto:sales@maplewick.example?subject=Maplewick%20Desk%20Demo%20Request"
                    className="font-medium text-[#A23B2A] underline decoration-[#A23B2A]/40 underline-offset-2 hover:decoration-[#A23B2A]"
                  >
                    sales@maplewick.example
                  </a>
                  .
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#1F2A44] text-xs font-semibold text-white tabular-nums">
                  2
                </span>
                <span>
                  Include your <strong className="font-semibold">company name</strong>,{' '}
                  <strong className="font-semibold">number of technicians</strong>, and{' '}
                  <strong className="font-semibold">two preferred times</strong>.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#1F2A44] text-xs font-semibold text-white tabular-nums">
                  3
                </span>
                <span>
                  Our sales team confirms within <strong className="font-semibold">1 business day</strong>.
                </span>
              </li>
            </ol>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-[#1F2A44] hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F2A44] transition-colors cursor-pointer"
          >
            Close
          </button>
          <a
            href="mailto:sales@maplewick.example?subject=Maplewick%20Desk%20Demo%20Request"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#A23B2A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#8B3122] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A23B2A] transition-colors whitespace-nowrap shrink-0"
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
            <span>Email Sales</span>
          </a>
        </div>
      </div>
    </div>
  );
}
