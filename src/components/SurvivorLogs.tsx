import React, { useState } from 'react';
import { Star, Plus, CheckCircle2 } from 'lucide-react';
import { RiderLog } from '../types.ts';

interface SurvivorLogsProps {
  logs: RiderLog[];
  onSubmitLog: (logData: Partial<RiderLog>) => Promise<RiderLog | null>;
}

export default function SurvivorLogs({ logs, onSubmitLog }: SurvivorLogsProps) {
  const [riderName, setRiderName] = useState('');
  const [route, setRoute] = useState('');
  const [feedback, setFeedback] = useState('');
  const [rating, setRating] = useState(5);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!riderName || !feedback) return;

    setIsSubmitting(true);
    try {
      const result = await onSubmitLog({ riderName, route, feedback, rating });
      if (result) {
        setRiderName('');
        setRoute('');
        setFeedback('');
        setRating(5);
        setSuccess(true);
        setTimeout(() => setSuccess(false), 4000);
        setShowForm(false);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      className="w-full bg-[#141516] text-stone-100 py-20 px-4 sm:px-6 lg:px-8 border-b border-stone-800"
      id="rider-logs"
    >
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-12 border-b border-stone-800 pb-8 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
          <div>
            <p className="text-xs font-semibold tracking-wider text-oxide-light uppercase mb-2">
              Guest Debriefs
            </p>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold font-display tracking-tight text-white uppercase">
              Rider Reviews
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setShowForm(!showForm)}
            className="bg-oxide text-white hover:bg-oxide-dark transition-colors font-semibold text-xs px-5 py-2.5 cursor-pointer flex items-center gap-1.5 min-h-[44px] whitespace-nowrap"
          >
            <Plus size={14} />
            {showForm ? 'Close Form' : 'Write a Review'}
          </button>
        </div>

        {/* Review Submission Form (Unified 0px sharp geometry) */}
        {showForm && (
          <div className="bg-[#1C1E20] text-stone-100 border border-stone-700 p-6 md:p-8 mb-12 max-w-2xl mx-auto text-left">
            <h3 className="text-lg font-bold font-display uppercase tracking-wide mb-6 border-b border-stone-800 pb-3 text-white">
              Submit a Trip Review
            </h3>

            <form onSubmit={handleSubmit} className="space-y-5 font-sans text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold text-stone-300">Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Rohan Kulkarni"
                    value={riderName}
                    onChange={(e) => setRiderName(e.target.value)}
                    className="bg-[#141516] border border-stone-700 px-3 py-2.5 outline-none focus:border-oxide-light text-stone-100 min-h-[44px]"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold text-stone-300">Route Completed</label>
                  <input
                    type="text"
                    placeholder="e.g. Sela Pass Loop"
                    value={route}
                    onChange={(e) => setRoute(e.target.value)}
                    className="bg-[#141516] border border-stone-700 px-3 py-2.5 outline-none focus:border-oxide-light text-stone-100 min-h-[44px]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold text-stone-300">Rating</label>
                  <select
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                    className="bg-[#141516] border border-stone-700 px-3 py-2.5 outline-none focus:border-oxide-light font-medium text-stone-100 min-h-[44px]"
                  >
                    <option value={5}>5 / 5 — Excellent Bikes &amp; Support</option>
                    <option value={4}>4 / 5 — Very Helpful Team</option>
                    <option value={3}>3 / 5 — Fair Riding Experience</option>
                    <option value={2}>2 / 5 — Average Maintenance</option>
                    <option value={1}>1 / 5 — Needs Improvement</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-semibold text-stone-300">Review Notes</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Share feedback on bike condition, suspension setup, permit assistance, and route support..."
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  className="bg-[#141516] border border-stone-700 p-3 outline-none focus:border-oxide-light text-stone-100 min-h-[44px]"
                />
              </div>

              <div className="pt-2 flex justify-end gap-3 text-xs">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2.5 bg-transparent hover:bg-stone-800 text-stone-300 cursor-pointer transition-colors border border-stone-700 min-h-[40px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 bg-oxide text-white hover:bg-oxide-dark font-semibold cursor-pointer transition-colors min-h-[40px]"
                >
                  {isSubmitting ? 'Submitting...' : 'Post Review'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Inline Confirmation */}
        {success && (
          <div className="p-4 bg-[#1C1E20] text-oxide-light border border-oxide text-center text-xs font-semibold max-w-sm mx-auto mb-10 flex items-center justify-center gap-2">
            <CheckCircle2 size={16} />
            <span>Review published. Thank you for riding with us.</span>
          </div>
        )}

        {/* Reviews Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
          {logs.map((log) => (
            <article
              key={log.id}
              className="bg-[#1C1E20] border border-stone-800 p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <div className="flex items-center gap-0.5 text-oxide-light" aria-label={`Rated ${log.rating} out of 5`}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        size={14}
                        fill={i < log.rating ? 'currentColor' : 'none'}
                        className={i < log.rating ? 'text-oxide-light' : 'text-stone-600'}
                      />
                    ))}
                  </div>
                  <span className="text-xs text-stone-400 font-mono tabular-nums">
                    {log.rating}.0 / 5
                  </span>
                </div>

                <blockquote className="font-sans text-sm text-stone-200 leading-relaxed mb-6">
                  &ldquo;{log.feedback}&rdquo;
                </blockquote>
              </div>

              <div className="pt-4 border-t border-stone-800 flex flex-wrap justify-between items-center gap-2 text-xs">
                <span className="font-semibold text-white">{log.riderName}</span>
                <div className="flex items-center gap-2 text-stone-400">
                  {log.route && <span className="text-oxide-light font-medium">{log.route}</span>}
                  {log.route && log.date && <span aria-hidden="true">·</span>}
                  {log.date && <span className="font-mono tabular-nums">{log.date}</span>}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
