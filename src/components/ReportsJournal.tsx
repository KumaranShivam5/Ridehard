import React, { useState } from 'react';
import { Eye } from 'lucide-react';
import { JournalEntry } from '../types.ts';
import { SELA_PASS_IMAGE } from '../constants.ts';

interface ReportsJournalProps {
  reports: JournalEntry[];
}

export default function ReportsJournal({ reports }: ReportsJournalProps) {
  const [selectedJournalId, setSelectedJournalId] = useState<string | null>(null);

  return (
    <section
      className="w-full bg-[#F4F1EA] text-[#141516] py-20 px-4 sm:px-6 lg:px-8 border-b border-stone-300 font-sans"
      id="active-journal"
    >
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="mb-12 border-b border-stone-300 pb-8 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
          <div>
            <p className="text-xs font-semibold tracking-wider text-oxide uppercase mb-2">
              Trail Notes &amp; Advisories
            </p>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold font-display tracking-tight text-stone-900 uppercase">
              The RideHard Journal
            </h2>
          </div>
          <p className="max-w-sm text-sm text-stone-700 leading-relaxed">
            Packing checklists, seasonal weather notes, and pass breakdowns written by our Guwahati road captains.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Featured Pass Spotlight */}
          <div className="lg:col-span-5 relative border border-stone-300 bg-stone-900 min-h-[340px] overflow-hidden flex flex-col justify-end p-6 md:p-8 group">
            <img
              src={SELA_PASS_IMAGE}
              alt="Sela Pass high-altitude road in Arunachal Pradesh"
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent" />

            <div className="relative z-10 space-y-2.5 text-left">
              <p className="font-mono text-xs text-oxide-light font-medium uppercase tracking-wider">
                Featured Pass · 13,700 ft
              </p>
              <h3 className="text-2xl md:text-3xl font-bold font-display uppercase tracking-tight text-white leading-tight">
                Navigating Arunachal&apos;s Sela Pass
              </h3>
              <p className="text-sm text-stone-200 leading-relaxed">
                Review seasonal road windows, dual-sport tire pressures, and cold-weather layering before heading up from Dirang toward Tawang.
              </p>
            </div>
          </div>

          {/* Journal Entries List */}
          <div className="lg:col-span-7 divide-y divide-stone-300 border-t border-b border-stone-300 bg-white">
            {reports.map((post) => {
              const isExpanded = selectedJournalId === post.id;
              return (
                <article key={post.id} className="p-6 flex flex-col justify-between">
                  <div>
                    {/* Unboxed Metadata Line (Zero-Pill Discipline) */}
                    <div className="flex flex-wrap items-center gap-2 text-xs text-stone-600 mb-2">
                      <span className="font-semibold text-oxide">{post.warning}</span>
                      <span aria-hidden="true">·</span>
                      <span>{post.territory}</span>
                      <span aria-hidden="true">·</span>
                      <time className="font-mono tabular-nums">
                        {new Date(post.createdAt).toLocaleDateString('en-US', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </time>
                    </div>

                    <h4 className="text-xl font-bold text-stone-900 mb-2.5">{post.title}</h4>

                    <p className="text-sm text-stone-700 leading-relaxed whitespace-pre-wrap">
                      {isExpanded ? post.bodyText : post.excerpt}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setSelectedJournalId(isExpanded ? null : post.id)}
                      className="text-stone-900 hover:text-oxide font-semibold text-xs flex items-center gap-1.5 cursor-pointer transition-colors min-h-[36px]"
                    >
                      <Eye size={14} />
                      {isExpanded ? 'Show Less' : 'Read Full Guide'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
