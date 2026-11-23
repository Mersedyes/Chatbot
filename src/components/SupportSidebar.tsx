import { Clock, Globe, Mail, Phone } from 'lucide-react';

export function SupportSidebar() {
  return (
    <aside className="hidden lg:flex lg:w-[300px] lg:shrink-0 lg:flex-col lg:justify-between border-r border-slate-200 bg-white p-6">
      <div className="space-y-6">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-[#1F2A44]">
            Maplewick Desk Support
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#4A556E]">
            Cloud-based IT helpdesk and asset-tracking for small and mid-sized businesses with 10 to
            500 employees.
          </p>
        </div>

        <div className="border-t border-slate-200 pt-5">
          <h3 className="text-xs font-semibold tracking-wide text-[#1F2A44]">
            What I can help with
          </h3>
          <ul className="mt-3 space-y-2 text-sm text-[#4A556E]">
            <li>Plans, pricing &amp; 14-day free trial</li>
            <li>Support hours &amp; response times</li>
            <li>Billing, plan changes &amp; refunds</li>
            <li>Integrations &amp; data security</li>
            <li>Booking a 30-minute live demo</li>
          </ul>
        </div>

        <div className="border-t border-slate-200 pt-5 space-y-3">
          <h3 className="text-xs font-semibold tracking-wide text-[#1F2A44]">
            Direct contact
          </h3>
          <div className="space-y-2.5 text-sm text-[#4A556E]">
            <div className="flex items-start gap-2.5">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#A23B2A]" aria-hidden="true" />
              <div className="min-w-0">
                <div className="text-xs text-slate-500">Support email</div>
                <a
                  href="mailto:support@maplewick.example"
                  className="font-medium text-[#1F2A44] hover:text-[#A23B2A] transition-colors break-all"
                >
                  support@maplewick.example
                </a>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#A23B2A]" aria-hidden="true" />
              <div>
                <div className="text-xs text-slate-500">Support phone</div>
                <div className="font-mono text-xs font-medium text-[#1F2A44] tabular-nums">
                  (812) 555-0147
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#A23B2A]" aria-hidden="true" />
              <div>
                <div className="text-xs text-slate-500">Hours (Central Time)</div>
                <div className="text-xs leading-relaxed text-[#1F2A44] tabular-nums">
                  Mon–Fri: 7:00 a.m.–7:00 p.m.
                  <br />
                  Sat: 9:00 a.m.–1:00 p.m. (chat &amp; email)
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Globe className="mt-0.5 h-4 w-4 shrink-0 text-[#A23B2A]" aria-hidden="true" />
              <div>
                <div className="text-xs text-slate-500">Service status</div>
                <div className="font-mono text-xs font-medium text-[#1F2A44]">
                  status.maplewick.example
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-200 pt-4 text-xs leading-relaxed text-slate-500">
        Maplewick Software, LLC
        <br />
        400 Maplewick Way, Suite 210
        <br />
        Evansville, IN 47708
      </div>
    </aside>
  );
}
