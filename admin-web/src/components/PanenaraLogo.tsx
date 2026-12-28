import React from 'react';

interface PanenaraLogoProps {
  width?: number;
  height?: number;
  onDark?: boolean;
}

export const PanenaraLogo: React.FC<PanenaraLogoProps> = ({
  width = 28,
  height = 42,
  onDark,
}) => {
  const grainColor = onDark ? '#e4efe3' : 'var(--logo-grain, #2f6b3f)';
  const amberColor = '#e8a33d';

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 48 72"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* 3 pasang bulir padi */}
      {[25, 40, 55].map((cy) => (
        <React.Fragment key={cy}>
          <ellipse
            cx={15.5}
            cy={cy}
            rx={6}
            ry={10}
            transform={`rotate(-35 15.5 ${cy})`}
            fill={grainColor}
          />
          <ellipse
            cx={32.5}
            cy={cy}
            rx={6}
            ry={10}
            transform={`rotate(35 32.5 ${cy})`}
            fill={grainColor}
          />
        </React.Fragment>
      ))}
      {/* Batang */}
      <rect x={22.5} y={14} width={3} height={57} rx={1.5} fill={grainColor} />
      {/* Bulir puncak (oranye bulir) */}
      <ellipse cx={24} cy={10} rx={5} ry={9.5} fill={amberColor} />
    </svg>
  );
};

interface PanenBrandProps {
  subtitle: string;
  onDark?: boolean;
}

export const PanenBrand: React.FC<PanenBrandProps> = ({ subtitle, onDark }) => (
  <div>
    <div className="brand-name" style={onDark ? { color: '#e6f0e4' } : undefined}>
      Pane<span style={onDark ? { color: '#e4efe3' } : undefined}>nara</span>
    </div>
    <div className="brand-sub" style={onDark ? { color: '#e6f0e4' } : undefined}>
      {subtitle}
    </div>
  </div>
);
