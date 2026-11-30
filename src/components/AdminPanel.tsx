import React, { useState } from 'react';
import { BookOpen, Layers, PlusSquare, Mail } from 'lucide-react';
import { Vehicle, Booking, JournalEntry, Itinerary } from '../types.ts';
import ImageUploadZone from './ImageUploadZone.tsx';

interface AdminPanelProps {
  vehicles: Vehicle[];
  bookings: Booking[];
  reports: JournalEntry[];
  itineraries: Itinerary[];
  onAddVehicle: (bikeData: Partial<Vehicle>) => Promise<Vehicle | null>;
  onUpdateVehicle: (id: string, updates: Partial<Vehicle>) => Promise<Vehicle | null>;
  onAddReport: (reportData: Partial<JournalEntry>) => Promise<JournalEntry | null>;
  onConfirmBooking: (bookingId: string) => Promise<any>;
  onPopulateDemo?: () => Promise<boolean>;
  onGenerateItinerary: (destination: string, days: number) => Promise<any>;
  onSaveItinerary: (itinerary: Partial<Itinerary>) => Promise<Itinerary | null>;
}

export default function AdminPanel({
  vehicles,
  bookings,
  reports,
  itineraries,
  onAddVehicle,
  onUpdateVehicle,
  onAddReport,
  onConfirmBooking,
  onPopulateDemo,
  onGenerateItinerary,
  onSaveItinerary,
}: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<'fleet' | 'reports' | 'ledger' | 'itineraries'>('ledger');
  const [verificationOutput, setVerificationOutput] = useState<string[] | null>(null);
  const [ledgerError, setLedgerError] = useState<string | null>(null);
  const [fleetStatusBanner, setFleetStatusBanner] = useState<string | null>(null);

  // Fleet Form state
  const [bikeName, setBikeName] = useState('');
  const [bikeModel, setBikeModel] = useState('Himalayan 450');
  const [bikeGround, setBikeGround] = useState(220);
  const [bikeTorque, setBikeTorque] = useState('40 Nm @ 5500 RPM (Altitude Tuned)');
  const [bikeGuard, setBikeGuard] = useState('Full peripheral crash-cage, aluminum engine skid plate');
  const [bikeRate, setBikeRate] = useState(2500);
  const [bikeImage, setBikeImage] = useState('');
  const [bikeFormMsg, setBikeFormMsg] = useState('');

  // Report Form state
  const [repTitle, setRepTitle] = useState('');
  const [repTerritory, setRepTerritory] = useState('');
  const [repWarning, setRepWarning] = useState('Route Guides');
  const [repExcerpt, setRepExcerpt] = useState('');
  const [repBody, setRepBody] = useState('');
  const [repImage, setRepImage] = useState('');
  const [repFormMsg, setRepFormMsg] = useState('');

  const [loading, setLoading] = useState(false);

  // Generate Itinerary State
  const [destName, setDestName] = useState('');
  const [destDays, setDestDays] = useState(7);
  const [itinMsg, setItinMsg] = useState('');
  const [generatedItin, setGeneratedItin] = useState<Partial<Itinerary> | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerateItin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!destName || !destDays) return;
    setIsGenerating(true);
    setItinMsg('Drafting route itinerary...');
    setGeneratedItin(null);
    try {
      const res = await onGenerateItinerary(destName, destDays);
      if (res && res.title) {
        setGeneratedItin(res);
        setItinMsg('Route draft ready for review.');
      } else {
        setItinMsg('Unable to generate route draft. Please refine the destination.');
      }
    } catch (err: any) {
      setItinMsg(`Error generating itinerary: ${err.message || err}`);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveGeneratedItin = async () => {
    if (!generatedItin) return;
    setLoading(true);
    try {
      const res = await onSaveItinerary(generatedItin);
      if (res) {
        setItinMsg('Itinerary published to the active route catalog.');
        setGeneratedItin(null);
        setDestName('');
      }
    } catch (err: any) {
      setItinMsg(`Error saving itinerary: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleAddBike = async (e: React.FormEvent) => {
    e.preventDefault();
    setBikeFormMsg('');
    if (!bikeName || !bikeRate) {
      setBikeFormMsg('Required: Motorcycle name and daily rate are mandatory.');
      return;
    }

    setLoading(true);
    try {
      const res = await onAddVehicle({
        name: bikeName,
        modelName: bikeModel,
        groundClearance: Number(bikeGround),
        torqueRating: bikeTorque,
        crashGuardSetup: bikeGuard,
        dailyRate: Number(bikeRate),
        imageUrl: bikeImage || undefined,
        blockedDates: [],
        status: 'Active',
      });
      if (res) {
        setBikeName('');
        setBikeRate(2500);
        setBikeGround(220);
        setBikeTorque('40 Nm @ 5500 RPM (Altitude Tuned)');
        setBikeGuard('Full peripheral crash-cage, aluminum engine skid plate');
        setBikeImage('');
        setBikeFormMsg('Motorcycle added to the rental fleet.');
      }
    } catch (err: any) {
      setBikeFormMsg(`Error adding vehicle: ${err.message || err}`);
    } finally {
      setLoading(false);
    }
  };

  const handlePublishReport = async (e: React.FormEvent) => {
    e.preventDefault();
    setRepFormMsg('');
    if (!repTitle || !repTerritory || !repBody) {
      setRepFormMsg('Required: Title, route region, and body content are necessary.');
      return;
    }

    setLoading(true);
    try {
      const res = await onAddReport({
        title: repTitle,
        territory: repTerritory,
        warning: repWarning,
        excerpt: repExcerpt || repBody.substring(0, 100) + '...',
        bodyText: repBody,
        imageUrl: repImage || undefined,
      });
      if (res) {
        setRepTitle('');
        setRepTerritory('');
        setRepExcerpt('');
        setRepBody('');
        setRepImage('');
        setRepFormMsg('Article published to the RideHard Journal.');
      }
    } catch (err: any) {
      setRepFormMsg(`Error publishing report: ${err.message || err}`);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyPayment = async (bookingId: string) => {
    setLoading(true);
    setVerificationOutput(null);
    setLedgerError(null);
    try {
      const res = await onConfirmBooking(bookingId);
      if (res && res.success) {
        if (res.booking?.verificationLogs?.sentLogs) {
          setVerificationOutput(res.booking.verificationLogs.sentLogs);
        } else {
          setVerificationOutput([
            'Reservation confirmed and dates locked on fleet calendar.',
            'Customer notification logged for dispatch.',
          ]);
        }
      }
    } catch (err: any) {
      setLedgerError(`Verification error: ${err.message || err}`);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleVehicleStatus = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'Active' ? 'Under Maintenance' : 'Active';
    try {
      await onUpdateVehicle(id, { status: newStatus as any });
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <section
      className="w-full bg-[#141516] text-stone-100 py-12 px-4 sm:px-6 lg:px-8 font-sans border-b border-stone-800 text-left flex-grow"
      id="admin-panel"
    >
      <div className="max-w-7xl mx-auto">
        {/* Console Header */}
        <div className="border border-stone-800 bg-[#1C1E20] p-6 mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <p className="text-xs font-semibold text-oxide-light uppercase tracking-wider mb-1">
              Operations Console
            </p>
            <h2 className="text-2xl md:text-3xl font-bold font-display tracking-tight text-white uppercase">
              Fleet &amp; Bookings Manager
            </h2>
          </div>

          <div className="text-xs text-stone-400 font-mono">
            Signed in as <span className="text-stone-200">kumaranshivam57@gmail.com</span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-stone-800 mb-8 text-xs overflow-x-auto gap-1">
          <button
            type="button"
            onClick={() => setActiveTab('ledger')}
            className={`cursor-pointer px-4 py-3 font-semibold transition-colors whitespace-nowrap min-h-[44px] ${
              activeTab === 'ledger'
                ? 'bg-[#F4F1EA] text-stone-900'
                : 'bg-transparent text-stone-400 hover:text-white'
            }`}
          >
            Bookings Ledger
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('fleet')}
            className={`cursor-pointer px-4 py-3 font-semibold transition-colors whitespace-nowrap min-h-[44px] ${
              activeTab === 'fleet'
                ? 'bg-[#F4F1EA] text-stone-900'
                : 'bg-transparent text-stone-400 hover:text-white'
            }`}
          >
            Fleet Inventory
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('reports')}
            className={`cursor-pointer px-4 py-3 font-semibold transition-colors whitespace-nowrap min-h-[44px] ${
              activeTab === 'reports'
                ? 'bg-[#F4F1EA] text-stone-900'
                : 'bg-transparent text-stone-400 hover:text-white'
            }`}
          >
            Journal Editor
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('itineraries')}
            className={`cursor-pointer px-4 py-3 font-semibold transition-colors whitespace-nowrap min-h-[44px] ${
              activeTab === 'itineraries'
                ? 'bg-[#F4F1EA] text-stone-900'
                : 'bg-transparent text-stone-400 hover:text-white'
            }`}
          >
            Route Planner
          </button>
        </div>

        {/* Verification Receipt */}
        {verificationOutput && (
          <div className="bg-[#F4F1EA] text-stone-900 border border-stone-300 p-6 mb-8 relative text-xs">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-bold text-oxide uppercase flex items-center gap-2">
                <Mail size={16} />
                Booking Approved &amp; Dates Locked
              </h3>
              <button
                type="button"
                onClick={() => setVerificationOutput(null)}
                className="text-stone-700 hover:text-stone-950 font-semibold cursor-pointer border border-stone-400 px-3 py-1.5 text-xs"
              >
                Dismiss
              </button>
            </div>
            <div className="space-y-1.5 bg-[#141516] text-stone-200 p-4 font-mono text-[11px]">
              {verificationOutput.map((log, idx) => (
                <p key={idx} className="leading-relaxed">
                  {log}
                </p>
              ))}
            </div>
          </div>
        )}

        {ledgerError && (
          <div className="bg-red-950 border border-red-700 text-red-200 p-4 mb-6 text-xs font-medium">
            {ledgerError}
          </div>
        )}

        {/* TAB 1: BOOKINGS LEDGER */}
        {activeTab === 'ledger' && (
          <div className="space-y-4">
            <div className="bg-[#1C1E20] border border-stone-800 px-5 py-3.5 text-xs flex justify-between items-center">
              <span className="font-semibold text-white">Active Reservations</span>
              <span className="font-mono text-stone-400 tabular-nums">{bookings.length} records</span>
            </div>

            <div className="bg-[#1C1E20] border border-stone-800 overflow-x-auto">
              <table className="w-full text-left font-sans text-xs min-w-[820px]">
                <thead>
                  <tr className="bg-[#141516] text-stone-400 border-b border-stone-800 uppercase font-semibold text-[11px] tracking-wider">
                    <th className="p-4">ID</th>
                    <th className="p-4">Rider</th>
                    <th className="p-4">Motorcycle</th>
                    <th className="p-4">Dates</th>
                    <th className="p-4">Payment</th>
                    <th className="p-4">UPI Ref</th>
                    <th className="p-4 text-right">Status / Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-800 text-stone-300">
                  {bookings.map((booking) => (
                    <tr key={booking.id} className="hover:bg-stone-900/60 transition-colors">
                      <td className="p-4 font-mono text-stone-400 tabular-nums uppercase">
                        {booking.id.slice(0, 8)}
                      </td>
                      <td className="p-4">
                        <div className="font-semibold text-white text-sm">{booking.customerName}</div>
                        {booking.customerEmail && (
                          <div className="text-stone-400 text-[11px] mt-0.5">{booking.customerEmail}</div>
                        )}
                        <div className="text-oxide-light font-mono text-[11px] mt-0.5 tabular-nums">
                          {booking.customerPhone}
                        </div>
                      </td>
                      <td className="p-4 text-stone-200 font-medium">{booking.vehicleName}</td>
                      <td className="p-4 font-mono tabular-nums whitespace-nowrap">
                        <span className="text-white">{booking.startDate}</span>
                        <span className="text-stone-500 mx-1.5">to</span>
                        <span className="text-white">{booking.endDate}</span>
                      </td>
                      <td className="p-4 font-mono tabular-nums min-w-[140px]">
                        <div className="font-semibold text-white text-sm mb-0.5">
                          ₹{booking.totalCost.toLocaleString('en-IN')}
                        </div>
                        <div className="text-[11px] text-oxide-light whitespace-nowrap">
                          Paid: ₹{(booking.advancePaid || 0).toLocaleString('en-IN')}
                        </div>
                        <div className="text-[11px] text-amber-400 whitespace-nowrap">
                          Due: ₹{(booking.balancePending || 0).toLocaleString('en-IN')}
                        </div>
                      </td>
                      <td className="p-4 font-mono text-stone-300 select-all">{booking.paymentTxn}</td>
                      <td className="p-4 text-right">
                        {booking.status === 'Confirmed' ? (
                          <span className="text-oxide-light font-semibold text-xs">Confirmed</span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleVerifyPayment(booking.id)}
                            disabled={loading}
                            className="bg-oxide text-white hover:bg-oxide-dark transition-colors font-semibold text-xs py-2 px-3.5 cursor-pointer whitespace-nowrap min-h-[36px]"
                          >
                            Approve &amp; Lock
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                  {bookings.length === 0 && (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-stone-400">
                        No reservations recorded yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: FLEET INVENTORY */}
        {activeTab === 'fleet' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="bg-[#F4F1EA] text-stone-900 border border-stone-300 p-6 h-fit">
              <h3 className="text-lg font-bold font-display uppercase tracking-tight mb-4 pb-2 border-b border-stone-300 flex items-center gap-2 text-stone-900">
                <PlusSquare size={18} className="text-oxide" />
                Add Motorcycle
              </h3>

              {bikeFormMsg && (
                <div
                  className={`p-3 text-xs mb-4 border font-medium ${
                    bikeFormMsg.startsWith('Required') || bikeFormMsg.startsWith('Error')
                      ? 'bg-red-50 text-red-800 border-red-300'
                      : 'bg-emerald-50 text-emerald-900 border-emerald-300'
                  }`}
                >
                  {bikeFormMsg}
                </div>
              )}

              <form onSubmit={handleAddBike} className="space-y-4 text-xs font-sans">
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-stone-700">Display Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Summit Cruiser"
                    value={bikeName}
                    onChange={(e) => setBikeName(e.target.value)}
                    className="bg-white border border-stone-300 px-3 py-2.5 outline-none focus:border-stone-900 text-stone-900 min-h-[44px]"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-stone-700">Model</label>
                  <select
                    value={bikeModel}
                    onChange={(e) => setBikeModel(e.target.value)}
                    className="bg-white border border-stone-300 px-3 py-2.5 outline-none focus:border-stone-900 text-stone-900 min-h-[44px]"
                  >
                    <option value="Himalayan 450">Royal Enfield Himalayan 450</option>
                    <option value="Scram 411">Royal Enfield Scram 411</option>
                    <option value="Interceptor 650">Royal Enfield Interceptor 650</option>
                    <option value="Hunter 350">Royal Enfield Hunter 350</option>
                    <option value="Honda Activa">Honda Activa</option>
                    <option value="TVS Ntorq">TVS Ntorq</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-stone-700">Clearance (mm)</label>
                    <input
                      type="number"
                      required
                      value={bikeGround}
                      onChange={(e) => setBikeGround(Number(e.target.value))}
                      className="bg-white border border-stone-300 px-3 py-2.5 outline-none focus:border-stone-900 text-stone-900 font-mono min-h-[44px]"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-stone-700">Daily Rate (₹)</label>
                    <input
                      type="number"
                      required
                      value={bikeRate}
                      onChange={(e) => setBikeRate(Number(e.target.value))}
                      className="bg-white border border-stone-300 px-3 py-2.5 outline-none focus:border-stone-900 text-stone-900 font-mono min-h-[44px]"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-stone-700">Engine &amp; Torque</label>
                  <input
                    type="text"
                    required
                    value={bikeTorque}
                    onChange={(e) => setBikeTorque(e.target.value)}
                    className="bg-white border border-stone-300 px-3 py-2.5 outline-none focus:border-stone-900 text-stone-900 min-h-[44px]"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-stone-700">Fitted Guards &amp; Racks</label>
                  <input
                    type="text"
                    required
                    value={bikeGuard}
                    onChange={(e) => setBikeGuard(e.target.value)}
                    className="bg-white border border-stone-300 px-3 py-2.5 outline-none focus:border-stone-900 text-stone-900 min-h-[44px]"
                  />
                </div>

                <ImageUploadZone
                  label="Motorcycle Photo"
                  value={bikeImage}
                  onChange={setBikeImage}
                  placeholder="Upload photo or paste URL"
                />

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-oxide text-white hover:bg-oxide-dark font-semibold text-xs py-3 transition-colors cursor-pointer min-h-[44px]"
                >
                  Add to Fleet
                </button>
              </form>
            </div>

            <div className="lg:col-span-2 space-y-4">
              <div className="bg-[#1C1E20] border border-stone-800 px-5 py-3.5 text-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <span className="font-semibold text-white">Active Fleet Directory</span>
                {onPopulateDemo && (
                  <button
                    type="button"
                    onClick={async () => {
                      setLoading(true);
                      setFleetStatusBanner(null);
                      const success = await onPopulateDemo();
                      setLoading(false);
                      setFleetStatusBanner(
                        success
                          ? 'Default fleet models restored.'
                          : 'Could not restore default fleet models.'
                      );
                    }}
                    disabled={loading}
                    className="bg-transparent text-stone-200 hover:text-white border border-stone-700 hover:border-stone-500 transition-colors font-semibold text-xs py-2 px-3.5 cursor-pointer whitespace-nowrap"
                  >
                    Restore Default Fleet
                  </button>
                )}
              </div>

              {fleetStatusBanner && (
                <div className="bg-[#1C1E20] border border-oxide px-4 py-3 text-xs text-oxide-light font-medium">
                  {fleetStatusBanner}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {vehicles.map((v) => (
                  <div
                    key={v.id}
                    className="bg-[#1C1E20] border border-stone-800 p-5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex justify-between items-center mb-2 text-xs">
                        <span className="text-stone-400 font-medium">{v.modelName}</span>
                        <span
                          className={`font-semibold ${
                            v.status === 'Active' ? 'text-oxide-light' : 'text-amber-400'
                          }`}
                        >
                          {v.status}
                        </span>
                      </div>
                      <h4 className="text-base font-bold text-white">{v.name}</h4>
                      <p className="text-xs text-stone-400 mt-1.5 font-mono tabular-nums">
                        {v.groundClearance} mm · ₹{v.dailyRate.toLocaleString('en-IN')}/day
                      </p>
                      <p className="text-xs text-stone-400 mt-2 truncate">{v.crashGuardSetup}</p>
                    </div>

                    <div className="mt-5 pt-3 border-t border-stone-800 flex justify-between items-center text-xs">
                      <span className="text-stone-400 font-mono tabular-nums">
                        {v.blockedDates.length} booked days
                      </span>
                      <button
                        type="button"
                        onClick={() => handleToggleVehicleStatus(v.id, v.status)}
                        className="border border-stone-700 text-stone-200 hover:bg-oxide hover:border-oxide hover:text-white py-1.5 px-3 font-semibold transition-colors cursor-pointer"
                      >
                        {v.status === 'Active' ? 'Mark Maintenance' : 'Mark Active'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: JOURNAL EDITOR */}
        {activeTab === 'reports' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="bg-[#F4F1EA] text-stone-900 border border-stone-300 p-6 h-fit">
              <h3 className="text-lg font-bold font-display uppercase tracking-tight mb-4 pb-2 border-b border-stone-300 flex items-center gap-2 text-stone-900">
                <BookOpen size={18} className="text-oxide" />
                Publish Journal Entry
              </h3>

              {repFormMsg && (
                <div
                  className={`p-3 text-xs mb-4 border font-medium ${
                    repFormMsg.startsWith('Required') || repFormMsg.startsWith('Error')
                      ? 'bg-red-50 text-red-800 border-red-300'
                      : 'bg-emerald-50 text-emerald-900 border-emerald-300'
                  }`}
                >
                  {repFormMsg}
                </div>
              )}

              <form onSubmit={handlePublishReport} className="space-y-4 text-xs font-sans">
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-stone-700">Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sela Pass Weather Advisory"
                    value={repTitle}
                    onChange={(e) => setRepTitle(e.target.value)}
                    className="bg-white border border-stone-300 px-3 py-2.5 outline-none focus:border-stone-900 text-stone-900 min-h-[44px]"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-stone-700">Region / Route</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Tawang - Bomdila Loop"
                    value={repTerritory}
                    onChange={(e) => setRepTerritory(e.target.value)}
                    className="bg-white border border-stone-300 px-3 py-2.5 outline-none focus:border-stone-900 text-stone-900 min-h-[44px]"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-stone-700">Category</label>
                  <select
                    value={repWarning}
                    onChange={(e) => setRepWarning(e.target.value)}
                    className="bg-white border border-stone-300 px-3 py-2.5 outline-none focus:border-stone-900 text-stone-900 min-h-[44px]"
                  >
                    <option value="Route Guides">Route Guides</option>
                    <option value="Rider Advices">Rider Advices</option>
                    <option value="Travel Logs">Travel Logs</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-stone-700">Summary Excerpt</label>
                  <input
                    type="text"
                    required
                    placeholder="Short card summary..."
                    value={repExcerpt}
                    onChange={(e) => setRepExcerpt(e.target.value)}
                    className="bg-white border border-stone-300 px-3 py-2.5 outline-none focus:border-stone-900 text-stone-900 min-h-[44px]"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-stone-700">Article Body</label>
                  <textarea
                    required
                    rows={5}
                    placeholder="Write route conditions, packing notes, or rider advisories..."
                    value={repBody}
                    onChange={(e) => setRepBody(e.target.value)}
                    className="bg-white border border-stone-300 p-3 outline-none focus:border-stone-900 text-stone-900 min-h-[44px]"
                  />
                </div>

                <ImageUploadZone
                  label="Cover Photo"
                  value={repImage}
                  onChange={setRepImage}
                  placeholder="Upload cover photo"
                />

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-oxide text-white hover:bg-oxide-dark font-semibold text-xs py-3 transition-colors cursor-pointer min-h-[44px]"
                >
                  Publish Article
                </button>
              </form>
            </div>

            <div className="lg:col-span-2 space-y-4">
              <div className="bg-[#1C1E20] border border-stone-800 px-5 py-3.5 text-xs font-semibold text-white">
                Published Articles
              </div>
              <div className="space-y-3 max-h-[640px] overflow-y-auto no-scrollbar">
                {reports.map((r) => (
                  <article key={r.id} className="bg-[#1C1E20] border border-stone-800 p-5 text-left">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-stone-400 mb-1.5">
                      <span className="text-oxide-light font-semibold">{r.warning}</span>
                      <span aria-hidden="true">·</span>
                      <span>{r.territory}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {new Date(r.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <h4 className="text-base font-bold text-white mb-1.5">{r.title}</h4>
                    <p className="text-stone-300 text-xs leading-relaxed">{r.excerpt}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: ROUTE PLANNER */}
        {activeTab === 'itineraries' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-[#F4F1EA] text-stone-900 border border-stone-300 p-6">
              <h3 className="text-lg font-bold font-display uppercase tracking-tight mb-4 pb-2 border-b border-stone-300 text-stone-900">
                Draft New Route
              </h3>

              {itinMsg && (
                <div
                  className={`p-3 text-xs mb-4 border font-medium ${
                    itinMsg.includes('Error') || itinMsg.includes('Unable')
                      ? 'bg-red-50 text-red-800 border-red-300'
                      : 'bg-emerald-50 text-emerald-900 border-emerald-300'
                  }`}
                >
                  {itinMsg}
                </div>
              )}

              <form onSubmit={handleGenerateItin} className="space-y-4 text-xs font-sans">
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-stone-700">Destination or Region</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ziro Valley, Arunachal Pradesh"
                    value={destName}
                    onChange={(e) => setDestName(e.target.value)}
                    className="bg-white border border-stone-300 px-3 py-2.5 outline-none focus:border-stone-900 text-stone-900 min-h-[44px]"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-stone-700">Duration (Days)</label>
                  <input
                    type="number"
                    required
                    min={1}
                    max={30}
                    value={destDays}
                    onChange={(e) => setDestDays(Number(e.target.value))}
                    className="bg-white border border-stone-300 px-3 py-2.5 outline-none focus:border-stone-900 text-stone-900 font-mono min-h-[44px]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isGenerating}
                  className="w-full bg-oxide text-white hover:bg-oxide-dark font-semibold text-xs py-3 transition-colors cursor-pointer min-h-[44px]"
                >
                  {isGenerating ? 'Drafting route...' : 'Draft Route Itinerary'}
                </button>
              </form>

              {generatedItin && (
                <div className="mt-6 border-t border-stone-300 pt-6">
                  <h4 className="font-display font-bold uppercase text-lg mb-2 text-stone-900">
                    {generatedItin.title}
                  </h4>
                  <dl className="text-xs space-y-1 mb-4 text-stone-700">
                    <div>
                      <dt className="inline font-semibold">Duration:</dt>{' '}
                      <dd className="inline font-mono">{generatedItin.days}</dd>
                    </div>
                    <div>
                      <dt className="inline font-semibold">Recommended Bike:</dt>{' '}
                      <dd className="inline">{generatedItin.suggestedVehicle}</dd>
                    </div>
                    <div>
                      <dt className="inline font-semibold">Best Season:</dt>{' '}
                      <dd className="inline">{generatedItin.bestTimeToVisit}</dd>
                    </div>
                  </dl>
                  {generatedItin.mapImageUrl && (
                    <img
                      src={generatedItin.mapImageUrl}
                      alt={generatedItin.title || 'Route terrain'}
                      className="w-full h-40 object-cover border border-stone-300 mb-4"
                    />
                  )}

                  <button
                    type="button"
                    onClick={handleSaveGeneratedItin}
                    disabled={loading}
                    className="w-full bg-stone-900 hover:bg-oxide text-white font-semibold text-xs py-3 transition-colors cursor-pointer min-h-[44px]"
                  >
                    Publish Route to Catalog
                  </button>
                </div>
              )}
            </div>

            <div className="bg-[#1C1E20] border border-stone-800 p-6">
              <h3 className="text-lg font-bold font-display uppercase tracking-tight mb-4 pb-2 border-b border-stone-800 flex items-center gap-2 text-white">
                <Layers size={18} className="text-oxide-light" />
                Published Routes
              </h3>
              <div className="space-y-3 max-h-[600px] overflow-y-auto no-scrollbar">
                {itineraries.length === 0 && (
                  <p className="text-stone-400 text-xs">No published itineraries yet.</p>
                )}
                {itineraries.map((itin) => (
                  <div key={itin.id} className="bg-[#141516] border border-stone-800 p-4">
                    <div className="flex items-center justify-between gap-3 mb-1">
                      <h4 className="font-semibold text-white text-sm">{itin.title}</h4>
                      <span className="text-oxide-light font-mono text-xs whitespace-nowrap tabular-nums">
                        {itin.days}
                      </span>
                    </div>
                    <p className="text-stone-400 text-xs">{itin.suggestedVehicle}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
