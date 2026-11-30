import React, { useState, useMemo, useEffect } from 'react';
import { Info, AlertTriangle, CalendarRange, X } from 'lucide-react';
import { Vehicle } from '../types.ts';
import { getVehicleFallbackImage } from '../lib/imageFallbacks.ts';

interface FleetGridProps {
  vehicles: Vehicle[];
  onBookVehicle: (vehicle: Vehicle) => void;
  startDate?: string;
  endDate?: string;
  filterActive?: boolean;
  onClearFilter?: () => void;
}

export default function FleetGrid({
  vehicles,
  onBookVehicle,
  startDate,
  endDate,
  filterActive,
  onClearFilter,
}: FleetGridProps) {
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [selectedDetailBike, setSelectedDetailBike] = useState<Vehicle | null>(null);

  useEffect(() => {
    if (!filterActive) {
      setActiveCategory('All');
    }
  }, [filterActive]);

  const categories = ['All', 'Adventure', 'Off-road', 'Commuter'];

  const filteredByCategory = useMemo(() => {
    if (activeCategory === 'All') return vehicles;

    return vehicles.filter((v) => {
      const model = v.modelName?.toLowerCase() || '';
      if (activeCategory === 'Adventure') return model.includes('himalayan');
      if (activeCategory === 'Off-road') return model.includes('scram');
      if (activeCategory === 'Commuter')
        return model.includes('interceptor') || model.includes('hunter') || model.includes('activa') || model.includes('ntorq');
      return true;
    });
  }, [vehicles, activeCategory]);

  return (
    <section
      className="w-full bg-[#141516] text-stone-100 py-20 px-4 sm:px-6 lg:px-8 border-b border-stone-800"
      id="fleet-grid"
    >
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="mb-10 pb-8 border-b border-stone-800 flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6">
          <div>
            <p className="text-xs font-medium tracking-wider uppercase text-oxide-light mb-2">
              Guwahati Dispatch Fleet
            </p>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold font-display tracking-tight text-white uppercase">
              Mountain Rental Fleet
            </h2>
          </div>

          <p className="text-sm text-stone-400 max-w-md leading-relaxed">
            Every motorcycle is outfitted with high-altitude fuel mapping, dual-sport tires, perimeter crash guards, and rear luggage racks.
          </p>
        </div>

        {/* Date Filter Active Banner */}
        {filterActive && startDate && endDate && (
          <div className="mb-8 px-4 py-3.5 bg-[#1C1E20] border border-oxide flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-xs text-stone-200">
            <div className="flex items-center gap-2.5">
              <CalendarRange size={16} className="text-oxide-light shrink-0" />
              <p className="font-medium">
                Showing <span className="text-white font-semibold tabular-nums">{vehicles.length}</span> available motorcycles for{' '}
                <span className="font-mono text-white tabular-nums">{startDate}</span> to{' '}
                <span className="font-mono text-white tabular-nums">{endDate}</span>
              </p>
            </div>
            <button
              type="button"
              onClick={onClearFilter}
              className="text-stone-300 hover:text-white font-semibold text-xs flex items-center gap-1.5 px-3 py-2 border border-stone-700 hover:border-stone-500 transition-colors cursor-pointer min-h-[40px] whitespace-nowrap shrink-0"
            >
              <X size={14} /> Reset Dates
            </button>
          </div>
        )}

        {/* Interactive Category Tabs */}
        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#1C1E20] border border-stone-800 w-fit mb-10">
          {categories.map((cat) => (
            <button
              type="button"
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 font-semibold text-xs transition-colors cursor-pointer whitespace-nowrap min-h-[40px] ${
                activeCategory === cat
                  ? 'bg-oxide text-white'
                  : 'text-stone-400 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Empty State */}
        {filteredByCategory.length === 0 ? (
          <div className="bg-[#1C1E20] border border-stone-800 p-8 md:p-12 text-center max-w-xl mx-auto">
            <AlertTriangle size={28} className="text-amber-400 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-white mb-2">
              No motorcycles match your selection
            </h3>
            <p className="text-sm text-stone-400 mb-6">
              All bikes in this category are reserved for the selected dates. Try adjusting your travel window or viewing the full fleet.
            </p>
            <button
              type="button"
              onClick={() => {
                if (filterActive && onClearFilter) onClearFilter();
                setActiveCategory('All');
              }}
              className="bg-oxide hover:bg-oxide-dark text-white font-semibold text-xs py-2.5 px-5 transition-colors cursor-pointer min-h-[44px]"
            >
              Show Full Fleet
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredByCategory.map((bike) => {
              const fallbackImg = getVehicleFallbackImage(bike.modelName, bike.name);
              const imgSrc =
                bike.imageUrl && !bike.imageUrl.includes('unsplash.com')
                  ? bike.imageUrl
                  : fallbackImg;

              return (
              <article
                key={bike.id}
                className="bg-[#1C1E20] border border-stone-800 flex flex-col justify-between hover:border-stone-600 transition-colors group"
              >
                {/* Clean Uncluttered Photo */}
                <div className="relative aspect-[4/3] border-b border-stone-800 bg-stone-950 overflow-hidden">
                  <img
                    src={imgSrc}
                    alt={`${bike.name} (${bike.modelName}) motorcycle for rent in Guwahati`}
                    loading="lazy"
                    onError={(e) => {
                      if (e.currentTarget.src !== fallbackImg) {
                        e.currentTarget.src = fallbackImg;
                      }
                    }}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    referrerPolicy="no-referrer"
                  />
                </div>

                {/* Vehicle Header & Specifications */}
                <div className="p-6 flex-grow flex flex-col">
                  <div className="flex items-center gap-2 text-xs text-stone-400 mb-1.5">
                    <span className="text-oxide-light font-medium">{bike.modelName}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums font-mono">{bike.groundClearance} mm clearance</span>
                  </div>

                  <h3 className="text-xl font-bold text-white tracking-tight mb-5">
                    {bike.name}
                  </h3>

                  {/* Hairline Key-Value Spec Rows (No nested boxes) */}
                  <dl className="border-t border-stone-800 text-xs divide-y divide-stone-800/80 mb-6">
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-stone-400 shrink-0">Engine Tuning</dt>
                      <dd className="text-stone-200 font-medium text-right">{bike.torqueRating}</dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-stone-400 shrink-0">Protection</dt>
                      <dd className="text-stone-300 text-right line-clamp-2">{bike.crashGuardSetup}</dd>
                    </div>
                    {bike.blockedDates.length > 0 && (
                      <div className="py-2.5 flex justify-between gap-4">
                        <dt className="text-stone-400 shrink-0">Reserved Dates</dt>
                        <dd className="text-stone-300 font-mono tabular-nums text-right">
                          {bike.blockedDates.slice(0, 2).join(', ')}
                          {bike.blockedDates.length > 2 ? ` +${bike.blockedDates.length - 2}` : ''}
                        </dd>
                      </div>
                    )}
                  </dl>

                  {/* Pricing & Actions Footer */}
                  <div className="mt-auto pt-4 border-t border-stone-800 flex items-center justify-between gap-3">
                    <div>
                      <span className="text-[11px] text-stone-400 block">Daily Rate</span>
                      <span className="text-xl font-bold text-white font-mono tabular-nums">
                        ₹{bike.dailyRate.toLocaleString('en-IN')}
                        <span className="text-xs font-sans font-normal text-stone-400"> / day</span>
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setSelectedDetailBike(bike)}
                        className="bg-transparent text-stone-200 hover:text-white border border-stone-700 hover:border-stone-500 transition-colors font-semibold text-xs px-3 py-2.5 cursor-pointer flex items-center gap-1.5 min-h-[40px] whitespace-nowrap"
                      >
                        <Info size={14} />
                        Specs
                      </button>
                      <button
                        type="button"
                        onClick={() => onBookVehicle(bike)}
                        className="bg-oxide text-white hover:bg-oxide-dark transition-colors font-semibold text-xs px-4 py-2.5 cursor-pointer min-h-[40px] whitespace-nowrap"
                      >
                        Reserve
                      </button>
                    </div>
                  </div>
                </div>
              </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Motorcycle Specification Modal */}
      {selectedDetailBike && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80"
          id="bike-detail-popup"
          role="dialog"
          aria-modal="true"
          aria-labelledby="bike-detail-title"
        >
          <div className="bg-[#F4F1EA] text-[#141516] border border-stone-900 w-full max-w-2xl overflow-hidden flex flex-col font-sans">
            <div className="bg-[#141516] text-stone-100 px-6 py-4 flex justify-between items-center border-b border-stone-800">
              <h3 id="bike-detail-title" className="font-display font-bold uppercase text-xl tracking-wide text-white">
                {selectedDetailBike.name}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedDetailBike(null)}
                className="text-stone-400 hover:text-white p-2 transition-colors cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
                aria-label="Close specifications"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto max-h-[75vh] space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                <div className="border border-stone-300 bg-stone-900 aspect-[4/3] overflow-hidden">
                  {(() => {
                    const detailFallback = getVehicleFallbackImage(
                      selectedDetailBike.modelName,
                      selectedDetailBike.name
                    );
                    const detailSrc =
                      selectedDetailBike.imageUrl &&
                      !selectedDetailBike.imageUrl.includes('unsplash.com')
                        ? selectedDetailBike.imageUrl
                        : detailFallback;

                    return (
                      <img
                        src={detailSrc}
                        alt={`${selectedDetailBike.name} (${selectedDetailBike.modelName})`}
                        onError={(e) => {
                          if (e.currentTarget.src !== detailFallback) {
                            e.currentTarget.src = detailFallback;
                          }
                        }}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    );
                  })()}
                </div>

                <div>
                  <p className="text-xs font-semibold text-oxide uppercase tracking-wider mb-1">
                    {selectedDetailBike.modelName}
                  </p>
                  <p className="text-2xl font-bold font-mono tabular-nums text-stone-900 mb-4">
                    ₹{selectedDetailBike.dailyRate.toLocaleString('en-IN')}
                    <span className="text-xs font-sans font-normal text-stone-600"> / day</span>
                  </p>

                  <dl className="border-t border-stone-300 divide-y divide-stone-300 text-xs">
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-stone-600">Ground Clearance</dt>
                      <dd className="font-mono font-semibold text-stone-900 tabular-nums">
                        {selectedDetailBike.groundClearance} mm
                      </dd>
                    </div>
                    <div className="py-2.5 flex flex-col gap-1">
                      <dt className="text-stone-600">Torque & Engine Tuning</dt>
                      <dd className="font-semibold text-stone-900">{selectedDetailBike.torqueRating}</dd>
                    </div>
                    <div className="py-2.5 flex flex-col gap-1">
                      <dt className="text-stone-600">Guard & Protection Setup</dt>
                      <dd className="font-medium text-stone-800">{selectedDetailBike.crashGuardSetup}</dd>
                    </div>
                  </dl>
                </div>
              </div>

              <div className="border-t border-stone-300 pt-5">
                <h4 className="text-xs font-semibold text-stone-900 uppercase tracking-wider mb-4">
                  Included Touring Equipment
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 text-xs">
                  <div className="border-t border-stone-300 pt-3">
                    <strong className="text-stone-900 font-semibold block mb-1">Dual-Sport Tires</strong>
                    <p className="text-stone-600 leading-relaxed">
                      Tread compounds suited for river crossings, loose mountain gravel, and wet hill tarmac.
                    </p>
                  </div>
                  <div className="border-t border-stone-300 pt-3">
                    <strong className="text-stone-900 font-semibold block mb-1">Waterproof Saddle Carriers</strong>
                    <p className="text-stone-600 leading-relaxed">
                      Reinforced rear pannier mounts and waterproof luggage straps fitted before pickup.
                    </p>
                  </div>
                  <div className="border-t border-stone-300 pt-3">
                    <strong className="text-stone-900 font-semibold block mb-1">Long-Travel Suspension</strong>
                    <p className="text-stone-600 leading-relaxed">
                      Preload tuned for loaded overland travel across Meghalaya and Arunachal passes.
                    </p>
                  </div>
                  <div className="border-t border-stone-300 pt-3">
                    <strong className="text-stone-900 font-semibold block mb-1">Field Repair Kit</strong>
                    <p className="text-stone-600 leading-relaxed">
                      Includes spare inner tubes, tire levers, basic toolkit, and a full-face helmet.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 bg-stone-200/70 border-t border-stone-300 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setSelectedDetailBike(null)}
                className="bg-transparent text-stone-800 hover:text-stone-950 border border-stone-400 hover:border-stone-900 transition-colors font-semibold text-xs px-5 py-2.5 cursor-pointer min-h-[44px]"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  onBookVehicle(selectedDetailBike);
                  setSelectedDetailBike(null);
                }}
                className="bg-oxide text-white hover:bg-oxide-dark transition-colors font-semibold text-xs px-5 py-2.5 cursor-pointer min-h-[44px]"
              >
                Reserve This Bike
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
