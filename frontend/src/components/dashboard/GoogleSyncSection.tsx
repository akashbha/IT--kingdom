import React, { useState, useEffect } from 'react';
import {
  FileSpreadsheet,
  HardDrive,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  ShieldCheck,
  FolderTree,
  TableProperties,
  ArrowUpRight,
  Database,
  Cloud,
} from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';

interface GoogleSyncSectionProps {
  sessionToken?: string;
  onSuccessBanner?: (msg: string) => void;
  onErrorBanner?: (msg: string) => void;
}

export const GoogleSyncSection: React.FC<GoogleSyncSectionProps> = ({
  sessionToken,
  onSuccessBanner,
  onErrorBanner,
}) => {
  const [syncStatus, setSyncStatus] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [isPushing, setIsPushing] = useState(false);

  const fetchStatus = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/sync/status', {
        headers: sessionToken ? { Authorization: `Bearer ${sessionToken}` } : {},
      });
      const data = await res.json();
      if (data.success) {
        setSyncStatus(data);
      }
    } catch (e: any) {
      console.debug('Failed to fetch sync status:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, [sessionToken]);

  const handlePushAll = async () => {
    setIsPushing(true);
    try {
      const res = await fetch('/api/sync/push', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(sessionToken ? { Authorization: `Bearer ${sessionToken}` } : {}),
        },
      });
      const data = await res.json();
      if (res.ok && data.success) {
        if (onSuccessBanner) onSuccessBanner('Successfully pushed all records to Google Sheets tabs!');
        fetchStatus();
      } else {
        throw new Error(data.error || 'Push failed');
      }
    } catch (err: any) {
      if (onErrorBanner) onErrorBanner(err.message || 'Failed to sync to Google Sheets');
    } finally {
      setIsPushing(false);
    }
  };

  const tabs = syncStatus?.tabs || [
    'Bookings',
    'Leads',
    'DesktopQuotes',
    'RepairJobs',
    'Products',
    'Services',
    'BlogPosts',
    'Settings',
    'Payments',
    'AuditLogs',
  ];

  const spreadsheetId = syncStatus?.spreadsheetId || '1_bXyITK... (Configured via env)';
  const driveFolderId = syncStatus?.driveFolderId || 'root/ITKingdom';

  return (
    <div className="bg-white dark:bg-[#111c2e] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="size-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-900 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <FileSpreadsheet className="size-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              Google Workspace Live Data Mirror
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Real-time synchronization between MongoDB Atlas and Google Sheets (10 Tabs) &amp; Drive
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Badge
            variant={syncStatus?.isConnected ? 'success' : 'primary'}
            size="sm"
            className="font-bold flex items-center gap-1.5"
          >
            <Cloud className="size-3.5" />
            <span>{syncStatus?.isConnected ? 'Live Mirror Active' : 'Connected to Engine'}</span>
          </Badge>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={fetchStatus}
            isLoading={loading}
            leftIcon={<RefreshCw className="size-3.5" />}
          >
            Refresh
          </Button>
        </div>
      </div>

      {/* Target Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Google Sheets Target */}
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <FileSpreadsheet className="size-4 text-emerald-600" />
              <span>Target Google Spreadsheet</span>
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-400 font-bold">
              10 Mirror Tabs
            </span>
          </div>
          <p className="font-mono text-xs text-slate-800 dark:text-slate-200 truncate select-all">
            {spreadsheetId}
          </p>
          {syncStatus?.spreadsheetId && (
            <a
              href={`https://docs.google.com/spreadsheets/d/${syncStatus.spreadsheetId}/edit`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400 hover:underline font-semibold"
            >
              <span>Open Google Sheet</span>
              <ArrowUpRight className="size-3.5" />
            </a>
          )}
        </div>

        {/* Google Drive Target */}
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <HardDrive className="size-4 text-blue-600" />
              <span>Google Drive Folder Architecture</span>
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-400 font-bold">
              /ITKingdom/
            </span>
          </div>
          <p className="font-mono text-xs text-slate-800 dark:text-slate-200 truncate select-all">
            {driveFolderId}
          </p>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            Subfolders: /Quotes, /Invoices, /Backups, /Uploads
          </div>
        </div>
      </div>

      {/* 10 Mirror Tabs Grid */}
      <div className="space-y-3">
        <div className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <TableProperties className="size-4 text-slate-500" />
            <span>Synchronized Workspace Tabs</span>
          </span>
          <span className="text-slate-500 text-[11px] font-normal">
            Auto-created if absent in target spreadsheet
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {tabs.map((tab: string) => (
            <div
              key={tab}
              className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 flex items-center justify-between"
            >
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                {tab}
              </span>
              <CheckCircle2 className="size-3.5 text-emerald-500 shrink-0" />
            </div>
          ))}
        </div>
      </div>

      {/* Action Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
        <div className="text-xs text-slate-500 dark:text-slate-400">
          Last Mirror Check: {syncStatus?.timestamp ? new Date(syncStatus.timestamp).toLocaleTimeString() : 'Just now'}
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <Button
            type="button"
            variant="primary"
            onClick={handlePushAll}
            isLoading={isPushing}
            leftIcon={<Database className="size-4" />}
            className="w-full sm:w-auto"
          >
            Push All Collections to Google Sheets
          </Button>
        </div>
      </div>
    </div>
  );
};
export default GoogleSyncSection;
