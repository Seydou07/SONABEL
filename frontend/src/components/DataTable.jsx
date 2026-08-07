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
import { cn } from '../utils/cn';

/**
 * DataTable — table dense, look métier.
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
  searchTerm,
  onSearchChange,
  searchPlaceholder = "Rechercher...",
  primaryAction,
  secondaryAction,
  filters,
  serviceFilter,
  onServiceFilterChange,
  containerClassName,
  minWidth
}) => {

  if (loading) {
    return (
      <div className="w-full bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="animate-pulse">
          <div className="h-14 bg-slate-50 border-b border-slate-100 flex items-center px-5 gap-4">
            <div className="h-7 bg-slate-100 rounded-lg w-64" />
            <div className="ml-auto h-7 bg-slate-100 rounded-lg w-32" />
          </div>
          <div className="h-10 bg-slate-50/50 border-b border-slate-100" />
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-11 border-b border-slate-50 flex items-center px-5 gap-4">
              <div className="h-3.5 bg-slate-100 rounded w-1/4" />
              <div className="h-3.5 bg-slate-100 rounded w-1/4" />
              <div className="h-3.5 bg-slate-100 rounded w-1/4" />
              <div className="h-3.5 bg-slate-100 rounded w-1/4" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  const hasActions = onSearchChange || primaryAction || secondaryAction || filters;

  return (
    <div className="w-full bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
      {/* Barre d'actions */}
      {hasActions && (
        <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-800 flex flex-col md:flex-row items-center gap-3">
          <div className="relative flex-1 w-full max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="text"
              placeholder={searchPlaceholder}
              value={searchTerm}
              onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
              className="w-full h-9 pl-9 pr-3 rounded-lg bg-slate-50 dark:bg-slate-800 border border-transparent focus:border-fleet focus:bg-white dark:focus:bg-slate-900 text-sm text-slate-700 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none transition-colors"
            />
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 w-full md:w-auto ml-auto">
            {onServiceFilterChange && (
              <div className="flex bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg mr-2">
                {['ALL', 'SONABEL', 'PEDCEL'].map((s) => (
                  <button
                    key={s}
                    onClick={() => onServiceFilterChange(s)}
                    className={cn(
                      "px-3 py-1.5 rounded-md text-xs font-medium transition-colors",
                      serviceFilter === s
                        ? "bg-white dark:bg-slate-700 text-fleet shadow-sm"
                        : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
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
                className="h-9 px-4 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors flex items-center gap-2"
              >
                {secondaryAction.icon || <Download size={15} />}
                {secondaryAction.label}
              </button>
            )}

            {primaryAction && (
              <button
                onClick={primaryAction.onClick}
                className="h-9 px-4 rounded-lg bg-fleet text-white text-sm font-medium hover:bg-fleet-dark transition-colors flex items-center gap-2"
              >
                {primaryAction.icon || <Plus size={15} />}
                {primaryAction.label}
              </button>
            )}
          </div>
        </div>
      )}

      <div className={cn("overflow-x-auto", containerClassName)}>
        <table className="border-collapse text-left w-full" style={{ minWidth: minWidth || 'auto' }}>
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
              {columns.map((col, idx) => (
                <th
                  key={idx}
                  className={cn(
                    "px-5 py-2.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 select-none whitespace-nowrap",
                    col.headerClassName
                  )}
                  style={{ width: col.width }}
                >
                  {col.headerName}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
            {data.length > 0 ? data.map((row, rowIdx) => (
              <tr
                key={rowIdx}
                onClick={() => onRowClick && onRowClick(row)}
                className={cn(
                  "transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/30",
                  onRowClick && "cursor-pointer"
                )}
              >
                {columns.map((col, colIdx) => (
                  <td
                    key={colIdx}
                    className={cn(
                      "px-5 py-3 text-sm text-slate-700 dark:text-slate-300",
                      col.cellClassName
                    )}
                  >
                    {col.renderCell ? col.renderCell({ row }) : (row[col.field] ?? '—')}
                  </td>
                ))}
              </tr>
            )) : (
              <tr>
                <td colSpan={columns.length} className="py-16 text-center">
                  <div className="flex flex-col items-center justify-center text-slate-300">
                    <Inbox className="w-10 h-10 mb-3" />
                    <p className="text-sm text-slate-400">{emptyMessage}</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {pagination && data.length > 0 && (
        <div className="flex flex-col sm:flex-row justify-between items-center px-5 py-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 gap-3">
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-500">Afficher</span>
            <select
              value={rowsPerPage}
              onChange={(e) => onRowsPerPageChange && onRowsPerPageChange(parseInt(e.target.value))}
              className="bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-md px-2 py-1 text-xs text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-fleet/20"
            >
              {rowsPerPageOptions.map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
            <span className="text-xs text-slate-500">par page</span>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-xs text-slate-500">
              Page <span className="text-slate-800 dark:text-white font-semibold">{currentPage + 1}</span> sur <span className="text-slate-800 dark:text-white font-semibold">{totalPages || 1}</span>
            </span>

            <div className="flex items-center gap-0.5">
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
      "h-8 w-8 flex items-center justify-center rounded-md transition-colors",
      disabled
        ? "text-slate-300 dark:text-slate-700 cursor-not-allowed"
        : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
    )}
  >
    <Icon size={15} />
  </button>
);

export default DataTable;
