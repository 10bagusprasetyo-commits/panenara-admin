import React, { useCallback, useEffect, useState } from 'react';
import { EmptyState, ErrorState, LoadingState } from '../../components/AsyncState';
import { AvatarInitials } from '../../components/AvatarInitials';
import { DataPanel } from '../../components/DataPanel';
import { StatCard } from '../../components/StatCard';
import { StatusPill } from '../../components/StatusPill';
import { superAdminRepo } from '../../services/repositories';
import type { SuperDashboardStats } from '../../types';

export const SaDashboardPage: React.FC = () => {
  const [stats, setStats] = useState<SuperDashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setStats(await superAdminRepo.getDashboard());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat ringkasan.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!stats) return <EmptyState />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Ringkasan Sistem</h1>
          <p className="page-subtitle">
            Kontrol keseluruhan sistem Panenara secara waktu nyata.
          </p>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard
          label="Total pengguna"
          value={stats.totalUsers.toLocaleString('id-ID')}
          subtitle="+412 minggu ini"
          hero
        />
        <StatCard
          label="Admin aktif"
          value={stats.activeAdmins}
          subtitle="Operasional & sistem"
        />
        <StatCard
          label="Transaksi bulan ini"
          value={stats.monthlyTransactionValue}
          subtitle="+17% dari bulan lalu"
        />
        <StatCard
          label="Lelang berlangsung"
          value={stats.activeAuctions}
          subtitle="23 berakhir hari ini"
        />
      </div>

      <div className="two-col">
        <DataPanel title="Peringatan & persetujuan">
          {stats.alerts.length === 0 ? (
            <EmptyState label="Tidak ada peringatan baru." />
          ) : (
            stats.alerts.map((a) => (
              <div className="list-item" key={a.title}>
                <div className="list-item-body">
                  <div className="list-item-title">{a.title}</div>
                  <div className="list-item-sub">{a.subtitle}</div>
                </div>
                <StatusPill label={a.pillLabel} variant={a.pillVariant} />
              </div>
            ))
          )}
        </DataPanel>

        <DataPanel title="Aktivitas admin terbaru">
          {stats.recentActivities.length === 0 ? (
            <EmptyState label="Belum ada aktivitas terbaru." />
          ) : (
            stats.recentActivities.map((item) => (
              <div className="list-item" key={item.title}>
                <AvatarInitials name={item.title} size={34} />
                <div className="list-item-body">
                  <div className="list-item-title">{item.title}</div>
                  {item.subtitle && <div className="list-item-sub">{item.subtitle}</div>}
                </div>
              </div>
            ))
          )}
        </DataPanel>
      </div>
    </div>
  );
};
