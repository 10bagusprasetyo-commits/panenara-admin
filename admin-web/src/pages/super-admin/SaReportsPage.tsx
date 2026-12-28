import React, { useCallback, useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { ErrorState, LoadingState } from '../../components/AsyncState';
import { DataPanel } from '../../components/DataPanel';
import { SimpleBarChart } from '../../components/SimpleBarChart';
import { StatCard } from '../../components/StatCard';
import { StatusPill } from '../../components/StatusPill';
import { useToast } from '../../contexts/ToastContext';
import { reportRepo } from '../../services/repositories';
import type { MonthlyVolume, TopCommodity } from '../../types';

export const SaReportsPage: React.FC = () => {
  const { showToast } = useToast();
  const [volumes, setVolumes] = useState<MonthlyVolume[]>([]);
  const [commodities, setCommodities] = useState<TopCommodity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [v, c] = await Promise.all([
        reportRepo.getMonthlyVolume(),
        reportRepo.getTopCommodities(),
      ]);
      setVolumes(v);
      setCommodities(c);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat laporan.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleExportCsv = () => {
    const header = 'Komoditas,Volume,Nilai,Pertumbuhan\n';
    const rows = commodities
      .map((c) => `"${c.name}","${c.volume}","${c.value}","${c.growth}"`)
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'laporan-komoditas-panenara.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Laporan CSV berhasil diunduh.');
  };

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Laporan Keseluruhan</h1>
          <p className="page-subtitle">
            Ringkasan nilai transaksi, lelang, investasi tani, dan komoditas teratas.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={handleExportCsv}>
          <Download size={16} /> Ekspor CSV
        </button>
      </div>

      <div className="stats-grid">
        <StatCard label="Nilai transaksi (Okt)" value="Rp 4,82 M" subtitle="+17%" hero />
        <StatCard label="Lelang selesai" value="1.208" subtitle="Tingkat sukses 91%" />
        <StatCard label="Dana investasi tani" value="Rp 1,36 M" subtitle="64 proyek berjalan" />
        <StatCard label="Pendapatan platform" value="Rp 118 jt" subtitle="Biaya layanan 2,5%" />
      </div>

      <div className="two-col">
        <DataPanel title="Volume transaksi bulanan (juta Rp)">
          <SimpleBarChart
            data={volumes.map((v, i) => ({
              label: v.month,
              value: v.valueMillions,
              displayValue: `${(v.valueMillions / 1000).toFixed(2)} M`,
              highlight: i === volumes.length - 1,
            }))}
          />
        </DataPanel>

        <DataPanel title="Komoditas teratas">
          <div className="table-wrap">
            <table style={{ minWidth: 420 }}>
              <thead>
                <tr>
                  <th>Komoditas</th>
                  <th>Volume</th>
                  <th>Nilai</th>
                  <th>Tren</th>
                </tr>
              </thead>
              <tbody>
                {commodities.map((c) => (
                  <tr key={c.name}>
                    <td>
                      <strong>{c.name}</strong>
                    </td>
                    <td>{c.volume}</td>
                    <td>{c.value}</td>
                    <td>
                      <StatusPill
                        label={c.growth}
                        variant={c.growthPositive ? 'ok' : 'bd'}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </DataPanel>
      </div>
    </div>
  );
};
