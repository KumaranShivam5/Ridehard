import React, { useState } from 'react';
import { Search, X, AlertOctagon } from 'lucide-react';
import { Booking } from '../types.ts';

interface VerifyBookingModalProps {
  onClose: () => void;
  bookings: Booking[];
}

export default function VerifyBookingModal({ onClose, bookings }: VerifyBookingModalProps) {
  const [bookingId, setBookingId] = useState('');
  const [searchedBooking, setSearchedBooking] = useState<Booking | null>(null);
  const [errorText, setErrorText] = useState('');

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText('');

    const trimmed = bookingId.trim().toUpperCase();
    if (!trimmed) {
      setErrorText('Please enter your Booking ID, Email, or Phone Number.');
      return;
    }

    const found = bookings.find((b) => {
      const isIdMatch = b.id.toUpperCase() === trimmed;
      const isEmailMatch = (b.customerEmail || '').toUpperCase() === trimmed;

      const searchDigits = trimmed.replace(/\D/g, '');
      const phoneDigits = b.customerPhone.replace(/\D/g, '');
      const isPhoneMatch = searchDigits.length >= 8 && phoneDigits.includes(searchDigits);

      return isIdMatch || isEmailMatch || isPhoneMatch;
    });

    if (found) {
      setSearchedBooking(found);
    } else {
      setSearchedBooking(null);
      setErrorText('No booking matched that reference. Please check for typos.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-black/80 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="verify-booking-title"
    >
      <div className="bg-[#F4F1EA] text-[#141516] border border-stone-900 w-full max-w-lg overflow-hidden font-sans relative">
        <div className="bg-[#141516] text-stone-100 px-6 py-4 flex justify-between items-center border-b border-stone-800">
          <h2 id="verify-booking-title" className="font-display font-bold text-lg tracking-wide uppercase text-white">
            Verify Booking
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-stone-400 hover:text-white p-2 transition-colors cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
            aria-label="Close verify booking modal"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-6 bg-[#F4F1EA]">
          {!searchedBooking ? (
            <form onSubmit={handleVerify} className="space-y-4">
              <p className="text-xs text-stone-600 leading-relaxed">
                Look up your reservation status using your confirmation code, registered email address, or phone number.
              </p>

              <div className="flex flex-col text-xs gap-1.5">
                <label className="font-semibold text-stone-700">Booking ID, Email, or Phone</label>
                <input
                  type="text"
                  placeholder="e.g. BK-774021 or +91 98765 43210"
                  value={bookingId}
                  onChange={(e) => setBookingId(e.target.value)}
                  className="bg-white border border-stone-300 px-3 py-2.5 outline-none focus:border-stone-900 text-stone-900 font-medium min-h-[44px]"
                />
              </div>

              {errorText && (
                <div className="bg-red-50 border border-red-300 text-red-800 p-3 text-xs flex items-start gap-2 font-medium">
                  <AlertOctagon size={15} className="shrink-0 mt-0.5" />
                  <span>{errorText}</span>
                </div>
              )}

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="bg-oxide hover:bg-oxide-dark text-white px-5 py-2.5 font-semibold text-xs transition-colors flex items-center gap-2 cursor-pointer min-h-[44px]"
                >
                  <Search size={14} /> Check Status
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-5">
              <div>
                <p className="text-xs text-stone-500 font-mono uppercase">
                  Ref: {searchedBooking.id.toUpperCase()}
                </p>
                <h3 className="text-xl font-bold font-display uppercase tracking-tight text-stone-900">
                  Booking Record
                </h3>
              </div>

              <dl className="border border-stone-300 bg-white divide-y divide-stone-200 text-xs">
                <div className="px-4 py-3 flex justify-between gap-4">
                  <dt className="text-stone-500">Rider</dt>
                  <dd className="font-semibold text-stone-900">{searchedBooking.customerName}</dd>
                </div>
                <div className="px-4 py-3 flex justify-between gap-4">
                  <dt className="text-stone-500">Motorcycle</dt>
                  <dd className="font-semibold text-stone-900">{searchedBooking.vehicleName}</dd>
                </div>
                <div className="px-4 py-3 flex justify-between gap-4">
                  <dt className="text-stone-500">Dates</dt>
                  <dd className="font-mono text-stone-900 tabular-nums">
                    {searchedBooking.startDate} to {searchedBooking.endDate}
                  </dd>
                </div>
                <div className="px-4 py-3 flex justify-between gap-4">
                  <dt className="text-stone-500">Advance Paid</dt>
                  <dd className="font-mono font-semibold text-stone-900 tabular-nums">
                    ₹{(searchedBooking.advancePaid || 0).toLocaleString('en-IN')}
                  </dd>
                </div>
                <div className="px-4 py-3 flex justify-between gap-4">
                  <dt className="text-stone-500">Balance Pending</dt>
                  <dd className="font-mono font-semibold text-stone-900 tabular-nums">
                    ₹{(searchedBooking.balancePending || 0).toLocaleString('en-IN')}
                  </dd>
                </div>
                <div className="px-4 py-3 flex justify-between gap-4">
                  <dt className="text-stone-500">Status</dt>
                  <dd
                    className={`font-semibold ${
                      searchedBooking.status === 'Confirmed' ? 'text-oxide' : 'text-amber-700'
                    }`}
                  >
                    {searchedBooking.status}
                  </dd>
                </div>
              </dl>

              <div className="flex justify-between items-center pt-1">
                <button
                  type="button"
                  onClick={() => setSearchedBooking(null)}
                  className="text-stone-700 hover:text-stone-950 px-3 py-2.5 font-semibold text-xs transition-colors cursor-pointer min-h-[44px]"
                >
                  New Search
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="bg-oxide hover:bg-oxide-dark text-white px-6 py-2.5 font-semibold text-xs transition-colors cursor-pointer min-h-[44px]"
                >
                  Close
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
