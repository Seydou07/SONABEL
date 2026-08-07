// components/Sidebar.jsx
import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Briefcase, 
  Wrench, 
  ArrowLeftRight, 
  Warehouse, 
  Tag, 
  FileText, 
  History, 
  ShieldCheck, 
  LogOut,
  ChevronLeft,
  ChevronRight,
  Bookmark,
  Building2
} from 'lucide-react';
import sonabelLogo from '../assets/sonabel.png';
import { cn } from '../utils/cn'; 

const menuItems = [
  { text: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
  { text: 'Agents', icon: Users, path: '/agents' },
  { text: 'Projets', icon: Briefcase, path: '/projets' },
  { text: 'Matériels', icon: Wrench, path: '/materiels' },
  { text: 'Affectations', icon: ArrowLeftRight, path: '/affectations' },
  { text: 'Magasins', icon: Warehouse, path: '/magasins' },
  { text: 'Marques', icon: Tag, path: '/marques' },
  { text: 'Unités', icon: Building2, path: '/unites' },
  { text: 'PV Réception', icon: FileText, path: '/pv' },
  { text: 'Historique', icon: History, path: '/historique' },
  { text: 'Utilisateurs', icon: ShieldCheck, path: '/utilisateurs', adminOnly: true },
];

const Sidebar = ({ mobileOpen, onClose, collapsed, onLogout, userRole }) => {
  const location = useLocation();
  
  const filteredItems = menuItems.filter(item => !item.adminOnly || userRole === 'admin');

  const SidebarContent = (
    <div className="h-full flex flex-col bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
      {/* Header (Logo) */}
      <div className="h-16 flex items-center bg-fleet px-4 shrink-0 overflow-hidden shadow-md">
        <div className="flex items-center gap-3">
          <img
            src={sonabelLogo}
            alt="Logo"
            className="w-16 h-12 object-contain"
          />
          {!collapsed && (
            <div className="flex flex-col leading-tight overflow-hidden animate-in fade-in slide-in-from-left-2 duration-300">
              <span className="text-sm font-bold tracking-tight text-white uppercase truncate">
                Gestion
              </span>
              <span className="text-[10px] font-bold text-white/80 uppercase tracking-wider">
                Matériel
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto overflow-x-hidden py-4 no-scrollbar px-0">
        <ul className="space-y-1">
          {filteredItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            
            return (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  onClick={mobileOpen ? onClose : undefined}
                  className={({ isActive }) => cn(
                    "group flex items-center gap-2 pl-0.5 pr-2 py-3 transition-all duration-200 border-r-4 font-bold text-sm tracking-tight no-underline",
                    isActive 
                      ? "bg-fleet/[0.04] text-fleet border-fleet" 
                      : "text-slate-500/60 hover:bg-slate-50 hover:text-fleet border-transparent"
                  )}
                >
                  <Icon className={cn(
                    "w-5 h-5 shrink-0 transition-colors",
                    isActive ? "text-fleet" : "text-slate-400 group-hover:text-fleet"
                  )} />
                  {!collapsed && (
                    <span className="truncate animate-in fade-in slide-in-from-left-2 duration-300">{item.text}</span>
                  )}
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer Action (Logout) */}
      <div className="h-16 flex items-center shrink-0 border-t border-slate-100 dark:border-slate-800 px-4">
        <button
          onClick={onLogout}
          className={cn(
            "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-bold text-sm tracking-tight text-rose-600 hover:bg-rose-50",
            collapsed && "justify-center px-0"
          )}
        >
          <LogOut className="w-5 h-5 shrink-0" />
          {!collapsed && <span className="animate-in fade-in slide-in-from-left-2 duration-300">Déconnexion</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[60] lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={cn(
          "fixed top-0 left-0 h-full z-[70] transition-all duration-300 transform lg:translate-x-0",
          collapsed ? "w-20" : "w-72",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {SidebarContent}
      </aside>
    </>
  );
};

export default Sidebar;
