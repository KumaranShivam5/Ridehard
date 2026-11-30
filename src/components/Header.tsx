import React, { useState } from 'react';
import { UserCheck, Terminal, LogOut, Menu, X } from 'lucide-react';

interface HeaderProps {
  currentUser: any;
  onLogin: () => void;
  onLogout: () => void;
  activeView: 'client' | 'admin';
  setView: (view: 'client' | 'admin') => void;
  onVerifyBooking: () => void;
}

export default function Header({
  currentUser,
  onLogin,
  onLogout,
  activeView,
  setView,
  onVerifyBooking,
}: HeaderProps) {
  const isAdmin = currentUser?.email === 'kumaranshivam57@gmail.com';
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <header
      className="w-full bg-[#141516] text-stone-100 border-b border-stone-800 font-sans select-none sticky top-0 z-40"
      id="command-header"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#tour-hero-header"
          onClick={(e) => {
            if (activeView === 'admin') {
              e.preventDefault();
              setView('client');
            }
          }}
          className="text-2xl font-display font-bold tracking-tight text-white uppercase whitespace-nowrap shrink-0 hover:text-oxide-light transition-colors"
        >
          RideHard
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Primary"
          className="hidden lg:flex items-center gap-7 text-sm font-medium text-stone-300"
        >
          <a
            href="#fleet-grid"
            onClick={() => activeView === 'admin' && setView('client')}
            className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Fleet
          </a>
          <a
            href="#expeditions-list"
            onClick={() => activeView === 'admin' && setView('client')}
            className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Routes
          </a>
          <a
            href="#why-armor"
            onClick={() => activeView === 'admin' && setView('client')}
            className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Support
          </a>
          <a
            href="#active-journal"
            onClick={() => activeView === 'admin' && setView('client')}
            className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Journal
          </a>
          <button
            type="button"
            onClick={onVerifyBooking}
            className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer text-left"
          >
            Verify Booking
          </button>
        </nav>

        {/* Zone 3: Single primary action / active user session */}
        <div className="hidden lg:flex items-center gap-3 shrink-0">
          {isAdmin && (
            <button
              type="button"
              onClick={() => setView(activeView === 'admin' ? 'client' : 'admin')}
              className={`px-3.5 py-2 text-xs font-semibold border transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 min-h-[40px] ${
                activeView === 'admin'
                  ? 'bg-stone-900 text-oxide-light border-oxide-light'
                  : 'bg-transparent text-stone-200 border-stone-700 hover:border-stone-500 hover:text-white'
              }`}
            >
              <Terminal size={13} />
              {activeView === 'admin' ? 'Exit Admin' : 'Admin'}
            </button>
          )}

          {currentUser ? (
            <div className="flex items-center gap-2.5 bg-stone-900 border border-stone-800 px-2.5 py-1.5 min-h-[40px]">
              {currentUser.photoURL ? (
                <img
                  src={currentUser.photoURL}
                  alt={currentUser.displayName || 'Rider profile'}
                  className="w-6 h-6 object-cover shrink-0 border border-stone-700"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-6 h-6 shrink-0 bg-oxide text-white font-semibold flex items-center justify-center text-xs">
                  {(currentUser.displayName || 'R').charAt(0).toUpperCase()}
                </div>
              )}
              <span className="text-xs font-medium text-stone-200 max-w-[110px] truncate whitespace-nowrap">
                {currentUser.displayName || 'Rider'}
              </span>
              <button
                type="button"
                onClick={onLogout}
                title="Sign out"
                aria-label="Sign out"
                className="text-stone-400 hover:text-white transition-colors cursor-pointer p-1"
              >
                <LogOut size={14} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onLogin}
              className="px-4 py-2 bg-oxide text-white hover:bg-oxide-dark transition-colors flex items-center gap-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 min-h-[40px]"
            >
              <UserCheck size={14} />
              Sign In
            </button>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <div className="flex lg:hidden items-center">
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 border border-stone-700 bg-stone-900 text-stone-100 hover:bg-stone-800 transition-colors cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
            aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMobileMenuOpen}
          >
            {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {isMobileMenuOpen && (
        <div className="lg:hidden bg-[#141516] border-t border-stone-800 px-4 py-4 space-y-2 font-sans">
          <a
            href="#fleet-grid"
            onClick={() => {
              if (activeView === 'admin') setView('client');
              setIsMobileMenuOpen(false);
            }}
            className="block px-3 py-3 text-sm font-medium text-stone-200 hover:text-white border-b border-stone-800/80 min-h-[44px]"
          >
            Fleet
          </a>
          <a
            href="#expeditions-list"
            onClick={() => {
              if (activeView === 'admin') setView('client');
              setIsMobileMenuOpen(false);
            }}
            className="block px-3 py-3 text-sm font-medium text-stone-200 hover:text-white border-b border-stone-800/80 min-h-[44px]"
          >
            Routes
          </a>
          <a
            href="#why-armor"
            onClick={() => {
              if (activeView === 'admin') setView('client');
              setIsMobileMenuOpen(false);
            }}
            className="block px-3 py-3 text-sm font-medium text-stone-200 hover:text-white border-b border-stone-800/80 min-h-[44px]"
          >
            Support
          </a>
          <a
            href="#active-journal"
            onClick={() => {
              if (activeView === 'admin') setView('client');
              setIsMobileMenuOpen(false);
            }}
            className="block px-3 py-3 text-sm font-medium text-stone-200 hover:text-white border-b border-stone-800/80 min-h-[44px]"
          >
            Journal
          </a>
          <button
            type="button"
            onClick={() => {
              onVerifyBooking();
              setIsMobileMenuOpen(false);
            }}
            className="w-full text-left px-3 py-3 text-sm font-medium text-stone-200 hover:text-white border-b border-stone-800/80 cursor-pointer min-h-[44px]"
          >
            Verify Booking
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={() => {
                setView(activeView === 'admin' ? 'client' : 'admin');
                setIsMobileMenuOpen(false);
              }}
              className="w-full text-left px-3 py-3 text-sm font-medium text-oxide-light border-b border-stone-800/80 flex items-center gap-2 cursor-pointer min-h-[44px]"
            >
              <Terminal size={14} />
              {activeView === 'admin' ? 'Exit Admin' : 'Admin Console'}
            </button>
          )}

          <div className="pt-2">
            {currentUser ? (
              <div className="flex items-center justify-between bg-stone-900 border border-stone-800 p-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  {currentUser.photoURL ? (
                    <img
                      src={currentUser.photoURL}
                      alt={currentUser.displayName || 'Rider'}
                      className="w-8 h-8 object-cover border border-stone-700 shrink-0"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-8 h-8 bg-oxide text-white font-semibold flex items-center justify-center text-xs shrink-0">
                      {(currentUser.displayName || 'R').charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-white truncate">
                      {currentUser.displayName || 'Rider'}
                    </div>
                    <div className="text-[11px] text-stone-400 truncate">
                      {currentUser.email}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onLogout();
                    setIsMobileMenuOpen(false);
                  }}
                  className="text-stone-400 hover:text-white p-2 cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
                  aria-label="Sign out"
                >
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onLogin();
                  setIsMobileMenuOpen(false);
                }}
                className="w-full px-4 py-3 bg-oxide text-white hover:bg-oxide-dark transition-colors flex items-center justify-center gap-2 text-xs font-semibold cursor-pointer min-h-[44px]"
              >
                <UserCheck size={14} />
                Sign In
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
