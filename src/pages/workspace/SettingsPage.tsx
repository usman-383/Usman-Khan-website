import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Archive, Download, LogOut, Save, ShieldAlert, Upload } from 'lucide-react';
import { Badge, Button, Card, ConfirmDialog, Input, SectionHeading } from '../../components/ui';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import {
  applyFilesZipBackup,
  applyStructuredBackup,
  downloadStructuredBackup,
  exportUploadedFilesZip,
  parseFilesZipBackup,
  parseStructuredBackup,
} from '../../services/backupService';
import type { ParsedFilesBackup, StructuredBackupPayload } from '../../services/backupService';
import {
  getDefaultPreferences,
  getPreferences,
  updatePreferences,
} from '../../services/localStorageService';
import { formatShortDate } from '../../utils/format';

/**
 * Workspace Settings page for preferences, independent JSON/ZIP backups, and logout.
 */
export function SettingsPage() {
  const { logout } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();

  const initialPrefs = getPreferences().data ?? getDefaultPreferences();
  const [displayName, setDisplayName] = useState(initialPrefs.displayName);
  const [institution, setInstitution] = useState(initialPrefs.institution);
  const [currentSemester, setCurrentSemester] = useState(initialPrefs.currentSemester);
  const [compactView, setCompactView] = useState(initialPrefs.compactView);

  const [pendingJsonBackup, setPendingJsonBackup] = useState<StructuredBackupPayload | null>(null);
  const [pendingZipBackup, setPendingZipBackup] = useState<ParsedFilesBackup | null>(null);
  const [zipBusy, setZipBusy] = useState(false);

  const handleSavePreferences = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const res = updatePreferences({
      displayName: displayName.trim() || 'Usman Khan',
      institution: institution.trim(),
      currentSemester: currentSemester.trim(),
      compactView,
    });
    if (res.ok) {
      notify('Workspace preferences saved.', 'success');
    } else {
      notify(res.error ?? 'Failed to save preferences.', 'error');
    }
  };

  const handleJsonSelect = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const res = parseStructuredBackup(String(reader.result ?? ''));
      if (!res.ok || !res.data) {
        notify(res.error ?? 'Invalid JSON backup.', 'error');
        return;
      }
      if (res.error) notify(res.error, 'info');
      setPendingJsonBackup(res.data);
    };
    reader.readAsText(file);
  };

  const confirmJsonRestore = () => {
    if (!pendingJsonBackup) return;
    const res = applyStructuredBackup(pendingJsonBackup);
    if (res.ok) {
      if (res.data?.preferences) {
        setDisplayName(res.data.preferences.displayName);
        setInstitution(res.data.preferences.institution);
        setCurrentSemester(res.data.preferences.currentSemester);
        setCompactView(res.data.preferences.compactView);
      }
      notify('Structured JSON backup restored.', 'success');
    } else {
      notify(res.error ?? 'Failed to restore JSON backup.', 'error');
    }
    setPendingJsonBackup(null);
  };

  const handleExportZip = async () => {
    setZipBusy(true);
    const res = await exportUploadedFilesZip();
    setZipBusy(false);
    if (res.ok) {
      notify(`Exported ${res.data ?? 0} file(s) to ZIP archive.`, 'success');
    } else {
      notify(res.error ?? 'Failed to export ZIP archive.', 'error');
    }
  };

  const handleZipSelect = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setZipBusy(true);
    const res = await parseFilesZipBackup(file);
    setZipBusy(false);
    if (!res.ok || !res.data) {
      notify(res.error ?? 'Invalid ZIP archive.', 'error');
      return;
    }
    if (res.error) notify(res.error, 'info');
    setPendingZipBackup(res.data);
  };

  const confirmZipRestore = async () => {
    if (!pendingZipBackup) return;
    setZipBusy(true);
    const res = await applyFilesZipBackup(pendingZipBackup);
    setZipBusy(false);
    if (res.ok) {
      notify(`Restored ${res.data ?? 0} file(s) into IndexedDB.`, 'success');
    } else {
      notify(res.error ?? 'Failed to restore files.', 'error');
    }
    setPendingZipBackup(null);
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="space-y-8">
      <SectionHeading
        eyebrow="Workspace Configuration"
        title="Settings & Backups"
        description="Manage local profile preferences, export/restore academic records, and back up uploaded PDFs."
      />

      {/* Local Profile & Preferences */}
      <Card surface="white" padding="lg">
        <form onSubmit={handleSavePreferences} className="space-y-5">
          <div className="flex items-center justify-between border-b border-warm-charcoal/10 pb-3">
            <h2 className="font-serif text-xl font-medium text-warm-charcoal">
              Local Profile &amp; Preferences
            </h2>
            <Badge variant="cream">LocalStorage</Badge>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Display Name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
            />
            <Input
              label="Current Semester"
              value={currentSemester}
              onChange={(e) => setCurrentSemester(e.target.value)}
            />
            <div className="sm:col-span-2">
              <Input
                label="Institution"
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
              />
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-sm text-warm-charcoal">
            <input
              type="checkbox"
              checked={compactView}
              onChange={(e) => setCompactView(e.target.checked)}
              className="h-4 w-4 rounded border-warm-charcoal/25"
            />
            <span>Use compact list spacing preference</span>
          </label>

          <div className="flex justify-end">
            <Button type="submit" size="sm" variant="primary" leftIcon={<Save className="h-3.5 w-3.5" />}>
              Save Preferences
            </Button>
          </div>
        </form>
      </Card>

      {/* Independent Backup & Restore */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card surface="white" padding="lg" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl font-medium text-warm-charcoal">
              Academic Records (JSON)
            </h2>
            <Badge variant="neutral">v1</Badge>
          </div>
          <p className="text-sm leading-relaxed text-warm-muted">
            Export or restore subjects, assignments, lecture notes, learning resources, and
            preferences independently from uploaded PDFs.
          </p>
          <div className="flex flex-wrap gap-2.5 pt-2">
            <Button
              size="sm"
              variant="primary"
              leftIcon={<Download className="h-3.5 w-3.5" />}
              onClick={downloadStructuredBackup}
            >
              Export JSON Backup
            </Button>
            <label className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-pill border border-warm-charcoal/20 bg-warm-white px-3.5 text-xs font-medium text-warm-charcoal transition-colors hover:bg-warm-cream/60">
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Import JSON Backup</span>
              <input
                type="file"
                accept=".json,application/json"
                onChange={handleJsonSelect}
                className="hidden"
              />
            </label>
          </div>
        </Card>

        <Card surface="white" padding="lg" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl font-medium text-warm-charcoal">
              Uploaded Files (ZIP)
            </h2>
            <Badge variant="cream">IndexedDB</Badge>
          </div>
          <p className="text-sm leading-relaxed text-warm-muted">
            Export all course outline PDFs and library documents as a ZIP archive, or restore them
            into IndexedDB.
          </p>
          <div className="flex flex-wrap gap-2.5 pt-2">
            <Button
              size="sm"
              variant="primary"
              isLoading={zipBusy}
              leftIcon={<Archive className="h-3.5 w-3.5" />}
              onClick={() => void handleExportZip()}
            >
              Export Files (ZIP)
            </Button>
            <label className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-pill border border-warm-charcoal/20 bg-warm-white px-3.5 text-xs font-medium text-warm-charcoal transition-colors hover:bg-warm-cream/60">
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Restore Files (ZIP)</span>
              <input
                type="file"
                accept=".zip,application/zip"
                onChange={(e) => void handleZipSelect(e)}
                className="hidden"
              />
            </label>
          </div>
        </Card>
      </div>

      {/* Session & Notice */}
      <Card surface="cream" padding="lg" className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-warm-crimson" aria-hidden="true" />
          <div className="text-xs leading-relaxed text-warm-muted">
            <p className="font-medium text-warm-charcoal">Browser-Only Storage &amp; Session</p>
            <p>
              All workspace records stay in this browser&apos;s LocalStorage and IndexedDB. Export
              JSON and ZIP backups regularly.
            </p>
          </div>
        </div>
        <Button
          size="sm"
          variant="danger"
          leftIcon={<LogOut className="h-3.5 w-3.5" />}
          onClick={handleLogout}
        >
          Logout
        </Button>
      </Card>

      {/* JSON Backup Preview & Overwrite Confirmation */}
      <ConfirmDialog
        open={pendingJsonBackup !== null}
        title="Restore JSON Backup?"
        confirmLabel="Overwrite & Restore"
        description={
          pendingJsonBackup
            ? `Backup exported on ${formatShortDate(pendingJsonBackup.exportedAt)}. Contents: ${pendingJsonBackup.counts.subjects} subject(s), ${pendingJsonBackup.counts.assignments} assignment(s), ${pendingJsonBackup.counts.notes} note(s), and ${pendingJsonBackup.counts.resources} resource(s). Restoring will overwrite your current LocalStorage records.`
            : ''
        }
        onConfirm={confirmJsonRestore}
        onCancel={() => setPendingJsonBackup(null)}
      />

      {/* ZIP Files Preview & Restore Confirmation */}
      <ConfirmDialog
        open={pendingZipBackup !== null}
        title="Restore Uploaded Files?"
        confirmLabel="Restore Files"
        description={
          pendingZipBackup
            ? `Archive exported on ${formatShortDate(pendingZipBackup.manifest.exportedAt)} containing ${pendingZipBackup.records.length} file(s). Matching file IDs in IndexedDB will be overwritten.`
            : ''
        }
        onConfirm={() => void confirmZipRestore()}
        onCancel={() => setPendingZipBackup(null)}
      />
    </div>
  );
}
