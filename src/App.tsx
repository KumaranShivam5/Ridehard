import React, { useState, useEffect } from 'react';
import { Calendar, AlertCircle } from 'lucide-react';
import { auth, triggerGoogleLogin, isFirebaseReal } from './lib/firebase.ts';
import { Vehicle, Booking, JournalEntry, RiderLog, Itinerary } from './types.ts';
import { HERO_IMAGE } from './constants.ts';

import Header from './components/Header.tsx';
import StatsArmor from './components/StatsArmor.tsx';
import FleetGrid from './components/FleetGrid.tsx';
import BookingForm from './components/BookingForm.tsx';
import ReportsJournal from './components/ReportsJournal.tsx';
import InstagramGrid from './components/InstagramGrid.tsx';
import SurvivorLogs from './components/SurvivorLogs.tsx';
import AdminPanel from './components/AdminPanel.tsx';
import ItinerariesList from './components/ItinerariesList.tsx';
import ItineraryView from './components/ItineraryView.tsx';
import VerifyBookingModal from './components/VerifyBookingModal.tsx';

export default function App() {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [reports, setReports] = useState<JournalEntry[]>([]);
  const [logs, setLogs] = useState<RiderLog[]>([]);
  const [itineraries, setItineraries] = useState<Itinerary[]>([]);

  const [activeView, setView] = useState<'client' | 'admin'>('client');
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [selectedItinerary, setSelectedItinerary] = useState<Itinerary | null>(null);
  const [isVerifyOpen, setIsVerifyOpen] = useState<boolean>(false);

  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [filterActive, setFilterActive] = useState<boolean>(false);
  const [plannerError, setPlannerError] = useState<string>('');

  const [suggestedItin, setSuggestedItin] = useState<Partial<Itinerary> | null>(null);
  const [suggestingItin, setSuggestingItin] = useState(false);

  const filteredVehicles = React.useMemo(() => {
    if (!filterActive || !startDate || !endDate) {
      return vehicles;
    }

    const getDatesInRange = (startStr: string, endStr: string): string[] => {
      const datesList: string[] = [];
      const start = new Date(startStr);
      const end = new Date(endStr);
      if (isNaN(start.getTime()) || isNaN(end.getTime()) || start > end) {
        return [];
      }
      const current = new Date(start);
      while (current <= end) {
        datesList.push(current.toISOString().split('T')[0]);
        current.setDate(current.getDate() + 1);
      }
      return datesList;
    };

    const requestedDates = getDatesInRange(startDate, endDate);
    if (requestedDates.length === 0) return vehicles;

    return vehicles.filter((vehicle) => {
      const blocked = vehicle.blockedDates || [];
      return !requestedDates.some((reqDate) => blocked.includes(reqDate));
    });
  }, [vehicles, startDate, endDate, filterActive]);

  const reloadData = async () => {
    try {
      const [vRes, bRes, rRes, lRes, iRes] = await Promise.all([
        fetch('/api/vehicles').then((r) => r.json()),
        fetch('/api/bookings').then((r) => r.json()),
        fetch('/api/journals').then((r) => r.json()),
        fetch('/api/rider_logs').then((r) => r.json()),
        fetch('/api/itineraries').then((r) => r.json()),
      ]);

      setVehicles(vRes);
      setBookings(bRes);
      setReports(rRes);
      setLogs(lRes);
      setItineraries(iRes);
    } catch (err) {
      console.error('[RideHard App] Failure fetching backend manifests:', err);
    }
  };

  useEffect(() => {
    reloadData();

    if (isFirebaseReal && auth) {
      return auth.onAuthStateChanged((user: any) => {
        if (user) {
          setCurrentUser(user);
          if (user.email === 'kumaranshivam57@gmail.com') {
            setView('admin');
          }
        } else {
          setCurrentUser(null);
          setView('client');
        }
      });
    }
  }, []);

  useEffect(() => {
    let title = 'RideHard | Motorcycle Rentals & Adventure Tours in Northeast India';
    let description =
      'Rent Royal Enfield Himalayans and rugged off-road motorcycles in Guwahati for Tawang, Meghalaya, and Arunachal Pradesh overland tours.';

    if (activeView === 'admin') {
      title = 'Fleet & Bookings Manager | RideHard';
      description = 'Manage rental inventory, reservations, and journal guides.';
    } else if (selectedVehicle) {
      title = `Rent ${selectedVehicle.name} in Guwahati | RideHard Fleet`;
      description = `Book the ${selectedVehicle.name} (${selectedVehicle.modelName}) with ${selectedVehicle.groundClearance}mm ground clearance and ${selectedVehicle.torqueRating}.`;
    } else if (selectedItinerary) {
      title = `${selectedItinerary.title} | RideHard Expeditions`;
      description = `Route brief and terrain notes for ${selectedItinerary.title} (${selectedItinerary.days}).`;
    }

    document.title = title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', description);
    }
  }, [activeView, selectedVehicle, selectedItinerary]);

  const handleLogin = async () => {
    try {
      const user = await triggerGoogleLogin();
      if (user) {
        setCurrentUser(user);
        if (user.email === 'kumaranshivam57@gmail.com') {
          setView('admin');
        }
      }
    } catch (err) {
      console.error('Sign in failed:', err);
    }
  };

  const handleLogout = async () => {
    if (isFirebaseReal && auth) {
      await auth.signOut();
    }
    setCurrentUser(null);
    setView('client');
  };

  const handleBookingSubmit = async (bookingData: Partial<Booking>): Promise<Booking | null> => {
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bookingData),
      });
      if (res.ok) {
        const newBooking = await res.json();
        reloadData();
        return newBooking;
      }
      return null;
    } catch (err) {
      console.error(err);
      return null;
    }
  };

  const handleAddVehicle = async (bikeData: Partial<Vehicle>): Promise<Vehicle | null> => {
    try {
      const res = await fetch('/api/vehicles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bikeData),
      });
      if (res.ok) {
        const added = await res.json();
        reloadData();
        return added;
      }
      return null;
    } catch (err) {
      console.error(err);
      return null;
    }
  };

  const handleUpdateVehicle = async (id: string, updates: Partial<Vehicle>): Promise<Vehicle | null> => {
    try {
      const res = await fetch(`/api/vehicles/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (res.ok) {
        const updated = await res.json();
        reloadData();
        return updated;
      }
      return null;
    } catch (err) {
      console.error(err);
      return null;
    }
  };

  const handleAddReport = async (reportData: Partial<JournalEntry>): Promise<JournalEntry | null> => {
    try {
      const res = await fetch('/api/journals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reportData),
      });
      if (res.ok) {
        const added = await res.json();
        reloadData();
        return added;
      }
      return null;
    } catch (err) {
      console.error(err);
      return null;
    }
  };

  const handleConfirmBooking = async (bookingId: string): Promise<any> => {
    try {
      const res = await fetch('/api/admin/confirm-booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookingId }),
      });
      if (res.ok) {
        const data = await res.json();
        reloadData();
        return data;
      }
      return null;
    } catch (err) {
      console.error(err);
      return null;
    }
  };

  const handleAddRiderLog = async (logData: Partial<RiderLog>): Promise<RiderLog | null> => {
    try {
      const res = await fetch('/api/rider_logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(logData),
      });
      if (res.ok) {
        const added = await res.json();
        reloadData();
        return added;
      }
      return null;
    } catch (err) {
      console.error(err);
      return null;
    }
  };

  const handleGenerateItinerary = async (destination: string, days: number): Promise<any> => {
    try {
      const res = await fetch('/api/gemini/generate-itinerary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ destination, days }),
      });
      if (res.ok) {
        return await res.json();
      }
      return null;
    } catch (err) {
      console.error(err);
      return null;
    }
  };

  const handleSaveItinerary = async (itinData: Partial<Itinerary>): Promise<Itinerary | null> => {
    try {
      const res = await fetch('/api/itineraries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(itinData),
      });
      if (res.ok) {
        const added = await res.json();
        reloadData();
        return added;
      }
      return null;
    } catch (err) {
      console.error(err);
      return null;
    }
  };

  const calculateDays = (start: string, end: string) => {
    const s = new Date(start);
    const e = new Date(end);
    const diffTime = Math.abs(e.getTime() - s.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  };

  const triggerAutoSuggestRoute = async () => {
    if (!startDate || !endDate) return;
    setPlannerError('');
    setSuggestingItin(true);
    setSuggestedItin(null);
    const days = calculateDays(startDate, endDate);

    const dest = 'Northeast India (Arunachal/Meghalaya)';
    try {
      const res = await handleGenerateItinerary(dest, days);
      if (res) {
        setSuggestedItin(res);
      }
    } catch (err) {
      console.error(err);
      setPlannerError('Could not draft an itinerary right now. Please try again.');
    } finally {
      setSuggestingItin(false);
    }
  };

  const handlePopulateDemo = async (): Promise<boolean> => {
    try {
      const res = await fetch('/api/admin/populate-demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      if (res.ok) {
        await reloadData();
        return true;
      }
      return false;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  return (
    <div
      className="min-h-screen bg-[#F4F1EA] text-[#141516] flex flex-col font-sans w-full max-w-[100vw] overflow-x-hidden"
      id="app-viewport"
    >
      <Header
        currentUser={currentUser}
        onLogin={handleLogin}
        onLogout={handleLogout}
        activeView={activeView}
        setView={setView}
        onVerifyBooking={() => setIsVerifyOpen(true)}
      />

      {activeView === 'admin' ? (
        <AdminPanel
          vehicles={vehicles}
          bookings={bookings}
          reports={reports}
          itineraries={itineraries}
          onAddVehicle={handleAddVehicle}
          onUpdateVehicle={handleUpdateVehicle}
          onAddReport={handleAddReport}
          onConfirmBooking={handleConfirmBooking}
          onPopulateDemo={handlePopulateDemo}
          onGenerateItinerary={handleGenerateItinerary}
          onSaveItinerary={handleSaveItinerary}
        />
      ) : (
        <main className="flex-grow">
          {/* Hero Section */}
          <section
            className="relative w-full overflow-hidden bg-[#141516] text-stone-100 border-b border-stone-800 flex flex-col justify-center min-h-[76vh] py-20"
            id="tour-hero-header"
          >
            <div className="absolute inset-0 w-full h-full z-0">
              <img
                src={HERO_IMAGE}
                alt="Motorcyclist crossing a Himalayan river in Northeast India"
                className="w-full h-full object-cover object-center"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#141516]/90 via-[#141516]/65 to-[#141516]/30" />
            </div>

            <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="max-w-2xl space-y-5">
                <p className="text-xs font-medium tracking-wider uppercase text-oxide-light">
                  Guwahati · Shillong · Ziro · Tawang
                </p>

                <h1
                  className="font-bold tracking-tight uppercase text-white font-display leading-[0.95]"
                  style={{ fontSize: 'clamp(2.75rem, 6vw, 4.75rem)' }}
                >
                  Ride the High Passes of Northeast India
                </h1>

                <p className="text-base text-stone-200 leading-relaxed font-sans max-w-xl">
                  Expedition-prepped Royal Enfield motorcycles for self-guided and supported overland circuits out of Guwahati—complete with border permits and altitude tuning.
                </p>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      const el = document.getElementById('plan-touring-window');
                      if (el) el.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="bg-oxide text-white hover:bg-oxide-dark transition-colors py-3.5 px-7 font-semibold text-xs uppercase tracking-wider cursor-pointer inline-flex items-center min-h-[48px]"
                  >
                    Check Availability
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Touring Window Planner */}
          <section
            id="plan-touring-window"
            className="w-full bg-[#F4F1EA] text-[#141516] border-b border-stone-300 py-14 px-4 sm:px-6 lg:px-8"
          >
            <div className="max-w-7xl mx-auto">
              <div className="border-b border-stone-300 pb-5 mb-8">
                <h2 className="text-2xl md:text-3xl font-bold font-display text-stone-900 tracking-tight uppercase">
                  Plan Your Travel Dates
                </h2>
                <p className="text-sm text-stone-600 font-sans mt-1">
                  Select your pickup and return dates to check real-time bike availability or draft a route.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                <div className="lg:col-span-8 bg-white border border-stone-300 p-6 space-y-5 flex flex-col justify-between">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 font-sans">
                    <div>
                      <label
                        htmlFor="planner-start-date"
                        className="block text-xs font-semibold text-stone-700 mb-2"
                      >
                        Pickup Date
                      </label>
                      <div className="relative">
                        <Calendar
                          size={15}
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-500 pointer-events-none"
                        />
                        <input
                          id="planner-start-date"
                          type="date"
                          min="2026-05-25"
                          value={startDate}
                          onChange={(e) => {
                            setStartDate(e.target.value);
                            setFilterActive(true);
                            setPlannerError('');
                          }}
                          className="w-full bg-white border border-stone-300 focus:border-stone-900 text-stone-900 pl-10 pr-3 py-2.5 text-xs font-mono outline-none min-h-[44px]"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="planner-end-date"
                        className="block text-xs font-semibold text-stone-700 mb-2"
                      >
                        Return Date
                      </label>
                      <div className="relative">
                        <Calendar
                          size={15}
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-500 pointer-events-none"
                        />
                        <input
                          id="planner-end-date"
                          type="date"
                          min={startDate || '2026-05-25'}
                          value={endDate}
                          onChange={(e) => {
                            setEndDate(e.target.value);
                            setFilterActive(true);
                            setPlannerError('');
                          }}
                          className="w-full bg-white border border-stone-300 focus:border-stone-900 text-stone-900 pl-10 pr-3 py-2.5 text-xs font-mono outline-none min-h-[44px]"
                        />
                      </div>
                    </div>
                  </div>

                  {plannerError && (
                    <div className="flex items-center gap-2 text-xs text-red-700 bg-red-50 border border-red-300 px-3 py-2.5 font-medium">
                      <AlertCircle size={14} className="shrink-0" />
                      <span>{plannerError}</span>
                    </div>
                  )}

                  <div className="pt-1 flex flex-col sm:flex-row gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        if (startDate && endDate) {
                          setPlannerError('');
                          setFilterActive(true);
                          const el = document.getElementById('fleet-grid');
                          if (el) el.scrollIntoView({ behavior: 'smooth' });
                        } else {
                          setPlannerError('Please select both a pickup and return date.');
                        }
                      }}
                      className="flex-1 bg-oxide text-white hover:bg-oxide-dark transition-colors py-3 px-4 font-semibold text-xs cursor-pointer min-h-[44px] whitespace-nowrap"
                    >
                      Show Available Bikes
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (startDate && endDate) {
                          triggerAutoSuggestRoute();
                        } else {
                          setPlannerError('Select pickup and return dates to generate a route suggestion.');
                        }
                      }}
                      disabled={suggestingItin}
                      className="flex-1 bg-[#141516] text-white disabled:opacity-70 hover:bg-stone-800 transition-colors py-3 px-4 font-semibold text-xs cursor-pointer min-h-[44px] whitespace-nowrap"
                    >
                      {suggestingItin ? 'Drafting route...' : 'Suggest Route'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setStartDate('');
                        setEndDate('');
                        setFilterActive(false);
                        setPlannerError('');
                      }}
                      className="bg-transparent hover:bg-stone-100 text-stone-700 border border-stone-300 py-3 px-4 font-semibold text-xs cursor-pointer transition-colors min-h-[44px] whitespace-nowrap"
                    >
                      Reset
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-4 flex">
                  {suggestedItin ? (
                    <div className="bg-white border border-stone-300 p-6 w-full flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-center border-b border-stone-200 pb-2.5 mb-4">
                          <h3 className="text-oxide font-semibold text-xs uppercase tracking-wider">
                            Suggested Itinerary
                          </h3>
                          <button
                            type="button"
                            className="text-stone-500 hover:text-stone-900 cursor-pointer text-xs font-medium"
                            onClick={() => setSuggestedItin(null)}
                          >
                            Clear
                          </button>
                        </div>
                        <p className="font-display uppercase text-xl font-bold mb-2 text-stone-900">
                          {suggestedItin.title}
                        </p>
                        <dl className="text-xs space-y-1.5 text-stone-600">
                          <div className="flex justify-between">
                            <dt>Duration</dt>
                            <dd className="font-mono text-stone-900">{suggestedItin.days}</dd>
                          </div>
                          <div className="flex justify-between">
                            <dt>Recommended Bike</dt>
                            <dd className="font-medium text-stone-900">
                              {suggestedItin.suggestedVehicle}
                            </dd>
                          </div>
                        </dl>
                      </div>
                      <button
                        type="button"
                        className="bg-[#141516] text-white hover:bg-oxide transition-colors font-semibold text-xs w-full py-3 mt-5 min-h-[44px] cursor-pointer"
                        onClick={() => {
                          const itin: Itinerary = {
                            id: `TEMP-${Date.now()}`,
                            title: suggestedItin.title || 'Custom Northeast Circuit',
                            days: suggestedItin.days || '-',
                            thingsToDo: suggestedItin.thingsToDo || [],
                            suggestedVehicle: suggestedItin.suggestedVehicle || 'Himalayan 450',
                            bestTimeToVisit: suggestedItin.bestTimeToVisit || '-',
                            typicalWeather: suggestedItin.typicalWeather || '-',
                            mapImageUrl: suggestedItin.mapImageUrl || HERO_IMAGE,
                            createdAt: new Date().toISOString(),
                          };
                          setSelectedItinerary(itin);
                        }}
                      >
                        View Route Details
                      </button>
                    </div>
                  ) : (
                    <div className="bg-[#1C1E20] text-stone-200 border border-stone-800 p-6 w-full flex flex-col justify-between">
                      <div>
                        <h3 className="text-white font-semibold text-sm mb-2">
                          Route &amp; Permit Dispatch
                        </h3>
                        <p className="text-xs text-stone-400 leading-relaxed mb-3">
                          All trips start and finish at our Guwahati hub on G.S. Road. Helmets, luggage mounts, and emergency toolkits are included with every rental.
                        </p>
                        <p className="text-xs text-stone-400 leading-relaxed">
                          Enter your dates to filter available motorcycles or generate a day-by-day circuit plan.
                        </p>
                      </div>
                      <p className="border-t border-stone-800 pt-3 mt-4 text-xs text-stone-400 font-mono">
                        Guwahati Hub · Assam
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>

          <FleetGrid
            vehicles={filteredVehicles}
            onBookVehicle={(bike) => setSelectedVehicle(bike)}
            startDate={startDate}
            endDate={endDate}
            filterActive={filterActive}
            onClearFilter={() => {
              setStartDate('');
              setEndDate('');
              setFilterActive(false);
            }}
          />

          <ItinerariesList
            itineraries={itineraries}
            onSelectItinerary={(itin) => setSelectedItinerary(itin)}
          />

          <StatsArmor />

          <ReportsJournal reports={reports} />

          <InstagramGrid />

          <SurvivorLogs logs={logs} onSubmitLog={handleAddRiderLog} />

          {selectedVehicle && (
            <BookingForm
              vehicle={selectedVehicle}
              onClose={() => setSelectedVehicle(null)}
              onSubmitBooking={handleBookingSubmit}
            />
          )}

          {selectedItinerary && (
            <ItineraryView
              itinerary={selectedItinerary}
              onClose={() => setSelectedItinerary(null)}
              onBookNow={() => {
                setSelectedItinerary(null);
                const el = document.getElementById('plan-touring-window');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
            />
          )}

          {isVerifyOpen && (
            <VerifyBookingModal bookings={bookings} onClose={() => setIsVerifyOpen(false)} />
          )}
        </main>
      )}

      {/* Quiet Editorial Footer */}
      <footer className="bg-[#141516] text-stone-300 border-t border-stone-800 py-12 px-4 sm:px-6 lg:px-8 mt-auto text-xs">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b border-stone-800 pb-8">
          <div>
            <p className="font-bold text-white text-xl font-display uppercase tracking-tight mb-1">
              RideHard
            </p>
            <p className="text-stone-400 leading-relaxed max-w-md">
              Motorcycle rentals and overland expedition support across Assam, Meghalaya, and Arunachal Pradesh. G.S. Road, Guwahati 781005.
            </p>
          </div>
          <div className="font-mono text-xs text-stone-300 space-y-1.5 md:text-right tabular-nums">
            <p>+91 990 0011 223</p>
            <p>info@ridehard.in</p>
          </div>
        </div>
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-stone-500 text-xs pt-6">
          <p>© 2026 RideHard Tours &amp; Rentals.</p>
          <p>Valid driver&apos;s license and regional border permits required for all riders.</p>
        </div>
      </footer>
    </div>
  );
}
