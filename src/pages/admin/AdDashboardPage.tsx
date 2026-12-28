import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState, ErrorState, LoadingState } from '../../components/AsyncState';
import { AvatarInitials } from '../../components/AvatarInitials';
import { DataPanel } from '../../components/DataPanel';
import { StatCard } from '../../components/StatCard';
import { StatusPill } from '../../components/StatusPill';
import { opsRepo } from '../../services/repositories';
import type { OpsDashboardStats } from '../../types';

export const AdDashboardPage: React.FC = () => {
  const [stats, setStats] = useState<OpsDashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setStats(await opsRepo.getDashboard());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat ringkasan operasional.');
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
          <h1 className="page-title">Ringkasan Operasional</h1>
          <p className="page-subtitle">
            {stats.isLiveBackend
              ? 'Data verifikasi petani & pengguna diambil langsung dari backend Panenara.'
              : 'Pengelolaan operasional harian Panenara.'}
          </p>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard
          label="Menunggu verifikasi"
          value={stats.pendingVerifications}
          subtitle={stats.isLiveBackend ? 'Live dari backend' : 'Petani baru'}
          hero
        />
        {stats.isLiveBackend ? (
          <StatCard
            label="Total pengguna"
            value={stats.totalUsers ?? 0}
            subtitle="Live dari /api/api/users"
          />
        ) : (
          <StatCard
            label="Transaksi hari ini"
            value={stats.todayTransactions}
            subtitle="Rp 212 jt"
          />
        )}
        <StatCard
          label="Lelang berlangsung"
          value={stats.isLiveBackend ? '—' : stats.activeAuctions}
          subtitle={stats.isLiveBackend ? 'Endpoint belum tersedia' : '23 berakhir hari ini'}
        />
        <StatCard
          label="Pengaduan terbuka"
          value={stats.isLiveBackend ? '—' : stats.openComplaints}
          subtitle={stats.isLiveBackend ? 'Endpoint belum tersedia' : '3 prioritas tinggi'}
        />
      </div>

      <div className="two-col">
        <DataPanel
          title="Antrean verifikasi petani"
          actions={
            <Link to="/admin/verifikasi-petani" className="btn btn-outline btn-sm">
              Kelola Semua
            </Link>
          }
        >
          {stats.verificationQueue.length === 0 ? (
            <EmptyState label="Tidak ada antrean verifikasi yang menunggu." />
          ) : (
            stats.verificationQueue.map((item) => (
              <div className="list-item" key={`${item.name}-${item.subtitle}`}>
                <AvatarInitials name={item.name} size={34} />
                <div className="list-item-body">
                  <div className="list-item-title">{item.name}</div>
                  <div className="list-item-sub">{item.subtitle}</div>
                </div>
                <StatusPill label={item.pillLabel} variant={item.pillVariant} />
              </div>
            ))
          )}
        </DataPanel>

        <DataPanel title="Pengaduan terbaru">
          {stats.isLiveBackend ? (
            <EmptyState label="Endpoint pengaduan belum tersedia di backend saat ini." />
          ) : stats.recentComplaints.length === 0 ? (
            <EmptyState label="Tidak ada pengaduan terbaru." />
          ) : (
            stats.recentComplaints.map((item) => (
              <div className="list-item" key={item.title}>
                <div className="list-item-body">
                  <div className="list-item-title">{item.title}</div>
                  <div className="list-item-sub">{item.subtitle}</div>
                </div>
                <StatusPill label={item.pillLabel} variant={item.pillVariant} />
              </div>
            ))
          )}
        </DataPanel>
      </div>
    </div>
  );
};
