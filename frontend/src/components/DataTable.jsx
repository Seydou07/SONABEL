import { 
  ChevronLeft, 
  ChevronRight, 
  ChevronsLeft, 
  ChevronsRight,
  Inbox,
  Search,
  Plus,
  Download
} from 'lucide-react';

/**
 * Custom modern DataTable following the application design guide.
 * Refined for compactness and integrated actions.
 */
export const DataTable = ({ 
  columns, 
  data, 
  loading, 
  onRowClick,
  pagination = true,
  currentPage = 0,
  totalPages = 1,
  rowsPerPage = 10,
  totalItems = 0,
  onPageChange,
  onRowsPerPageChange,
  rowsPerPageOptions = [5, 10, 25, 50],
  emptyMessage = "Aucune donnée trouvée",
  // Integrated Action Props
  searchTerm,
  onSearchChange,
  searchPlaceholder = "Rechercher...",
  primaryAction,
  secondaryAction,
  filters,
  // Admin Service Filter Props
  serviceFilter,
  onServiceFilterChange,
  containerClassName,
  minWidth
}) => {

  if (loading) {
    return (
      <div className="w-full bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-xl overflow-hidden">
        <div className="animate-pulse">
          <div className="h-16 bg-slate-50/50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800 flex items-center px-6 gap-4">
            <div className="h-8 bg-slate-100 dark:bg-slate-800 rounded-xl w-64" />
            <div className="ml-auto h-8 bg-slate-100 dark:bg-slate-800 rounded-xl w-32" />
          </div>
          <div className="h-12 bg-slate-50/30 dark:bg-slate-800/30 border-b border-slate-100 dark:border-slate-800" />
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-14 border-b border-slate-50 dark:border-slate-800/30 flex items-center px-6 gap-4">
              <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-1/4" />
              <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-1/4" />
              <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-1/4" />
              <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-1/4" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  const hasActions = onSearchChange || primaryAction || secondaryAction || filters;

  return (
    <div className="w-full bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden transition-all duration-300">
      {/* Integrated Header Actions */}
      {hasActions && (
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex flex-col md:flex-row items-center gap-4 bg-slate-50/30 dark:bg-slate-800/20">
          {/* Barre de recherche à gauche */}
          <div className="relative flex-1 w-full max-w-md group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-fleet transition-colors" size={18} />
            <input
              type="text"
              placeholder={searchPlaceholder}
              value={searchTerm}
              onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
              className="w-full h-11 pl-12 pr-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 placeholder:text-slate-400 focus:border-fleet/50 outline-none transition-all shadow-sm"
            />
          </div>

          {/* Filtres et Actions à droite */}
          <div className="flex flex-wrap items-center justify-end gap-2 w-full md:w-auto ml-auto">
            {onServiceFilterChange && (
              <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl mr-2">
                {['ALL', 'SONABEL', 'PEDCEL'].map((s) => (
                  <button
                    key={s}
                    onClick={() => onServiceFilterChange(s)}
                    className={cn(
                      "px-3 py-1.5 rounded-lg text-[10px] font-black tracking-widest uppercase transition-all",
                      serviceFilter === s 
                        ? "bg-white dark:bg-slate-700 text-fleet shadow-sm" 
                        : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                    )}
                  >
                    {s === 'ALL' ? 'Tous' : s}
                  </button>
                ))}
              </div>
            )}

            {filters && <div className="flex items-center gap-2">{filters}</div>}
            
            {secondaryAction && (
              <button
                onClick={secondaryAction.onClick}
                className="h-11 px-5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-all shadow-sm active:scale-95 flex items-center gap-2"
              >
                {secondaryAction.icon || <Download size={16} />}
                {secondaryAction.label}
              </button>
            )}

            {primaryAction && (
              <button
                onClick={primaryAction.onClick}
                className="h-11 px-6 rounded-xl bg-fleet text-white text-xs font-black uppercase tracking-widest hover:bg-fleet-dark hover:shadow-lg hover:shadow-fleet/20 transition-all active:scale-95 flex items-center gap-2 group"
              >
                {primaryAction.icon || <Plus size={16} className="group-hover:rotate-90 transition-transform duration-300" />}
                {primaryAction.label}
              </button>
            )}
          </div>
        </div>
      )}

      <div className={cn("overflow-x-auto scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent", containerClassName)}>
        <table className={cn("border-collapse text-left w-full")} style={{ minWidth: minWidth || 'auto' }}>
          <thead>
            <tr className="border-b border-slate-100 dark:border-slate-800/50 bg-slate-50/10">
              {columns.map((col, idx) => (
                <th 
                  key={idx}
                  className={cn(
                    "px-6 py-4 text-[11px] font-black uppercase tracking-widest text-slate-500/80 select-none",
                    col.headerClassName
                  )}
                  style={{ width: col.width }}
                >
                  {col.headerName}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50 dark:divide-slate-800/20">
            {data.length > 0 ? data.map((row, rowIdx) => (
              <tr 
                key={rowIdx} 
                onClick={() => onRowClick && onRowClick(row)}
                className={cn(
                  "group transition-all duration-150 hover:bg-slate-50/50 dark:hover:bg-slate-800/30",
                  onRowClick && "cursor-pointer active:scale-[0.995]"
                )}
              >
                {columns.map((col, colIdx) => (
                  <td 
                    key={colIdx} 
                    className={cn(
                      "px-6 py-3.5 text-sm text-slate-700 dark:text-slate-300 font-semibold",
                      col.cellClassName
                    )}
                  >
                    {col.renderCell ? col.renderCell({ row }) : (row[col.field] ?? '—')}
                  </td>
                ))}
              </tr>
            )) : (
              <tr>
                <td colSpan={columns.length} className="py-20 text-center">
                  <div className="flex flex-col items-center justify-center opacity-40">
                    <Inbox className="w-12 h-12 mb-3 text-slate-300" />
                    <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">{emptyMessage}</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {pagination && data.length > 0 && (
        <div className="flex flex-col sm:flex-row justify-between items-center px-6 py-4 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800/80 gap-4">
          <div className="flex items-center gap-3">
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Afficher :</span>
            <select 
              value={rowsPerPage} 
              onChange={(e) => onRowsPerPageChange && onRowsPerPageChange(parseInt(e.target.value))}
              className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1 text-[11px] font-bold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-fleet/20 shadow-sm"
            >
              {rowsPerPageOptions.map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-5">
            <span className="text-[10px] font-black uppercase tracking-[0.15em] text-slate-400">
              Page <span className="text-slate-900 dark:text-white font-black">{currentPage + 1}</span> sur <span className="text-slate-900 dark:text-white font-black">{totalPages || 1}</span>
            </span>
            
            <div className="flex items-center gap-1">
              <PaginationButton 
                onClick={() => onPageChange(0)} 
                disabled={currentPage === 0}
                icon={ChevronsLeft} 
              />
              <PaginationButton 
                onClick={() => onPageChange(currentPage - 1)} 
                disabled={currentPage === 0}
                icon={ChevronLeft} 
              />
              <PaginationButton 
                onClick={() => onPageChange(currentPage + 1)} 
                disabled={currentPage >= totalPages - 1}
                icon={ChevronRight} 
              />
              <PaginationButton 
                onClick={() => onPageChange(totalPages - 1)} 
                disabled={currentPage >= totalPages - 1}
                icon={ChevronsRight} 
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const PaginationButton = ({ onClick, disabled, icon: Icon }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className={cn(
      "h-9 w-9 flex items-center justify-center rounded-xl transition-all duration-200",
      disabled 
        ? "text-slate-200 dark:text-slate-800 cursor-not-allowed opacity-50" 
        : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 border border-transparent hover:border-slate-200 dark:hover:border-slate-700 active:scale-90"
    )}
  >
    <Icon size={16} strokeWidth={2.5} />
  </button>
);

function cn(...inputs) {
  const { clsx } = require('clsx');
  const { twMerge } = require('tailwind-merge');
  return twMerge(clsx(inputs));
}

export default DataTable;
