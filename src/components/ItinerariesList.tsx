import React from 'react';
import { Itinerary } from '../types.ts';
import { ArrowRight } from 'lucide-react';
import { SELA_PASS_IMAGE } from '../constants.ts';

interface ItinerariesListProps {
  itineraries: Itinerary[];
  onSelectItinerary: (itin: Itinerary) => void;
}

export default function ItinerariesList({ itineraries, onSelectItinerary }: ItinerariesListProps) {
  const displayItineraries =
    itineraries.length > 0
      ? itineraries
      : [
          {
            id: 'default-itin-1',
            title: 'Tawang Monastic High-Altitude Circuit',
            days: '7 Days / 6 Nights',
            bestTimeToVisit: 'March to October',
            suggestedVehicle: 'Himalayan 450',
            typicalWeather: 'Chilly winds, possible snow, unpredictable rain.',
            mapImageUrl: SELA_PASS_IMAGE,
            thingsToDo: [
              'Conquer the icy Sela Pass (13,700 ft)',
              'Visit the historic Tawang Monastery',
              'Ride through misty pine-filled valleys in Bomdila',
            ],
            createdAt: new Date().toISOString(),
          },
        ];

  return (
    <section
      id="expeditions-list"
      className="bg-[#1C1E20] text-stone-100 py-20 px-4 sm:px-6 lg:px-8 border-b border-stone-800"
    >
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 pb-8 border-b border-stone-800 gap-6">
          <div>
            <p className="text-xs font-medium tracking-wider uppercase text-oxide-light mb-2">
              Curated Mountain Circuits
            </p>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-display font-bold uppercase tracking-tight text-white">
              Northeast Expeditions
            </h2>
          </div>
          <p className="text-stone-400 font-sans text-sm max-w-md leading-relaxed">
            Field-tested overland routes across Arunachal Pradesh, Meghalaya, and Assam with seasonal windows and recommended bikes.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayItineraries.map((itin) => (
            <button
              type="button"
              key={itin.id}
              onClick={() => onSelectItinerary(itin)}
              className="bg-[#141516] border border-stone-800 flex flex-col text-left hover:border-stone-600 transition-colors cursor-pointer group"
            >
              <div className="aspect-[16/10] w-full relative overflow-hidden bg-stone-900 border-b border-stone-800">
                <img
                  src={
                    itin.mapImageUrl && !itin.mapImageUrl.includes('unsplash.com')
                      ? itin.mapImageUrl
                      : SELA_PASS_IMAGE
                  }
                  alt={`${itin.title} overland route terrain`}
                  loading="lazy"
                  onError={(e) => {
                    if (e.currentTarget.src !== SELA_PASS_IMAGE) {
                      e.currentTarget.src = SELA_PASS_IMAGE;
                    }
                  }}
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                  referrerPolicy="no-referrer"
                />
              </div>

              <div className="p-6 flex-grow flex flex-col w-full">
                <div className="flex items-center gap-2 text-xs text-stone-400 mb-2 font-mono tabular-nums">
                  <span className="text-oxide-light font-medium">{itin.days}</span>
                  <span aria-hidden="true">·</span>
                  <span>{itin.bestTimeToVisit}</span>
                </div>

                <h3 className="text-xl font-bold text-white mb-4 group-hover:text-oxide-light transition-colors">
                  {itin.title}
                </h3>

                <dl className="border-t border-stone-800 pt-3 mb-6 mt-auto text-xs space-y-1.5">
                  <div className="flex justify-between gap-4">
                    <dt className="text-stone-400">Recommended Bike</dt>
                    <dd className="text-stone-200 font-medium">{itin.suggestedVehicle}</dd>
                  </div>
                </dl>

                <span className="w-full border border-stone-700 group-hover:bg-oxide group-hover:border-oxide text-stone-200 group-hover:text-white font-semibold text-xs py-2.5 px-4 flex items-center justify-between transition-colors min-h-[40px]">
                  <span>View Itinerary</span>
                  <ArrowRight size={14} />
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
