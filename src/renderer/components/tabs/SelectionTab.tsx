import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckSquare,
  Square,
  Search,
  Filter,
  ShieldAlert,
  FileCode,
  FileText,
  FileImage,
  FolderGit2,
  FileArchive,
  ArrowRight,
  SlidersHorizontal,
  Info,
  Layers,
  FileCheck2,
  Clock,
  HardDrive,
  Copy,
  Check,
} from 'lucide-react';
import { ScannedFile, ProjectGroup, FileCategory } from '../../../shared/types';
import { CustomCheckbox } from '../ui/CustomCheckbox';
import { CustomDatePicker } from '../ui/CustomDatePicker';
import { useTheme } from '../../context/ThemeContext';

interface SelectionTabProps {
  files: ScannedFile[];
  projects: ProjectGroup[];
  onToggleFile: (fileId: string) => void;
  onBulkSelect: (fileIds: string[], select: boolean) => void;
  onProceedToPackage: () => void;
}

export const SelectionTab: React.FC<SelectionTabProps> = ({
  files,
  projects,
  onToggleFile,
  onBulkSelect,
  onProceedToPackage,
}) => {
  const { isDark } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [onlySensitive, setOnlySensitive] = useState(false);
  const [filterDate, setFilterDate] = useState<Date>(new Date());
  const [filterByDate, setFilterByDate] = useState(false);
  const [inspectedFileId, setInspectedFileId] = useState<string | null>(files.length > 0 ? files[0].id : null);
  const [copiedPath, setCopiedPath] = useState(false);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const pageSize = 100;

  // Reset page when filters change
  const handleFilterChange = (setter: () => void) => {
    setter();
    setCurrentPage(1);
  };

  // Filtered files
  const filteredFiles = useMemo(() => {
    return files.filter((f) => {
      if (onlySensitive && !f.isSensitive) return false;
      if (selectedCategory !== 'all' && f.category !== selectedCategory) return false;
      if (filterByDate && f.modifiedTime) {
        const fileTime = new Date(f.modifiedTime).getTime();
        if (fileTime < filterDate.getTime() - 365 * 24 * 3600 * 1000) return false;
      }
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        return (
          f.fileName.toLowerCase().includes(query) ||
          f.originalPath.toLowerCase().includes(query) ||
          (f.projectName && f.projectName.toLowerCase().includes(query))
        );
      }
      return true;
    });
  }, [files, searchQuery, selectedCategory, onlySensitive, filterByDate, filterDate]);

  const totalPages = Math.max(1, Math.ceil(filteredFiles.length / pageSize));
  const paginatedFiles = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredFiles.slice(start, start + pageSize);
  }, [filteredFiles, currentPage, pageSize]);

  const selectedCount = files.filter((f) => f.selected).length;
  const selectedBytes = files
    .filter((f) => f.selected)
    .reduce((sum, f) => sum + f.size, 0);

  const selectedMb = (selectedBytes / (1024 * 1024)).toFixed(1);
  const estimatedZipMb = (selectedBytes * 0.45 / (1024 * 1024)).toFixed(1);

  const inspectedFile = files.find((f) => f.id === inspectedFileId) || filteredFiles[0] || null;

  const handleSelectAllFiltered = () => {
    const ids = filteredFiles.map((f) => f.id);
    onBulkSelect(ids, true);
  };

  const handleDeselectAllFiltered = () => {
    const ids = filteredFiles.map((f) => f.id);
    onBulkSelect(ids, false);
  };

  const handleCopyPath = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedPath(true);
    setTimeout(() => setCopiedPath(false), 2000);
  };

  const getCategoryIcon = (category: FileCategory, isSensitive: boolean) => {
    if (isSensitive) return <ShieldAlert className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400 stroke-[2.2]" />;
    switch (category) {
      case 'project':
      case 'source':
        return <FileCode className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400 stroke-[2]" />;
      case 'config':
        return <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400 stroke-[2]" />;
      case 'document':
        return <FileText className="w-3.5 h-3.5 text-blue-500 dark:text-blue-400 stroke-[2]" />;
      case 'media':
        return <FileImage className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400 stroke-[2]" />;
      case 'archive':
        return <FileArchive className="w-3.5 h-3.5 text-purple-500 dark:text-purple-400 stroke-[2]" />;
      default:
        return <FileText className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 stroke-[2]" />;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className="flex-1 flex flex-col h-full overflow-hidden p-6 space-y-4"
    >
      {/* Top Header & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center space-x-2">
            <CheckSquare className="w-5 h-5 text-cyan-500 dark:text-cyan-400 stroke-[2.2]" />
            <span>Selection & Staging Studio</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Select, filter, and inspect files to be packaged into the portable archive.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          {/* Custom Date & Time Picker Component */}
          <CustomDatePicker
            selectedDate={filterDate}
            onChange={(d) => {
              setFilterDate(d);
              setFilterByDate(true);
            }}
          />

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Filter files or paths..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 pr-4 py-1.5 bg-slate-100 dark:bg-[#0C121D] border border-slate-300 dark:border-white/[0.08] rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500/50 w-56 shadow-inner"
            />
          </div>
        </div>
      </div>

      {/* Filter pills & Bulk Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2 hairline-b pb-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {['all', 'source', 'config', 'document', 'media'].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setSelectedCategory(cat);
                setOnlySensitive(false);
              }}
              className={`px-3 py-1 rounded-lg text-xs font-medium capitalize transition-all ${
                selectedCategory === cat && !onlySensitive
                  ? 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/40 shadow-sm font-semibold'
                  : 'bg-slate-100 dark:bg-white/[0.03] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-transparent'
              }`}
            >
              {cat}
            </button>
          ))}

          <button
            type="button"
            onClick={() => {
              setOnlySensitive(!onlySensitive);
              setSelectedCategory('all');
            }}
            className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-all ${
              onlySensitive
                ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/40 shadow-sm'
                : 'bg-slate-100 dark:bg-white/[0.03] text-slate-600 dark:text-slate-400 hover:text-amber-500 border border-transparent'
            }`}
          >
            <ShieldAlert className="w-3 h-3 text-amber-500" />
            <span>Sensitive Secrets</span>
          </button>
        </div>

        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={handleSelectAllFiltered}
            className="px-2.5 py-1 text-[11px] text-slate-700 dark:text-slate-300 hover:text-cyan-600 dark:hover:text-white bg-slate-100 dark:bg-white/[0.04] hover:bg-slate-200 dark:hover:bg-white/[0.08] rounded-lg transition-colors border border-slate-200 dark:border-white/[0.05]"
          >
            Select Filtered ({filteredFiles.length})
          </button>
          <button
            type="button"
            onClick={handleDeselectAllFiltered}
            className="px-2.5 py-1 text-[11px] text-slate-500 dark:text-slate-400 hover:text-rose-500 bg-slate-100 dark:bg-white/[0.04] hover:bg-slate-200 dark:hover:bg-white/[0.08] rounded-lg transition-colors border border-slate-200 dark:border-white/[0.05]"
          >
            Deselect Filtered
          </button>
        </div>
      </div>

      {/* Split-Pane File Browser & Live Inspector */}
      <div className="flex-1 flex gap-4 overflow-hidden">
        {/* Left: Files Table List with Pagination */}
        <div className="flex-1 flex flex-col surface-card rounded-2xl border border-slate-200 dark:border-white/[0.08] overflow-hidden">
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-white/[0.04]">
            {filteredFiles.length === 0 ? (
              <div className="h-64 flex flex-col items-center justify-center text-slate-400 dark:text-slate-500 text-xs space-y-2">
                <Info className="w-8 h-8 stroke-[1.5]" />
                <span>No files match your current filter or search criteria</span>
              </div>
            ) : (
              paginatedFiles.map((file) => {
                const isInspected = inspectedFile?.id === file.id;
                return (
                  <div
                    key={file.id}
                    onClick={() => setInspectedFileId(file.id)}
                    className={`px-4 py-2.5 flex items-center justify-between cursor-pointer transition-colors text-xs select-none ${
                      isInspected
                        ? 'bg-cyan-500/10 border-l-2 border-l-cyan-500'
                        : file.selected
                        ? 'hover:bg-slate-100/60 dark:hover:bg-white/[0.03] bg-slate-50/50 dark:bg-black/10'
                        : 'opacity-50 hover:opacity-80 bg-slate-50 dark:bg-black/30'
                    }`}
                  >
                    <div className="flex items-center space-x-3 overflow-hidden flex-1 mr-4">
                      <CustomCheckbox
                        checked={file.selected}
                        onChange={() => onToggleFile(file.id)}
                      />

                      <div className="p-1.5 rounded-lg bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-white/[0.06] flex-shrink-0">
                        {getCategoryIcon(file.category, file.isSensitive)}
                      </div>

                      <div className="overflow-hidden flex-1">
                        <div className="flex items-center space-x-2">
                          <span className="font-semibold text-slate-800 dark:text-slate-200 truncate font-mono">
                            {file.fileName}
                          </span>
                          {file.isSensitive && (
                            <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 font-sans font-bold">
                              SECRET
                            </span>
                          )}
                          {file.projectName && (
                            <span className="text-[10px] px-1.5 py-0.2 rounded bg-cyan-500/10 dark:bg-cyan-950/60 text-cyan-700 dark:text-cyan-300 border border-cyan-500/25 font-mono">
                              {file.projectName}
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono truncate" title={file.originalPath}>
                          {file.originalPath}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-4 flex-shrink-0 text-slate-500 dark:text-slate-400 font-mono text-[11px] tabular-nums">
                      <span>
                        {file.size > 1024 * 1024
                          ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
                          : `${Math.round(file.size / 1024)} KB`}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* High-Performance Pagination Bar */}
          {totalPages > 1 && (
            <div className="p-2.5 px-4 bg-slate-100/70 dark:bg-black/30 border-t border-slate-200 dark:border-white/[0.06] flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-500 dark:text-slate-400 select-none">
              <span className="text-[11px]">
                Showing {((currentPage - 1) * pageSize) + 1}–{Math.min(currentPage * pageSize, filteredFiles.length)} of <span className="text-slate-800 dark:text-slate-200 font-bold">{filteredFiles.length.toLocaleString()}</span> files
              </span>

              <div className="flex items-center space-x-1.5">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(1)}
                  className="px-2 py-1 text-[11px] rounded bg-slate-200/60 dark:bg-white/5 hover:bg-slate-300 dark:hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none transition-colors"
                >
                  « First
                </button>
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="px-2.5 py-1 text-[11px] rounded bg-slate-200/60 dark:bg-white/5 hover:bg-slate-300 dark:hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none transition-colors"
                >
                  ‹ Prev
                </button>
                <span className="px-2 text-[11px] font-bold text-slate-900 dark:text-white">
                  Page {currentPage} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="px-2.5 py-1 text-[11px] rounded bg-slate-200/60 dark:bg-white/5 hover:bg-slate-300 dark:hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none transition-colors"
                >
                  Next ›
                </button>
                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(totalPages)}
                  className="px-2 py-1 text-[11px] rounded bg-slate-200/60 dark:bg-white/5 hover:bg-slate-300 dark:hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none transition-colors"
                >
                  Last »
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right: Floating File Inspector Drawer */}
        {inspectedFile && (
          <div className="w-80 surface-card rounded-2xl p-5 space-y-4 border border-slate-200 dark:border-white/[0.08] hidden lg:flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-start justify-between">
                <div className="space-y-1 overflow-hidden">
                  <div className="flex items-center space-x-2">
                    <div className="p-1.5 rounded-lg bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-white/[0.06]">
                      {getCategoryIcon(inspectedFile.category, inspectedFile.isSensitive)}
                    </div>
                    <span className="text-xs font-bold text-slate-900 dark:text-white truncate font-mono">
                      {inspectedFile.fileName}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono block">
                    Classification: {inspectedFile.category.toUpperCase()}
                  </span>
                </div>
              </div>

              {/* Path previews */}
              <div className="space-y-3 text-xs">
                <div>
                  <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-[10px] uppercase font-bold tracking-wider mb-1">
                    <span>Original Absolute Path</span>
                    <button
                      type="button"
                      onClick={() => handleCopyPath(inspectedFile.originalPath)}
                      className="text-slate-400 hover:text-cyan-500 transition-colors"
                      title="Copy path"
                    >
                      {copiedPath ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                    </button>
                  </div>
                  <p className="p-2.5 rounded-xl bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-white/[0.06] font-mono text-[11px] text-slate-800 dark:text-slate-300 break-all leading-relaxed select-text">
                    {inspectedFile.originalPath}
                  </p>
                </div>

                <div>
                  <span className="text-slate-500 dark:text-slate-400 text-[10px] uppercase font-bold tracking-wider block mb-1">
                    Archive Target Location
                  </span>
                  <p className="p-2.5 rounded-xl bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-white/[0.06] font-mono text-[11px] text-cyan-600 dark:text-cyan-300 break-all leading-relaxed">
                    {inspectedFile.archivePath}
                  </p>
                </div>
              </div>

              {/* Metadata specs */}
              <div className="p-3 rounded-xl bg-slate-100/80 dark:bg-black/30 border border-slate-200 dark:border-white/[0.06] space-y-2 text-xs font-mono">
                <div className="flex justify-between text-slate-500 dark:text-slate-400">
                  <span>Byte Size</span>
                  <span className="text-slate-900 dark:text-white font-bold tabular-nums">
                    {inspectedFile.size.toLocaleString()} bytes
                  </span>
                </div>
                <div className="flex justify-between text-slate-500 dark:text-slate-400">
                  <span>Last Modified</span>
                  <span className="text-slate-800 dark:text-slate-300">
                    {inspectedFile.modifiedTime ? inspectedFile.modifiedTime.split('T')[0] : 'N/A'}
                  </span>
                </div>
                <div className="flex justify-between text-slate-500 dark:text-slate-400">
                  <span>Staged Status</span>
                  <span className={inspectedFile.selected ? 'text-cyan-600 dark:text-cyan-400 font-bold' : 'text-slate-400 dark:text-slate-500'}>
                    {inspectedFile.selected ? 'INCLUDED' : 'EXCLUDED'}
                  </span>
                </div>
              </div>

              {inspectedFile.isSensitive && (
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs space-y-1">
                  <div className="flex items-center space-x-1.5 font-bold">
                    <ShieldAlert className="w-4 h-4 text-amber-500" />
                    <span>Security Warning</span>
                  </div>
                  <p className="text-[11px] text-amber-800 dark:text-amber-200/80 leading-relaxed font-sans">
                    {inspectedFile.sensitiveReason || 'Potential private key, credential, or token.'}
                  </p>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => onToggleFile(inspectedFile.id)}
              className={`w-full py-2 rounded-xl font-bold text-xs flex items-center justify-center space-x-2 transition-all ${
                inspectedFile.selected
                  ? 'bg-slate-200 dark:bg-white/[0.06] hover:bg-slate-300 dark:hover:bg-white/[0.1] text-slate-700 dark:text-slate-300'
                  : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-[0_0_15px_rgba(6,182,212,0.25)]'
              }`}
            >
              <span>{inspectedFile.selected ? 'Exclude from Backup' : 'Include in Backup'}</span>
            </button>
          </div>
        )}
      </div>

      {/* Persistent Bottom Staging Action Bar */}
      <div className="p-4 rounded-2xl surface-card flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg">
        <div className="flex items-center space-x-4 text-xs">
          <div>
            <span className="text-slate-500 dark:text-slate-400">Staged: </span>
            <span className="font-bold text-slate-900 dark:text-white font-mono tabular-nums">{selectedCount.toLocaleString()}</span>
            <span className="text-slate-400 dark:text-slate-500"> / {files.length.toLocaleString()} files</span>
          </div>
          <div className="h-4 w-px bg-slate-300 dark:bg-white/10" />
          <div>
            <span className="text-slate-500 dark:text-slate-400">Uncompressed: </span>
            <span className="font-bold text-cyan-600 dark:text-cyan-400 font-mono tabular-nums">{selectedMb} MB</span>
          </div>
          <div className="h-4 w-px bg-slate-300 dark:bg-white/10" />
          <div>
            <span className="text-slate-500 dark:text-slate-400">Estimated Archive: </span>
            <span className="font-bold text-blue-600 dark:text-blue-400 font-mono tabular-nums">~{estimatedZipMb} MB</span>
          </div>
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onProceedToPackage}
          disabled={selectedCount === 0}
          className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-cyan-500 hover:from-cyan-300 hover:to-cyan-400 disabled:opacity-50 text-slate-950 font-bold text-xs flex items-center justify-center space-x-2 shadow-[0_0_20px_rgba(6,182,212,0.3)] transition-all"
        >
          <span>Configure Packaging</span>
          <ArrowRight className="w-4 h-4 stroke-[2.5]" />
        </motion.button>
      </div>
    </motion.div>
  );
};
