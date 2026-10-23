import React, { useState, useEffect } from 'react';
import {
  FileSpreadsheet,
  HardDrive,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  ShieldCheck,
  TableProperties,
  ArrowUpRight,
  Database,
  Cloud,
  Download,
  Upload,
  Play,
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
  const [actionInProgress, setActionInProgress] = useState<string>('');

  const getAuthHeader = () => {
    return sessionToken ? { Authorization: `Bearer ${sessionToken}` } : {};
  };

  const fetchStatus = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/sync/status', {
        headers: getAuthHeader(),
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

  const handlePush = async () => {
    setActionInProgress('push');
    try {
      const res = await fetch('/api/admin/sync/push', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
      });
      const data = await res.json();
      if (res.ok && data.success) {
        if (onSuccessBanner) onSuccessBanner('Successfully pushed all database records to Google Sheets tabs!');
        fetchStatus();
      } else {
        throw new Error(data.error || 'Push failed');
      }
    } catch (err: any) {
      if (onErrorBanner) onErrorBanner(err.message || 'Failed to push to Google Sheets');
    } finally {
      setActionInProgress('');
    }
  };

  const handlePull = async () => {
    setActionInProgress('pull');
    try {
      const res = await fetch('/api/admin/sync/pull', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
      });
      const data = await res.json();
      if (res.ok && data.success) {
        if (onSuccessBanner) onSuccessBanner(data.message || 'Inspection complete: Sheet data ready for disaster recovery.');
        fetchStatus();
      } else {
        throw new Error(data.error || 'Pull failed');
      }
    } catch (err: any) {
      if (onErrorBanner) onErrorBanner(err.message || 'Failed to pull from Google Sheets');
    } finally {
      setActionInProgress('');
    }
  };

  const handleTestWrite = async () => {
    setActionInProgress('test');
    try {
      const res = await fetch('/api/admin/sync/test', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
      });
      const data = await res.json();
      if (res.ok && data.success) {
        if (onSuccessBanner) onSuccessBanner(`Test row written successfully (Probe Token: ${data.testKey})!`);
        fetchStatus();
      } else {
        throw new Error(data.error || 'Test write failed');
      }
    } catch (err: any) {
      if (onErrorBanner) onErrorBanner(err.message || 'Test write failed');
    } finally {
      setActionInProgress('');
    }
  };

  const allTabs = [
    'Users',
    'Bookings',
    'DesktopQuotes',
    'Leads',
    'Notifications',
    'AuditLogs',
    'SiteSettings',
    'Products',
    'Services',
    'Payments',
    'SyncLog',
  ];

  const perTab = syncStatus?.perTab || {};

  return (
    <div className="bg-white dark:bg-[#111c2e] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
      {/* Header */}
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
              Write-through synchronization from MongoDB Atlas to Google Sheets (11 Tabs) &amp; Drive
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Badge
            variant={syncStatus?.activeMode === 'service_account' ? 'success' : 'primary'}
            size="sm"
            className="font-bold flex items-center gap-1.5"
          >
            <Cloud className="size-3.5" />
            <span>
              {syncStatus?.activeMode === 'service_account'
                ? 'GCP Service Account Active'
                : 'Local Mirror Engine Active'}
            </span>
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
              11 Mirror Tabs
            </span>
          </div>
          <p className="font-mono text-xs text-slate-800 dark:text-slate-200 truncate select-all">
            {syncStatus?.sheetId || '12zqFF4LJR0op1NEPpcYpYIdZujrnh0QmNTNW0tRbg7w'}
          </p>
          {syncStatus?.sheetUrl && (
            <a
              href={syncStatus.sheetUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400 hover:underline font-semibold"
            >
              <span>Open Google Sheet in Workspace</span>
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
            Quotes · Invoices · Backups · Uploads
          </p>
          {syncStatus?.driveFolderUrl && (
            <a
              href={syncStatus.driveFolderUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400 hover:underline font-semibold"
            >
              <span>Open Drive Storage</span>
              <ArrowUpRight className="size-3.5" />
            </a>
          )}
        </div>
      </div>

      {/* 11 Mirror Tabs Status Grid */}
      <div className="space-y-3">
        <div className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <TableProperties className="size-4 text-slate-500" />
            <span>Synchronized Mirror Tabs &amp; Health</span>
          </span>
          <span className="text-slate-500 text-[11px] font-normal">
            Row 1 frozen headers auto-provisioned
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
          {allTabs.map((tab) => {
            const info = perTab[tab] || {};
            const isOk = info.status === 'ok';
            const isError = info.status === 'error';

            return (
              <div
                key={tab}
                className={`p-3 rounded-xl border flex items-center justify-between transition-colors ${
                  isError
                    ? 'border-rose-300 bg-rose-50/50 dark:border-rose-900/60 dark:bg-rose-950/30'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80'
                }`}
              >
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                    {tab}
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                    {info.rows !== undefined ? `${info.rows} writes` : 'active'}
                  </div>
                </div>

                {isError ? (
                  <AlertCircle className="size-4 text-rose-500 shrink-0" />
                ) : (
                  <CheckCircle2 className="size-4 text-emerald-500 shrink-0" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 4 Action Buttons Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
        <div className="text-xs text-slate-500 dark:text-slate-400">
          Last Synced: {syncStatus?.lastSync ? new Date(syncStatus.lastSync).toLocaleTimeString() : 'Ready'}
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          {/* Button 1: Refresh Status */}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={fetchStatus}
            isLoading={loading}
            leftIcon={<RefreshCw className="size-3.5" />}
          >
            Check Status
          </Button>

          {/* Button 2: Test Write */}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleTestWrite}
            isLoading={actionInProgress === 'test'}
            leftIcon={<Play className="size-3.5" />}
          >
            Test Row
          </Button>

          {/* Button 3: Pull Data */}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handlePull}
            isLoading={actionInProgress === 'pull'}
            leftIcon={<Download className="size-3.5" />}
          >
            Pull Backup
          </Button>

          {/* Button 4: Full Push */}
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={handlePush}
            isLoading={actionInProgress === 'push'}
            leftIcon={<Upload className="size-3.5" />}
          >
            Push to Sheet
          </Button>
        </div>
      </div>
    </div>
  );
};
export default GoogleSyncSection;
