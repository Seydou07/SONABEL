// components/Header.jsx
import React, { useState } from 'react';
import { 
  Menu as MenuIcon, 
  User, 
  LogOut, 
  Settings, 
  Bell,
  ChevronDown
} from 'lucide-react';
import { cn } from '../utils/cn';

const Header = ({ pageTitle, onSidebarToggle, onLogout, collapsed }) => {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const user = JSON.parse(localStorage.getItem('user') || '{"username":"Admin","role":"user"}');

  const initials = (user.nom || user.username || 'A').charAt(0).toUpperCase();

  return (
    <header className="h-14 bg-fleet dark:bg-fleet border-b border-fleet-dark/40 sticky top-0 z-40 flex items-center justify-between px-4">
      <div className="flex items-center gap-3">
        <button
          onClick={onSidebarToggle}
          className="p-2 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors"
        >
          <MenuIcon className="w-5 h-5" />
        </button>

        <h1 className="text-[15px] font-semibold text-white">
          {pageTitle || 'Tableau de bord'}
        </h1>
      </div>

      <div className="flex items-center gap-2">
        <button className="p-2 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors relative">
          <Bell className="w-5 h-5" />
        </button>

        <div className="relative">
          <button 
            onClick={() => setIsProfileOpen(!isProfileOpen)}
            className="flex items-center gap-3 pl-2 pr-1.5 py-1.5 rounded-lg hover:bg-white/10 transition-colors group"
          >
            <div className="w-8 h-8 rounded-full bg-white/15 border border-white/30 text-white flex items-center justify-center text-sm font-semibold">
              {initials}
            </div>
            <div className="hidden md:flex flex-col items-start leading-tight text-left">
              <span className="text-sm font-semibold text-white">{user.nom || user.username}</span>
              <span className="text-xs text-white/70">{user.role}</span>
            </div>
            <ChevronDown className={cn(
              "w-4 h-4 text-white/70 transition-transform",
              isProfileOpen && "rotate-180"
            )} />
          </button>

          {isProfileOpen && (
            <>
              <div 
                className="fixed inset-0 z-10" 
                onClick={() => setIsProfileOpen(false)}
              />
              <div className="absolute top-full right-0 mt-2 w-56 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg p-1.5 z-20">
                <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                  <User className="w-4 h-4 text-slate-400" />
                  Profil
                </button>
                <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                  <Settings className="w-4 h-4 text-slate-400" />
                  Paramètres
                </button>
                <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
                <button 
                  onClick={onLogout}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-colors text-left"
                >
                  <LogOut className="w-4 h-4" />
                  Déconnexion
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
