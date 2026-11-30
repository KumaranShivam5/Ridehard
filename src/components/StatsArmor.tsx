import React from 'react';
import { FIELD_STATIONS, ILP_REQUIREMENTS } from '../constants.ts';

export default function StatsArmor() {
  return (
    <section
      className="w-full bg-[#F4F1EA] text-[#141516] py-20 px-4 sm:px-6 lg:px-8 border-b border-stone-300"
      id="why-armor"
    >
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-10 mb-12 border-b border-stone-300 items-end">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold tracking-wider text-oxide uppercase mb-2">
              Preparation & Regional Logistics
            </p>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold font-display tracking-tight text-stone-900 uppercase">
              Built for High-Altitude Passes
            </h2>
          </div>
          <p className="lg:col-span-5 text-sm text-stone-700 leading-relaxed">
            Our fleet is prepared in Guwahati for the region's toughest circuits. We handle Inner Line Permits, altitude engine prep, and roadside workshop coordination across Assam and Arunachal Pradesh.
          </p>
        </div>

        {/* Editorial 3-Column Numbered Specification Ledger (No cards-within-cards or icon boxes) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {/* 01. Engine Prep */}
          <div className="flex flex-col justify-between pt-4 border-t-2 border-stone-900">
            <div>
              <span className="font-mono text-xs font-semibold text-oxide tabular-nums block mb-2">
                01
              </span>
              <h3 className="text-xl font-bold font-display uppercase tracking-tight mb-3 text-stone-900">
                High-Altitude Engine Prep
              </h3>
              <p className="text-sm text-stone-700 leading-relaxed mb-6">
                Himalayan and Scram motorcycles are fuel-mapped for crisp throttle response above 12,000 feet, outfitted with reinforced crash cages, 4.5 mm aluminum bash plates, and dual-purpose tires.
              </p>
            </div>
            <dl className="border-t border-stone-300 pt-3 text-xs space-y-1.5 text-stone-700">
              <div className="flex justify-between">
                <dt className="text-stone-500">Bash Plate</dt>
                <dd className="font-mono font-medium text-stone-900 tabular-nums">4.5 mm Alloy</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-stone-500">Navigation</dt>
                <dd className="font-medium text-stone-900">Handlebar mount &amp; USB feed</dd>
              </div>
            </dl>
          </div>

          {/* 02. Permits */}
          <div className="flex flex-col justify-between pt-4 border-t-2 border-stone-900">
            <div>
              <span className="font-mono text-xs font-semibold text-oxide tabular-nums block mb-2">
                02
              </span>
              <h3 className="text-xl font-bold font-display uppercase tracking-tight mb-3 text-stone-900">
                Pre-Arranged Border Permits
              </h3>
              <p className="text-sm text-stone-700 leading-relaxed mb-6">
                Skip border office queues. Every expedition booking includes documentation support for Arunachal Pradesh Inner Line Permits (ILP) and Protected Area Permits (PAP) for international travelers.
              </p>
            </div>
            <ul className="border-t border-stone-300 pt-3 text-xs space-y-1.5 text-stone-700">
              {ILP_REQUIREMENTS.map((req, idx) => (
                <li key={idx} className="leading-relaxed">
                  {req}
                </li>
              ))}
            </ul>
          </div>

          {/* 03. Support Network */}
          <div className="flex flex-col justify-between pt-4 border-t-2 border-stone-900">
            <div>
              <span className="font-mono text-xs font-semibold text-oxide tabular-nums block mb-2">
                03
              </span>
              <h3 className="text-xl font-bold font-display uppercase tracking-tight mb-3 text-stone-900">
                Roadside Workshop Network
              </h3>
              <p className="text-sm text-stone-700 leading-relaxed mb-6">
                We coordinate directly with vetted local workshops along key Himalayan corridors—Guwahati, Ziro, Sela Pass, and Tawang—for rapid tire, chain, or mechanical assistance.
              </p>
            </div>
            <dl className="border-t border-stone-300 pt-3 text-xs space-y-1.5">
              {FIELD_STATIONS.map((stn, idx) => (
                <div key={idx} className="flex justify-between items-center">
                  <dt className="text-stone-900 font-medium">{stn.place}</dt>
                  <dd className="font-mono text-[11px] text-stone-600">
                    {stn.status === 'ACTIVE' ? 'Open' : 'Weather watch'}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
