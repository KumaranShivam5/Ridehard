import React, { useState } from 'react';
import { Instagram, Heart, MessageCircle, X } from 'lucide-react';

import insta1 from '../assets/images/insta_tour_1_1781791533123.jpg';
import insta2 from '../assets/images/insta_tour_2_1781791548928.jpg';
import insta3 from '../assets/images/insta_tour_3_1781791562043.jpg';
import insta4 from '../assets/images/insta_tour_4_1781791582011.jpg';
import insta5 from '../assets/images/insta_tour_5_1781791595585.jpg';
import insta6 from '../assets/images/insta_tour_6_1781791610795.jpg';

interface InstagramPost {
  id: string;
  imageUrl: string;
  likes: string;
  comments: string;
  caption: string;
  location: string;
}

const INSTAGRAM_POSTS: InstagramPost[] = [
  {
    id: 'ig-1',
    imageUrl: insta1,
    likes: '1,420',
    comments: '88',
    location: 'Arunachal Pradesh',
    caption: 'Helmet down at the gorge overlook after an early mist climb on the Himalayan 450.',
  },
  {
    id: 'ig-2',
    imageUrl: insta2,
    likes: '958',
    comments: '42',
    location: 'Kameng Valley',
    caption: 'Shallow boulder river crossing en route to Tawang with the monsoon runoff group.',
  },
  {
    id: 'ig-3',
    imageUrl: insta3,
    likes: '1,204',
    comments: '67',
    location: 'Meghalaya',
    caption: 'Suspended bridge stop above the East Khasi gorges after morning rain.',
  },
  {
    id: 'ig-4',
    imageUrl: insta4,
    likes: '1,830',
    comments: '112',
    location: 'Tawang High Camp',
    caption: 'Clear mountain sky over camp before the final push across Sela Pass.',
  },
  {
    id: 'ig-5',
    imageUrl: insta5,
    likes: '745',
    comments: '29',
    location: 'Sela Switchbacks',
    caption: 'High-altitude hairpins opening up toward the snowline above 13,000 ft.',
  },
  {
    id: 'ig-6',
    imageUrl: insta6,
    likes: '1,560',
    comments: '93',
    location: 'Ziro Forest Track',
    caption: 'Wet slate and dual-sport knobby tires holding steady through the pine ridge.',
  },
];

export default function InstagramGrid() {
  const [activePost, setActivePost] = useState<InstagramPost | null>(null);

  return (
    <section
      className="w-full bg-white text-[#141516] py-20 px-4 sm:px-6 lg:px-8 border-b border-stone-300"
      id="instagram-gallery"
    >
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-12 border-b border-stone-300 pb-8 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
          <div>
            <p className="text-xs font-semibold tracking-wider text-oxide uppercase mb-2">
              Field Dispatches
            </p>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold font-display tracking-tight text-stone-900 uppercase">
              @ridehard_in
            </h2>
          </div>
          <div className="flex items-center gap-2 text-xs text-stone-700">
            <Instagram size={16} className="text-oxide shrink-0" />
            <span>
              Tag <strong className="font-semibold text-stone-900">#RideHardNE</strong> on your expedition photos to be featured.
            </span>
          </div>
        </div>

        {/* Clean 3-Column Photo Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {INSTAGRAM_POSTS.map((post) => (
            <button
              type="button"
              key={post.id}
              onClick={() => setActivePost(post)}
              className="bg-[#F4F1EA] border border-stone-300 hover:border-stone-900 transition-colors group overflow-hidden flex flex-col text-left cursor-pointer"
            >
              <div className="relative aspect-square w-full border-b border-stone-300 overflow-hidden bg-stone-900">
                <img
                  src={post.imageUrl}
                  alt={post.caption}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  referrerPolicy="no-referrer"
                />
              </div>

              <div className="p-4 flex flex-col justify-between flex-grow w-full">
                <p className="text-xs text-stone-800 leading-relaxed line-clamp-2 mb-3">
                  {post.caption}
                </p>
                <div className="flex items-center justify-between text-[11px] text-stone-500 font-mono tabular-nums pt-2 border-t border-stone-300/80">
                  <span className="font-sans font-medium text-stone-700">{post.location}</span>
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1">
                      <Heart size={12} /> {post.likes}
                    </span>
                    <span className="flex items-center gap-1">
                      <MessageCircle size={12} /> {post.comments}
                    </span>
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Photo Lightbox Modal */}
      {activePost && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Expedition photo preview"
          onClick={() => setActivePost(null)}
        >
          <div
            className="bg-[#F4F1EA] border border-stone-900 max-w-xl w-full overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#141516] text-white px-5 py-3.5 flex items-center justify-between border-b border-stone-800">
              <span className="text-xs font-semibold uppercase tracking-wider text-stone-200">
                {activePost.location}
              </span>
              <button
                type="button"
                onClick={() => setActivePost(null)}
                className="text-stone-400 hover:text-white p-1.5 cursor-pointer min-h-[36px] min-w-[36px] flex items-center justify-center"
                aria-label="Close photo"
              >
                <X size={18} />
              </button>
            </div>
            <div className="aspect-square w-full bg-stone-950">
              <img
                src={activePost.imageUrl}
                alt={activePost.caption}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="p-5 space-y-3">
              <p className="text-sm text-stone-800 leading-relaxed">{activePost.caption}</p>
              <div className="flex items-center gap-4 text-xs font-mono text-stone-600 tabular-nums pt-2 border-t border-stone-300">
                <span className="flex items-center gap-1.5">
                  <Heart size={13} className="text-oxide" /> {activePost.likes} likes
                </span>
                <span className="flex items-center gap-1.5">
                  <MessageCircle size={13} /> {activePost.comments} comments
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
