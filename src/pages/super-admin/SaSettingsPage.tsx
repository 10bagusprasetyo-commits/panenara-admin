import React, { useCallback, useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { ErrorState, LoadingState } from '../../components/AsyncState';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { DataPanel } from '../../components/DataPanel';
import { SettingToggle } from '../../components/SettingToggle';
import { useToast } from '../../contexts/ToastContext';
import { settingsRepo } from '../../services/repositories';
import type { SystemSetting } from '../../types';

export const SaSettingsPage: React.FC = () => {
  const { showToast } = useToast();
  const [settings, setSettings] = useState<SystemSetting[]>([]);
  const [draftParams, setDraftParams] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [confirmSave, setConfirmSave] = useState(false);
  const [pendingToggle, setPendingToggle] = useState<{
    setting: SystemSetting;
    nextVal: boolean;
  } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await settingsRepo.getSettings();
      setSettings(data);
      const params: Record<string, string> = {};
      data.forEach((s) => {
        if (typeof s.value === 'string') params[s.key] = s.value;
      });
      setDraftParams(params);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat pengaturan.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const applyToggle = async () => {
    if (!pendingToggle) return;
    setSaving(true);
    try {
      await settingsRepo.updateSettings({
        [pendingToggle.setting.key]: pendingToggle.nextVal,
      });
      setSettings((prev) =>
        prev.map((s) =>
          s.key === pendingToggle.setting.key
            ? { ...s, value: pendingToggle.nextVal }
            : s,
        ),
      );
      showToast(`"${pendingToggle.setting.label}" diperbarui.`);
      setPendingToggle(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menyimpan pengaturan.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const applyParams = async () => {
    setSaving(true);
    try {
      await settingsRepo.updateSettings(draftParams);
      showToast('Parameter sistem berhasil disimpan.');
      setConfirmSave(false);
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menyimpan parameter.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  const toggles = settings.filter((s) => typeof s.value === 'boolean');
  const params = settings.filter((s) => typeof s.value !== 'boolean');

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Pengaturan Sistem</h1>
          <p className="page-subtitle">
            Konfigurasi keamanan, penilaian AI, notifikasi, dan parameter operasional lelang.
          </p>
        </div>
      </div>

      <div className="two-col">
        <DataPanel title="Kontrol Fitur & Keamanan">
          {toggles.map((s) => (
            <SettingToggle
              key={s.key}
              label={s.label}
              description={s.description}
              checked={Boolean(s.value)}
              disabled={saving}
              onChange={(nextVal) => setPendingToggle({ setting: s, nextVal })}
            />
          ))}
        </DataPanel>

        <DataPanel
          title="Parameter Lelang & Platform"
          actions={
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setConfirmSave(true)}
              disabled={saving}
            >
              <Save size={14} /> Simpan
            </button>
          }
        >
          {params.map((s) => (
            <div className="field" key={s.key}>
              <label htmlFor={`param-${s.key}`}>{s.label}</label>
              <input
                id={`param-${s.key}`}
                className="input"
                value={draftParams[s.key] ?? ''}
                onChange={(e) =>
                  setDraftParams((prev) => ({ ...prev, [s.key]: e.target.value }))
                }
              />
            </div>
          ))}
        </DataPanel>
      </div>

      <ConfirmDialog
        open={Boolean(pendingToggle)}
        title="Konfirmasi Perubahan"
        message={`Ubah "${pendingToggle?.setting.label}" menjadi ${
          pendingToggle?.nextVal ? 'AKTIF' : 'NONAKTIF'
        }?`}
        confirmLabel="Ya, Ubah"
        loading={saving}
        onCancel={() => setPendingToggle(null)}
        onConfirm={applyToggle}
      />

      <ConfirmDialog
        open={confirmSave}
        title="Simpan Parameter Sistem?"
        message="Perubahan biaya layanan, durasi lelang, dan batas pembayaran akan berlaku untuk transaksi berikutnya."
        confirmLabel="Simpan Parameter"
        loading={saving}
        onCancel={() => setConfirmSave(false)}
        onConfirm={applyParams}
      />
    </div>
  );
};
