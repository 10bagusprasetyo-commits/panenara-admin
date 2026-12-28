import React from 'react';

export interface BarDatum {
  label: string;
  value: number;
  displayValue?: string;
  highlight?: boolean;
}

interface SimpleBarChartProps {
  data: BarDatum[];
}

export const SimpleBarChart: React.FC<SimpleBarChartProps> = ({ data }) => {
  const maxVal = Math.max(1, ...data.map((d) => d.value));

  return (
    <div className="bar-chart" role="img" aria-label="Grafik batang volume bulanan">
      {data.map((d) => {
        const pct = Math.max(6, Math.round((d.value / maxVal) * 100));
        return (
          <div className="bar-col" key={d.label}>
            <div className="bar-val">{d.displayValue ?? d.value}</div>
            <div className="bar-track">
              <div
                className={`bar-fill${d.highlight ? ' highlight' : ''}`}
                style={{ height: `${pct}%` }}
                title={`${d.label}: ${d.displayValue ?? d.value}`}
              />
            </div>
            <div className="bar-label">{d.label}</div>
          </div>
        );
      })}
    </div>
  );
};
