// components/Header.jsx
import React, { useState } from 'react';
import { 
  Menu as MenuIcon, 
  User, 
  LogOut, 
  Settings, 
  Bell,
  ChevronDown,
  Layout
} from 'lucide-react';
import { cn } from '../utils/cn';

const Header = ({ pageTitle, onSidebarToggle, onLogout, collapsed }) => {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const user = JSON.parse(localStorage.getItem('user') || '{"username":"Admin"}');

  return (
    <header className="h-16 bg-fleet sticky top-0 z-40 flex items-center justify-between px-4 shadow-md transition-all">
      <div className="flex items-center gap-4">
        {/* Menu Toggle */}
        <button
          onClick={onSidebarToggle}
          className="p-2 rounded-xl text-white/70 hover:text-white hover:bg-white/10 transition-colors"
        >
          <MenuIcon className="w-5 h-5" />
        </button>

        {/* Page Title with Icon */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-white/10 text-white border border-white/20 flex items-center justify-center">
            <Layout className="w-4 h-4" />
          </div>
          <h1 className="text-sm font-black text-white uppercase tracking-tight">
            {pageTitle || 'Tableau de bord'}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Quick Actions Container */}
        <div className="flex items-center bg-white/10 p-1 rounded-xl mr-2">
          <button className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-all">
            <Bell className="w-5 h-5" />
          </button>
        </div>

        {/* User Menu */}
        <div className="relative">
          <button 
            onClick={() => setIsProfileOpen(!isProfileOpen)}
            className="flex items-center gap-3 p-1.5 rounded-xl hover:bg-white/10 transition-all group"
          >
            <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center text-white border border-white/30">
              <User className="w-5 h-5" />
            </div>
            <div className="hidden md:flex flex-col items-start leading-none text-left gap-1">
              <span className="text-xs font-bold text-white uppercase tracking-tight">{user.username}</span>
              <span className="text-[10px] text-white/70 font-black uppercase tracking-widest leading-none">{user.role || 'Utilisateur'}</span>
            </div>
            <ChevronDown className={cn(
              "w-4 h-4 text-white/50 transition-transform",
              isProfileOpen && "rotate-180"
            )} />
          </button>

          {/* Profile Dropdown */}
          {isProfileOpen && (
            <>
              <div 
                className="fixed inset-0 z-10" 
                onClick={() => setIsProfileOpen(false)}
              />
              <div className="absolute top-full right-0 mt-2 w-56 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl animate-in fade-in slide-in-from-top-2 p-2 z-20">
                <div className="px-3 py-2 border-b border-slate-50 dark:border-slate-800 mb-1">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Compte</p>
                </div>
                <button className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                  <User className="w-4 h-4" />
                  Profil
                </button>
                <button className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                  <Settings className="w-4 h-4" />
                  Paramètres
                </button>
                <div className="my-1 border-t border-slate-50 dark:border-slate-800" />
                <button 
                  onClick={onLogout}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-bold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors text-left"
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
