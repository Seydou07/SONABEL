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
    <div className="h-full flex flex-col bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800">
      {/* Header institutionnel */}
      <div className="h-16 flex items-center px-4 bg-fleet shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src={sonabelLogo}
            alt="Logo"
            className="w-14 h-11 object-contain shrink-0"
          />
          {!collapsed && (
            <div className="flex flex-col leading-tight min-w-0">
              <span className="text-base font-bold text-white tracking-tight truncate">
                SONABEL
              </span>
              <span className="text-xs text-white/70 truncate">
                Gestion du parc matériel
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto overflow-x-hidden py-3 px-3 no-scrollbar">
        <ul className="space-y-0.5">
          {filteredItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            
            return (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  onClick={mobileOpen ? onClose : undefined}
                  title={collapsed ? item.text : undefined}
                  className={({ isActive }) => cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors",
                    isActive 
                      ? "bg-fleet/[0.07] text-fleet font-semibold" 
                      : "text-slate-600 hover:bg-slate-50 hover:text-fleet"
                  )}
                >
                  <Icon className={cn(
                    "w-[18px] h-[18px] shrink-0",
                    isActive ? "text-fleet" : "text-slate-400"
                  )} />
                  {!collapsed && (
                    <span className="truncate">{item.text}</span>
                  )}
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer Action (Logout) */}
      <div className="px-3 py-3 border-t border-slate-100 dark:border-slate-800">
        <button
          onClick={onLogout}
          className={cn(
            "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-colors",
            collapsed && "justify-center px-0"
          )}
          title={collapsed ? 'Déconnexion' : undefined}
        >
          <LogOut className="w-[18px] h-[18px] shrink-0" />
          {!collapsed && <span className="truncate">Déconnexion</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/40 z-[60] lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={cn(
          "fixed top-0 left-0 h-full z-[70] transition-all duration-300 transform lg:translate-x-0",
          collapsed ? "w-[68px]" : "w-64",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {SidebarContent}
      </aside>
    </>
  );
};

export default Sidebar;
