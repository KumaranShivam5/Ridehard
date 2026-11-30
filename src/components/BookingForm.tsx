import React, { useState, useEffect } from 'react';
import { X, AlertOctagon, CheckCircle2, QrCode, ArrowRight, ArrowLeft } from 'lucide-react';
import { Vehicle, Booking } from '../types.ts';

interface BookingFormProps {
  vehicle: Vehicle | null;
  onClose: () => void;
  onSubmitBooking: (bookingData: Partial<Booking>) => Promise<Booking | null>;
}

export default function BookingForm({ vehicle, onClose, onSubmitBooking }: BookingFormProps) {
  if (!vehicle) return null;

  const [step, setStep] = useState<1 | 2>(1);

  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [paymentTxn, setPaymentTxn] = useState('');

  const [totalDays, setTotalDays] = useState(0);
  const [totalCost, setTotalCost] = useState(0);
  const [dateConflict, setDateConflict] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successBooking, setSuccessBooking] = useState<Booking | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  const SECURITY_DEPOSIT_FLAT = 5000;
  const advanceToPay = Math.round(totalCost * 0.1);
  const pendingAmount = totalCost - advanceToPay;

  const getDatesInRange = (startStr: string, endStr: string): string[] => {
    const dates: string[] = [];
    const start = new Date(startStr);
    const end = new Date(endStr);
    if (isNaN(start.getTime()) || isNaN(end.getTime()) || end < start) return [];

    const temp = new Date(start);
    while (temp <= end) {
      dates.push(temp.toISOString().split('T')[0]);
      temp.setDate(temp.getDate() + 1);
    }
    return dates;
  };

  useEffect(() => {
    if (!startDate || !endDate) {
      setTotalDays(0);
      setTotalCost(0);
      setDateConflict(false);
      return;
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (start > end) {
      setTotalDays(0);
      setTotalCost(0);
      setDateConflict(false);
      return;
    }

    const diffTime = Math.abs(end.getTime() - start.getTime());
    const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    setTotalDays(days);
    setTotalCost(days * vehicle.dailyRate);

    const requested = getDatesInRange(startDate, endDate);
    const isConflict = requested.some((date) => vehicle.blockedDates.includes(date));
    setDateConflict(isConflict);

    if (isConflict) {
      setErrorMessage('This motorcycle is already reserved on one or more of your selected dates.');
    } else {
      setErrorMessage('');
    }
  }, [startDate, endDate, vehicle]);

  const handleNextToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!customerName || !customerPhone || !startDate || !endDate) {
      setErrorMessage('Please enter your name, mobile number, and rental dates.');
      return;
    }
    if (dateConflict) {
      setErrorMessage('Selected dates are unavailable. Please choose a different window.');
      return;
    }

    setStep(2);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!paymentTxn) {
      setErrorMessage('Please enter your UPI transaction reference to continue.');
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await onSubmitBooking({
        customerName,
        customerEmail: customerEmail || undefined,
        customerPhone,
        vehicleId: vehicle.id,
        vehicleName: `${vehicle.name} (${vehicle.modelName})`,
        startDate,
        endDate,
        totalCost,
        advancePaid: advanceToPay,
        balancePending: pendingAmount,
        securityDeposit: SECURITY_DEPOSIT_FLAT,
        paymentTxn,
        status: 'Pending Verification',
      });

      if (result) {
        setSuccessBooking(result);
      } else {
        setErrorMessage('Unable to record reservation. Please try again.');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Unable to complete booking.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-black/80 flex items-center justify-center p-4"
      id="booking-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div className="bg-[#F4F1EA] text-[#141516] border border-stone-900 w-full max-w-xl overflow-hidden font-sans">
        {/* Modal Header */}
        <div className="bg-[#141516] text-stone-100 px-6 py-4 flex justify-between items-center border-b border-stone-800">
          <h2 id="booking-modal-title" className="font-display font-bold text-lg tracking-wide uppercase text-white">
            Reserve Motorcycle
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-stone-400 hover:text-white p-2 transition-colors cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
            aria-label="Close booking modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* Success State */}
        {successBooking ? (
          <div className="p-6 md:p-8 bg-[#F4F1EA]">
            <div className="flex items-center gap-3 mb-5">
              <CheckCircle2 size={24} className="text-oxide shrink-0" />
              <div>
                <h3 className="text-2xl font-bold font-display uppercase tracking-tight text-stone-900">
                  Reservation Received
                </h3>
                <p className="text-xs text-stone-600">
                  Booking Code:{' '}
                  <strong className="font-mono text-stone-900 select-all">
                    {successBooking.id.toUpperCase()}
                  </strong>
                </p>
              </div>
            </div>

            <dl className="border border-stone-300 bg-white divide-y divide-stone-200 text-xs mb-6">
              <div className="px-4 py-3 flex justify-between gap-4">
                <dt className="text-stone-500">Rider</dt>
                <dd className="font-semibold text-stone-900">{successBooking.customerName}</dd>
              </div>
              <div className="px-4 py-3 flex justify-between gap-4">
                <dt className="text-stone-500">Motorcycle</dt>
                <dd className="font-semibold text-stone-900">{successBooking.vehicleName}</dd>
              </div>
              <div className="px-4 py-3 flex justify-between gap-4">
                <dt className="text-stone-500">Dates</dt>
                <dd className="font-mono text-stone-900 tabular-nums">
                  {successBooking.startDate} to {successBooking.endDate} ({totalDays} days)
                </dd>
              </div>
              <div className="px-4 py-3 flex justify-between gap-4">
                <dt className="text-stone-500">Advance Paid</dt>
                <dd className="font-mono font-semibold text-stone-900 tabular-nums">
                  ₹{successBooking.advancePaid.toLocaleString('en-IN')}
                </dd>
              </div>
              <div className="px-4 py-3 flex justify-between gap-4">
                <dt className="text-stone-500">Balance Due at Pickup</dt>
                <dd className="font-mono font-semibold text-stone-900 tabular-nums">
                  ₹{successBooking.balancePending.toLocaleString('en-IN')}
                </dd>
              </div>
              <div className="px-4 py-3 flex justify-between gap-4">
                <dt className="text-stone-500">Status</dt>
                <dd className="font-semibold text-oxide">{successBooking.status}</dd>
              </div>
            </dl>

            <p className="text-xs text-stone-600 leading-relaxed mb-6">
              Payment reference <span className="font-mono text-stone-900">{successBooking.paymentTxn}</span> has been logged. Save your booking code above to check confirmation status anytime via <strong>Verify Booking</strong> in the navigation bar.
            </p>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="bg-oxide text-white hover:bg-oxide-dark transition-colors font-semibold text-xs px-6 py-3 cursor-pointer min-h-[44px]"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <div className="p-6 bg-[#F4F1EA]">
            {/* Selected Motorcycle Summary */}
            <div className="bg-white p-4 border border-stone-300 flex justify-between items-center gap-4 mb-6">
              <div>
                <p className="text-xs text-oxide font-semibold">{vehicle.modelName}</p>
                <p className="text-lg font-bold text-stone-900">{vehicle.name}</p>
              </div>
              <div className="text-right">
                <span className="text-xs text-stone-500 block">Daily Rate</span>
                <span className="font-mono font-bold text-base text-stone-900 tabular-nums">
                  ₹{vehicle.dailyRate.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {errorMessage && (
              <div className="bg-red-50 border border-red-300 text-red-800 p-3 mb-4 text-xs flex items-start gap-2 font-medium">
                <AlertOctagon size={15} className="shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            {step === 1 ? (
              <form onSubmit={handleNextToPayment} className="space-y-5">
                <div className="bg-white border border-stone-300 p-5 space-y-4">
                  <h3 className="text-xs font-semibold text-stone-900 uppercase tracking-wider border-b border-stone-200 pb-2">
                    1. Rider Contact Details
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex flex-col text-xs gap-1.5">
                      <label className="font-semibold text-stone-700">Full Name</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Vikramaditya Sen"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="bg-white border border-stone-300 px-3 py-2.5 outline-none focus:border-stone-900 text-stone-900 min-h-[44px]"
                      />
                    </div>

                    <div className="flex flex-col text-xs gap-1.5">
                      <label className="font-semibold text-stone-700">Mobile Number</label>
                      <input
                        type="tel"
                        required
                        placeholder="+91 91234 56789"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        className="bg-white border border-stone-300 px-3 py-2.5 outline-none focus:border-stone-900 text-stone-900 min-h-[44px]"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col text-xs gap-1.5">
                    <label className="font-semibold text-stone-700">
                      Email Address <span className="text-stone-400 font-normal">(Optional)</span>
                    </label>
                    <input
                      type="email"
                      placeholder="rider@example.com"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      className="bg-white border border-stone-300 px-3 py-2.5 outline-none focus:border-stone-900 text-stone-900 min-h-[44px]"
                    />
                  </div>
                </div>

                <div className="bg-white border border-stone-300 p-5 space-y-4">
                  <h3 className="text-xs font-semibold text-stone-900 uppercase tracking-wider border-b border-stone-200 pb-2">
                    2. Pickup &amp; Return Dates
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col text-xs gap-1.5">
                      <label className="font-semibold text-stone-700">Pickup Date</label>
                      <input
                        type="date"
                        required
                        min={new Date().toISOString().split('T')[0]}
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="bg-white border border-stone-300 px-3 py-2.5 outline-none focus:border-stone-900 text-stone-900 font-mono min-h-[44px]"
                      />
                    </div>

                    <div className="flex flex-col text-xs gap-1.5">
                      <label className="font-semibold text-stone-700">Return Date</label>
                      <input
                        type="date"
                        required
                        min={startDate || new Date().toISOString().split('T')[0]}
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="bg-white border border-stone-300 px-3 py-2.5 outline-none focus:border-stone-900 text-stone-900 font-mono min-h-[44px]"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    disabled={dateConflict || !startDate || !endDate}
                    className="bg-oxide hover:bg-oxide-dark text-white px-6 py-3 font-semibold text-xs transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50 min-h-[44px]"
                  >
                    Continue to Payment <ArrowRight size={14} />
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="bg-white border border-stone-300">
                  <div className="bg-[#141516] text-stone-100 p-4 flex justify-between items-center">
                    <div>
                      <span className="text-[11px] text-stone-400 block">Rental Duration</span>
                      <span className="text-sm font-semibold text-white tabular-nums">
                        {totalDays} Days
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-[11px] text-stone-400 block">Estimated Total</span>
                      <span className="text-xl font-bold font-mono text-oxide-light tabular-nums">
                        ₹{totalCost.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>

                  <dl className="p-5 text-xs divide-y divide-stone-200">
                    <div className="pb-2.5 flex justify-between">
                      <dt className="text-stone-600">
                        Base Rental ({totalDays} × ₹{vehicle.dailyRate.toLocaleString('en-IN')})
                      </dt>
                      <dd className="font-mono font-semibold text-stone-900 tabular-nums">
                        ₹{totalCost.toLocaleString('en-IN')}
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between">
                      <dt className="text-stone-600">Refundable Security Deposit (at pickup)</dt>
                      <dd className="font-mono font-semibold text-stone-900 tabular-nums">
                        ₹{SECURITY_DEPOSIT_FLAT.toLocaleString('en-IN')}
                      </dd>
                    </div>
                    <div className="pt-3 flex justify-between items-center">
                      <div>
                        <dt className="font-semibold text-oxide">Booking Advance (10%)</dt>
                        <span className="text-[11px] text-stone-500 block">
                          Due now to hold the motorcycle
                        </span>
                      </div>
                      <dd className="font-mono font-bold text-lg text-stone-900 tabular-nums">
                        ₹{advanceToPay.toLocaleString('en-IN')}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="bg-white border border-stone-300 p-5 space-y-4">
                  <h3 className="text-xs font-semibold text-stone-900 uppercase tracking-wider border-b border-stone-200 pb-2">
                    3. UPI Deposit Payment
                  </h3>

                  <div className="bg-stone-50 border border-stone-200 p-4 flex flex-col sm:flex-row items-center gap-4">
                    <div className="bg-white p-2 border border-stone-300 shrink-0">
                      <QrCode size={72} className="text-stone-900" />
                    </div>
                    <div className="text-xs space-y-1.5 text-left">
                      <p className="font-semibold text-stone-900">UPI Merchant ID</p>
                      <p className="text-stone-600">
                        Send <strong className="font-mono text-stone-900 tabular-nums">₹{advanceToPay.toLocaleString('en-IN')}</strong> via UPI to:
                      </p>
                      <p className="bg-[#141516] text-white px-3 py-1 font-mono font-medium inline-block">
                        ridehard@upi
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col text-xs gap-1.5">
                    <label className="font-semibold text-stone-700">
                      UPI Transaction Reference / UTR ID
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. UPI883291829"
                      value={paymentTxn}
                      onChange={(e) => setPaymentTxn(e.target.value)}
                      className="bg-white border border-stone-300 px-3 py-2.5 outline-none focus:border-stone-900 text-xs font-mono text-stone-900 min-h-[44px]"
                    />
                  </div>
                </div>

                <div className="flex justify-between items-center pt-1">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="text-stone-700 hover:text-stone-950 px-3 py-2.5 font-semibold text-xs transition-colors flex items-center gap-1.5 cursor-pointer min-h-[44px]"
                  >
                    <ArrowLeft size={14} /> Back
                  </button>

                  <button
                    type="submit"
                    disabled={isSubmitting || !paymentTxn}
                    className="bg-oxide hover:bg-oxide-dark text-white px-6 py-3 font-semibold text-xs transition-colors cursor-pointer disabled:opacity-50 min-h-[44px]"
                  >
                    {isSubmitting ? 'Confirming...' : 'Confirm Reservation'}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
