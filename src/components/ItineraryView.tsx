import React from 'react';
import { Itinerary } from '../types.ts';
import { X } from 'lucide-react';
import { SELA_PASS_IMAGE } from '../constants.ts';

interface ItineraryViewProps {
  itinerary: Itinerary;
  onClose: () => void;
  onBookNow: () => void;
}

export default function ItineraryView({ itinerary, onClose, onBookNow }: ItineraryViewProps) {
  return (
    <div
      className="fixed inset-0 z-50 bg-[#F4F1EA] text-[#141516] font-sans flex flex-col overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="itinerary-view-title"
    >
      {/* Top Bar */}
      <div className="bg-[#141516] text-white px-4 sm:px-6 lg:px-8 h-16 border-b border-stone-800 flex justify-between items-center shrink-0">
        <span className="font-display font-bold uppercase tracking-wide text-lg text-white">
          Route Brief
        </span>
        <button
          type="button"
          onClick={onClose}
          className="border border-stone-700 text-stone-200 hover:text-white hover:border-stone-500 px-3.5 py-2 font-semibold text-xs transition-colors flex items-center gap-1.5 cursor-pointer min-h-[40px]"
        >
          <X size={15} /> Close
        </button>
      </div>

      <div className="flex-grow overflow-y-auto">
        {/* Hero Cover */}
        <div className="w-full h-64 md:h-80 relative bg-stone-900 border-b border-stone-300">
          <img
            src={
              itinerary.mapImageUrl && !itinerary.mapImageUrl.includes('unsplash.com')
                ? itinerary.mapImageUrl
                : SELA_PASS_IMAGE
            }
            alt={`${itinerary.title} route landscape`}
            onError={(e) => {
              if (e.currentTarget.src !== SELA_PASS_IMAGE) {
                e.currentTarget.src = SELA_PASS_IMAGE;
              }
            }}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/25" />

          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 z-10">
            <p className="font-mono text-xs font-medium text-oxide-light uppercase tracking-wider mb-2 tabular-nums">
              {itinerary.days}
            </p>
            <h1
              id="itinerary-view-title"
              className="text-3xl sm:text-4xl md:text-5xl font-display font-bold text-white uppercase max-w-3xl leading-tight"
            >
              {itinerary.title}
            </h1>
          </div>
        </div>

        {/* Content Body */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {/* Clean 4-Column Specification Strip */}
          <dl className="grid grid-cols-2 lg:grid-cols-4 border border-stone-300 bg-white divide-y lg:divide-y-0 lg:divide-x divide-stone-300 mb-12">
            <div className="p-4">
              <dt className="text-xs text-stone-500 mb-1">Duration</dt>
              <dd className="font-mono font-semibold text-sm text-stone-900 tabular-nums">
                {itinerary.days}
              </dd>
            </div>
            <div className="p-4">
              <dt className="text-xs text-stone-500 mb-1">Suggested Bike</dt>
              <dd className="font-semibold text-sm text-stone-900">{itinerary.suggestedVehicle}</dd>
            </div>
            <div className="p-4">
              <dt className="text-xs text-stone-500 mb-1">Best Season</dt>
              <dd className="font-semibold text-sm text-stone-900">{itinerary.bestTimeToVisit}</dd>
            </div>
            <div className="p-4">
              <dt className="text-xs text-stone-500 mb-1">Weather Profile</dt>
              <dd className="font-medium text-sm text-stone-900">{itinerary.typicalWeather}</dd>
            </div>
          </dl>

          <div className="bg-white border border-stone-300 p-6 md:p-8 mb-12">
            <h2 className="text-2xl font-display font-bold uppercase text-stone-900 border-b border-stone-300 pb-3 mb-6">
              Route Highlights &amp; Waypoints
            </h2>
            <ol className="divide-y divide-stone-200">
              {itinerary.thingsToDo.map((item, idx) => (
                <li key={idx} className="py-4 first:pt-0 last:pb-0 flex items-baseline gap-4">
                  <span className="font-mono text-xs font-semibold text-oxide tabular-nums shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <p className="font-sans font-medium text-stone-800 leading-relaxed text-sm md:text-base">
                    {item}
                  </p>
                </li>
              ))}
            </ol>
          </div>

          <div className="text-center pb-12">
            <h3 className="text-xl font-display font-bold uppercase mb-4 text-stone-900">
              Ready to ride this circuit?
            </h3>
            <button
              type="button"
              onClick={onBookNow}
              className="bg-oxide text-white font-semibold text-xs uppercase tracking-wider px-8 py-3.5 hover:bg-oxide-dark transition-colors cursor-pointer min-h-[44px]"
            >
              Choose Dates &amp; Reserve a Bike
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
