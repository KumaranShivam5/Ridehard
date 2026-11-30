import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  db,
  isFirebaseReal,
  handleFirestoreError,
  OperationType,
} from './firebase.ts';
import { Vehicle, Booking, JournalEntry, RiderLog, Itinerary } from '../types.ts';
import { HERO_IMAGE, SELA_PASS_IMAGE } from '../constants.ts';

function getDatesInRange(startStr: string, endStr: string): string[] {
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
}

export const DEFAULT_VEHICLES: Vehicle[] = [
  {
    id: 'enfield-himalayan-450-01',
    name: 'Gravel Conqueror',
    modelName: 'Himalayan 450',
    groundClearance: 230,
    torqueRating: '40 Nm @ 5500 RPM (Altitude Tuned)',
    crashGuardSetup:
      'Full perimeter high-tensile steel crash cage, anodized aluminum engine skid plate, reinforced handguards',
    dailyRate: 2800,
    imageUrl: '',
    blockedDates: ['2026-06-12', '2026-06-13', '2026-06-14'],
    status: 'Active',
  },
  {
    id: 'enfield-scram-411-02',
    name: 'Mud Trooper',
    modelName: 'Scram 411',
    groundClearance: 200,
    torqueRating: '32 Nm @ 4250 RPM',
    crashGuardSetup:
      'Compact steel frame bars, heavy-gauge aluminum engine belly guard, double-rail panniers',
    dailyRate: 2200,
    imageUrl: '',
    blockedDates: ['2026-06-25'],
    status: 'Active',
  },
  {
    id: 'enfield-intercept-650-03',
    name: 'High-Pass Highwayman',
    modelName: 'Interceptor 650',
    groundClearance: 174,
    torqueRating: '52 Nm @ 5250 RPM (Steep Climb Mapping)',
    crashGuardSetup:
      'Double-cradle chassis guards, stainless steel headers, brush protectors',
    dailyRate: 3500,
    imageUrl: '',
    blockedDates: [],
    status: 'Active',
  },
  {
    id: 'enfield-himalayan-450-new',
    name: 'Tawang Trailblazer',
    modelName: 'Himalayan 450',
    groundClearance: 230,
    torqueRating: '40 Nm @ 5800 RPM (Switchback Tune)',
    crashGuardSetup:
      'Oversized bash plate, dual engine guards, handlebar risers, rear pannier racks',
    dailyRate: 3100,
    imageUrl: '',
    blockedDates: [],
    status: 'Active',
  },
  {
    id: 'enfield-hunter-350-maint',
    name: 'Urban Wanderer',
    modelName: 'Hunter 350',
    groundClearance: 150,
    torqueRating: '27 Nm @ 4000 RPM',
    crashGuardSetup: 'Standard frame protectors, brushed engine covers',
    dailyRate: 1800,
    imageUrl: '',
    blockedDates: [],
    status: 'Under Maintenance',
  },
  {
    id: 'enfield-scram-411-forest',
    name: 'Ziro Forest Ranger',
    modelName: 'Scram 411',
    groundClearance: 200,
    torqueRating: '32 Nm @ 4300 RPM (High Traction Setup)',
    crashGuardSetup:
      'Reinforced side frames, aluminum sump shield, knobby dual-sport tires',
    dailyRate: 2400,
    imageUrl: '',
    blockedDates: [],
    status: 'Active',
  },
  {
    id: 'scooter-activa-01',
    name: 'Guwahati City Glide',
    modelName: 'Honda Activa',
    groundClearance: 145,
    torqueRating: '9 Nm @ 5500 RPM',
    crashGuardSetup: 'Steel perimeter guard bumpers, front luggage hook',
    dailyRate: 800,
    imageUrl: '',
    blockedDates: [],
    status: 'Active',
  },
  {
    id: 'scooter-ntorq-01',
    name: 'Tawang Hill Spirit',
    modelName: 'TVS Ntorq',
    groundClearance: 155,
    torqueRating: '10.5 Nm @ 5500 RPM (Hill-Climb Tune)',
    crashGuardSetup: 'Body sliders, reinforced brake levers, floor-board lock',
    dailyRate: 1000,
    imageUrl: '',
    blockedDates: [],
    status: 'Active',
  },
];

export const DEFAULT_BOOKINGS: Booking[] = [
  {
    id: 'BK-774021',
    customerName: 'Vikram Singh',
    customerEmail: 'vikram.singh@expedition.org',
    customerPhone: '+91 98765 43210',
    vehicleId: 'enfield-himalayan-450-01',
    vehicleName: 'Gravel Conqueror (Himalayan 450)',
    startDate: '2026-06-12',
    endDate: '2026-06-14',
    totalCost: 8400,
    advancePaid: 840,
    balancePending: 7560,
    securityDeposit: 5000,
    status: 'Confirmed',
    paymentTxn: 'UPI-9928172901-SBIN',
    createdAt: '2026-06-01T10:00:00.000Z',
  },
  {
    id: 'BK-105582',
    customerName: 'Sarah Jenkins',
    customerEmail: 's.jenkins@rider-mail.com',
    customerPhone: '+44 7911 123456',
    vehicleId: 'enfield-scram-411-02',
    vehicleName: 'Mud Trooper (Scram 411)',
    startDate: '2026-06-25',
    endDate: '2026-06-25',
    totalCost: 2200,
    advancePaid: 220,
    balancePending: 1980,
    securityDeposit: 5000,
    status: 'Pending Verification',
    paymentTxn: 'TXN-BANK-REF881907',
    createdAt: '2026-06-02T08:00:00.000Z',
  },
];

export const DEFAULT_JOURNALS: JournalEntry[] = [
  {
    id: 'JN-889',
    title: 'Guide to Riding Sela Pass',
    territory: 'Guwahati - Sela Pass - Tawang',
    warning: 'Route Guides',
    excerpt:
      'Road conditions, seasonal weather windows, and high-altitude prep for crossing the 13,700 ft pass into Tawang.',
    bodyText:
      'Riding to Sela Pass (13,700 feet) begins in the plains of Guwahati, climbing steadily through the forests of Bhalukpong and the ridge town of Bomdila.\n\nMajor segments are paved, though approaching the summit brings sharp winds and afternoon fog. Starting your climb before 7:00 AM gives the clearest visibility.\n\nOur Himalayan 450 fleet is mapped for thin mountain air above 12,000 feet so throttle response stays predictable on steep switchbacks.',
    imageUrl: '',
    createdAt: '2026-05-31T09:12:00Z',
  },
  {
    id: 'JN-602',
    title: 'Choosing Between the Himalayan 450 and Scram 411',
    territory: 'Northeast Mountain Circuits',
    warning: 'Rider Advices',
    excerpt:
      'Comparing seat height, luggage capacity, and low-end torque across Arunachal gravel and Meghalaya hill roads.',
    bodyText:
      'Northeast India offers everything from smooth state highways to monsoon-rutted valley tracks.\n\n1. Royal Enfield Himalayan 450: Best for multi-day Arunachal expeditions with heavy panniers and river crossings.\n\n2. Royal Enfield Scram 411: Lighter with a lower seat height, ideal for tight Khasi Hills switchbacks and solo touring.',
    imageUrl: '',
    createdAt: '2026-05-30T17:40:00Z',
  },
];

export const DEFAULT_RIDER_LOGS: RiderLog[] = [
  {
    id: 'L-201',
    riderName: 'Vikram Singh',
    route: 'Arunachal Tawang Circuit',
    feedback:
      'The Himalayan 450 I rented from RideHard was in spotless mechanical condition. Engine mapping made climbing Sela Pass effortless, and they handled my Arunachal ILP paperwork before pickup.',
    rating: 5,
    date: 'April 2026',
  },
  {
    id: 'L-102',
    riderName: 'Elena Rostova',
    route: 'Meghalaya Valley Loop',
    feedback:
      'Riding the Scram 411 through Cherrapunji in early monsoon rain was unforgettable. Luggage racks were rock solid and the Guwahati team walked us through every checkpoint.',
    rating: 5,
    date: 'May 2026',
  },
];

export const DEFAULT_ITINERARIES: Itinerary[] = [
  {
    id: 'ITIN-TAWANG-7D',
    title: 'Tawang Monastic High-Altitude Trail',
    days: '7 Days / 6 Nights',
    mapImageUrl: SELA_PASS_IMAGE,
    thingsToDo: [
      'Cross Sela Pass at 13,700 ft above sea level',
      'Visit Tawang Monastery and Madhuri Lake',
      'Ride pine-lined valley roads through Dirang and Bomdila',
    ],
    suggestedVehicle: 'Royal Enfield Himalayan 450',
    bestTimeToVisit: 'March – May, September – November',
    typicalWeather: 'Crisp mountain air, 0°C to 15°C at higher passes',
    createdAt: '2026-05-20T09:00:00.000Z',
  },
  {
    id: 'ITIN-MEGHALAYA-5D',
    title: 'Meghalaya Cloud & Gorge Circuit',
    days: '5 Days / 4 Nights',
    mapImageUrl: HERO_IMAGE,
    thingsToDo: [
      'Ride the Cherrapunji plateau switchbacks',
      'Trek to Nongriat living root bridges',
      'Follow the ridge road down to Dawki and Shnongpdeng',
    ],
    suggestedVehicle: 'Royal Enfield Scram 411',
    bestTimeToVisit: 'October – April',
    typicalWeather: 'Cool mornings, misty valleys, 10°C to 22°C',
    createdAt: '2026-05-21T09:00:00.000Z',
  },
];

async function seedIfEmpty<T extends { id: string }>(
  collectionName: string,
  defaults: T[]
): Promise<T[]> {
  if (!db) return defaults;
  try {
    const colRef = collection(db, collectionName);
    const snap = await getDocs(colRef);
    if (snap.empty) {
      for (const item of defaults) {
        await setDoc(doc(db, collectionName, item.id), item);
      }
      return defaults;
    }
    return snap.docs.map((d) => ({ ...d.data(), id: d.id } as T));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, collectionName);
    return defaults;
  }
}

export async function fetchAllData() {
  if (isFirebaseReal && db) {
    const [vehicles, bookings, reports, logs, itineraries] = await Promise.all([
      seedIfEmpty<Vehicle>('vehicles', DEFAULT_VEHICLES),
      seedIfEmpty<Booking>('bookings', DEFAULT_BOOKINGS),
      seedIfEmpty<JournalEntry>('journals', DEFAULT_JOURNALS),
      seedIfEmpty<RiderLog>('rider_logs', DEFAULT_RIDER_LOGS),
      seedIfEmpty<Itinerary>('itineraries', DEFAULT_ITINERARIES),
    ]);

    bookings.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    reports.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return { vehicles, bookings, reports, logs, itineraries };
  }

  // Fallback for non-Firebase local Express dev server
  const [vehicles, bookings, reports, logs, itineraries] = await Promise.all([
    fetch('/api/vehicles').then((r) => r.json()),
    fetch('/api/bookings').then((r) => r.json()),
    fetch('/api/journals').then((r) => r.json()),
    fetch('/api/rider_logs').then((r) => r.json()),
    fetch('/api/itineraries').then((r) => r.json()),
  ]);
  return { vehicles, bookings, reports, logs, itineraries };
}

export async function createBooking(bookingData: Partial<Booking>): Promise<Booking | null> {
  if (isFirebaseReal && db) {
    if (
      !bookingData.customerName ||
      !bookingData.customerPhone ||
      !bookingData.vehicleId ||
      !bookingData.startDate ||
      !bookingData.endDate ||
      !bookingData.totalCost
    ) {
      throw new Error('Missing required booking contact details or dates.');
    }

    // Check overlap directly in Firestore
    try {
      const vSnap = await getDoc(doc(db, 'vehicles', bookingData.vehicleId));
      if (vSnap.exists()) {
        const vehicle = vSnap.data() as Vehicle;
        const requestedDates = getDatesInRange(bookingData.startDate, bookingData.endDate);
        const hasOverlap = requestedDates.some((d) => (vehicle.blockedDates || []).includes(d));
        if (hasOverlap) {
          throw new Error('This motorcycle is already reserved for one or more selected dates.');
        }
      }
    } catch (error) {
      if (error instanceof Error && error.message.includes('already reserved')) {
        throw error;
      }
      handleFirestoreError(error, OperationType.GET, `vehicles/${bookingData.vehicleId}`);
    }

    const newBooking: Booking = {
      id: `BK-${Math.floor(100000 + Math.random() * 900000)}`,
      customerName: bookingData.customerName.trim().slice(0, 128),
      ...(bookingData.customerEmail
        ? { customerEmail: bookingData.customerEmail.trim().slice(0, 128) }
        : {}),
      customerPhone: bookingData.customerPhone.trim().slice(0, 32),
      vehicleId: bookingData.vehicleId,
      vehicleName: (bookingData.vehicleName || 'Royal Enfield').slice(0, 200),
      startDate: bookingData.startDate,
      endDate: bookingData.endDate,
      totalCost: Math.round(Number(bookingData.totalCost)),
      advancePaid: Math.round(Number(bookingData.advancePaid || 0)),
      balancePending: Math.round(Number(bookingData.balancePending || 0)),
      securityDeposit: Math.round(Number(bookingData.securityDeposit || 5000)),
      status: 'Pending Verification',
      paymentTxn: (bookingData.paymentTxn || 'UPI-PENDING').trim().slice(0, 128),
      createdAt: new Date().toISOString(),
    };

    try {
      await setDoc(doc(db, 'bookings', newBooking.id), newBooking);
      return newBooking;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `bookings/${newBooking.id}`);
      return null;
    }
  }

  const res = await fetch('/api/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(bookingData),
  });
  return res.ok ? await res.json() : null;
}

export async function confirmBookingAndLockDates(bookingId: string): Promise<any> {
  if (isFirebaseReal && db) {
    let booking: Booking | null = null;
    try {
      const bSnap = await getDoc(doc(db, 'bookings', bookingId));
      if (!bSnap.exists()) {
        throw new Error('Booking record not found.');
      }
      booking = { ...bSnap.data(), id: bSnap.id } as Booking;
    } catch (error) {
      if (error instanceof Error && error.message === 'Booking record not found.') throw error;
      handleFirestoreError(error, OperationType.GET, `bookings/${bookingId}`);
    }

    if (!booking) return null;
    if (booking.status === 'Confirmed') {
      return { success: true, booking };
    }

    const requestedDates = getDatesInRange(booking.startDate, booking.endDate);

    try {
      const vRef = doc(db, 'vehicles', booking.vehicleId);
      const vSnap = await getDoc(vRef);
      if (vSnap.exists()) {
        const vData = vSnap.data() as Vehicle;
        const uniqueDates = Array.from(
          new Set([...(vData.blockedDates || []), ...requestedDates])
        ).slice(0, 365);
        await updateDoc(vRef, { blockedDates: uniqueDates });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `vehicles/${booking.vehicleId}`);
    }

    const updatedBooking: Booking = {
      ...booking,
      status: 'Confirmed',
      verificationLogs: {
        verifiedAt: new Date().toISOString(),
        verifiedBy: 'Operations Console',
        emailSent: true,
        smsSent: true,
        sentLogs: [
          `Dates locked for ${booking.vehicleName}: ${booking.startDate} to ${booking.endDate}.`,
          `Confirmed UPI transaction reference: ${booking.paymentTxn}.`,
          `Pickup scheduled at Guwahati G.S. Road hub for ${booking.customerName}.`,
        ],
      },
    };

    try {
      await setDoc(doc(db, 'bookings', booking.id), updatedBooking);
      return { success: true, booking: updatedBooking, locksAdded: requestedDates };
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `bookings/${booking.id}`);
      return null;
    }
  }

  const res = await fetch('/api/admin/confirm-booking', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ bookingId }),
  });
  return res.ok ? await res.json() : null;
}

export async function createVehicle(bikeData: Partial<Vehicle>): Promise<Vehicle | null> {
  if (isFirebaseReal && db) {
    const safeImageUrl =
      bikeData.imageUrl && bikeData.imageUrl.length <= 1024 ? bikeData.imageUrl : '';
    const newVehicle: Vehicle = {
      id: `enfield-custom-${Date.now()}`,
      name: (bikeData.name || 'Custom Bike').trim().slice(0, 200),
      modelName: (bikeData.modelName || 'Himalayan 450').trim().slice(0, 200),
      groundClearance: Math.min(1000, Math.max(0, Math.round(Number(bikeData.groundClearance) || 200))),
      torqueRating: (bikeData.torqueRating || 'Altitude Tuned').trim().slice(0, 100),
      crashGuardSetup: (bikeData.crashGuardSetup || 'Perimeter crash guards').trim().slice(0, 500),
      dailyRate: Math.min(100000, Math.max(1, Math.round(Number(bikeData.dailyRate) || 2500))),
      imageUrl: safeImageUrl,
      blockedDates: [],
      status: bikeData.status || 'Active',
    };

    try {
      await setDoc(doc(db, 'vehicles', newVehicle.id), newVehicle);
      return newVehicle;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `vehicles/${newVehicle.id}`);
      return null;
    }
  }

  const res = await fetch('/api/vehicles', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(bikeData),
  });
  return res.ok ? await res.json() : null;
}

export async function patchVehicle(id: string, updates: Partial<Vehicle>): Promise<Vehicle | null> {
  if (isFirebaseReal && db) {
    try {
      const vRef = doc(db, 'vehicles', id);
      const snap = await getDoc(vRef);
      if (!snap.exists()) return null;
      const merged = { ...snap.data(), ...updates, id } as Vehicle;
      if (merged.imageUrl && merged.imageUrl.length > 1024) {
        merged.imageUrl = '';
      }
      await setDoc(vRef, merged);
      return merged;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `vehicles/${id}`);
      return null;
    }
  }

  const res = await fetch(`/api/vehicles/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  });
  return res.ok ? await res.json() : null;
}

export async function createJournal(reportData: Partial<JournalEntry>): Promise<JournalEntry | null> {
  if (isFirebaseReal && db) {
    const safeImageUrl =
      reportData.imageUrl && reportData.imageUrl.length <= 1024 ? reportData.imageUrl : '';
    const newEntry: JournalEntry = {
      id: `JN-${Math.floor(100 + Math.random() * 900)}`,
      title: (reportData.title || '').trim().slice(0, 200),
      territory: (reportData.territory || '').trim().slice(0, 100),
      warning: (reportData.warning || 'Travel Logs').trim().slice(0, 100),
      excerpt: (reportData.excerpt || (reportData.bodyText || '').slice(0, 150)).slice(0, 500),
      bodyText: (reportData.bodyText || '').slice(0, 10000),
      imageUrl: safeImageUrl,
      createdAt: new Date().toISOString(),
    };

    try {
      await setDoc(doc(db, 'journals', newEntry.id), newEntry);
      return newEntry;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `journals/${newEntry.id}`);
      return null;
    }
  }

  const res = await fetch('/api/journals', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(reportData),
  });
  return res.ok ? await res.json() : null;
}

export async function createRiderLog(logData: Partial<RiderLog>): Promise<RiderLog | null> {
  if (isFirebaseReal && db) {
    const newLog: RiderLog = {
      id: `L-${Date.now()}`,
      riderName: (logData.riderName || 'Rider').trim().slice(0, 100),
      route: (logData.route || 'Northeast Loop').trim().slice(0, 100),
      feedback: (logData.feedback || '').trim().slice(0, 2000),
      rating: Math.min(5, Math.max(1, Math.round(Number(logData.rating) || 5))),
      date: new Date()
        .toLocaleString('en-US', { month: 'long', year: 'numeric' })
        .slice(0, 32),
    };

    try {
      await setDoc(doc(db, 'rider_logs', newLog.id), newLog);
      return newLog;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `rider_logs/${newLog.id}`);
      return null;
    }
  }

  const res = await fetch('/api/rider_logs', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(logData),
  });
  return res.ok ? await res.json() : null;
}

export async function createItinerary(itinData: Partial<Itinerary>): Promise<Itinerary | null> {
  if (isFirebaseReal && db) {
    const newItin: Itinerary = {
      id: `ITIN-${Date.now()}`,
      title: (itinData.title || 'Northeast Circuit').trim(),
      days: itinData.days || '5 Days',
      mapImageUrl: itinData.mapImageUrl || SELA_PASS_IMAGE,
      thingsToDo: Array.isArray(itinData.thingsToDo) ? itinData.thingsToDo : [],
      suggestedVehicle: itinData.suggestedVehicle || 'Royal Enfield Himalayan 450',
      bestTimeToVisit: itinData.bestTimeToVisit || 'October – May',
      typicalWeather: itinData.typicalWeather || 'Cool mountain weather',
      createdAt: new Date().toISOString(),
    };

    try {
      await setDoc(doc(db, 'itineraries', newItin.id), newItin);
      return newItin;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `itineraries/${newItin.id}`);
      return null;
    }
  }

  const res = await fetch('/api/itineraries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(itinData),
  });
  return res.ok ? await res.json() : null;
}

export async function resetDemoFleet(): Promise<boolean> {
  if (isFirebaseReal && db) {
    try {
      for (const bike of DEFAULT_VEHICLES) {
        await setDoc(doc(db, 'vehicles', bike.id), bike);
      }
      return true;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'vehicles');
      return false;
    }
  }

  const res = await fetch('/api/admin/populate-demo', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  });
  return res.ok;
}

function buildLocalCircuitDraft(destination: string, days: number): Partial<Itinerary> {
  const destLower = destination.toLowerCase();
  const isMeghalaya = destLower.includes('meghalaya') || destLower.includes('shillong');
  const isZiro = destLower.includes('ziro');

  if (isMeghalaya) {
    return {
      title: `${destination} — ${days}-Day Khasi & Jaintia Loop`,
      days: `${days} Days / ${Math.max(1, days - 1)} Nights`,
      suggestedVehicle: days >= 5 ? 'Royal Enfield Himalayan 450' : 'Royal Enfield Scram 411',
      bestTimeToVisit: 'October – April',
      typicalWeather: 'Pleasant days (14°C–22°C), morning valley mist, sudden hill showers.',
      mapImageUrl: HERO_IMAGE,
      thingsToDo: [
        'Ride out of Guwahati along Umiam Lake toward Shillong',
        'Explore Sohra (Cherrapunji) cliff roads and waterfalls',
        'Descend to Dawki and Shnongpdeng river banks',
        'Cross Laitlum Canyon ridge trails before returning to Guwahati',
      ],
    };
  }

  if (isZiro) {
    return {
      title: `${destination} — ${days}-Day Pine Valley Circuit`,
      days: `${days} Days / ${Math.max(1, days - 1)} Nights`,
      suggestedVehicle: 'Royal Enfield Himalayan 450',
      bestTimeToVisit: 'March – May, September – November',
      typicalWeather: 'Mild valley temperatures (10°C–20°C), cool evenings.',
      mapImageUrl: SELA_PASS_IMAGE,
      thingsToDo: [
        'Depart Guwahati north toward Tezpur and Banderdewa entry gate',
        'Climb pine-forested switchbacks into Ziro Valley',
        'Visit Apatani heritage villages and high bamboo ridges',
        'Return via Majuli river island ferry or Harmutty highway',
      ],
    };
  }

  return {
    title: `${destination} — ${days}-Day Overland Circuit`,
    days: `${days} Days / ${Math.max(1, days - 1)} Nights`,
    suggestedVehicle: days >= 6 ? 'Royal Enfield Himalayan 450' : 'Royal Enfield Scram 411',
    bestTimeToVisit: 'March – May, October – November',
    typicalWeather: 'Warm Assam plains transitioning to crisp 2°C–14°C alpine passes.',
    mapImageUrl: SELA_PASS_IMAGE,
    thingsToDo: [
      'Morning pickup from Guwahati G.S. Road hub and ride to Bhalukpong',
      'Ascend through Bomdila and Dirang valley orchards',
      'Cross Sela Pass (13,700 ft) and descend toward Tawang',
      'Visit Bum La / Madhuri Lake high-altitude circuit with ILP check',
    ],
  };
}

export async function generateOrDraftItinerary(
  destination: string,
  days: number
): Promise<Partial<Itinerary>> {
  // Use live Gemini backend route when Express server is available; fall back cleanly on static hosts (GitHub Pages)
  try {
    const res = await fetch('/api/gemini/generate-itinerary', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ destination, days }),
    });
    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.includes('application/json')) {
      const data = await res.json();
      if (data && data.title) {
        return data;
      }
    }
  } catch {
    // Static deployment (no Express server) — fall back to local circuit builder
  }

  return buildLocalCircuitDraft(destination, days);
}
