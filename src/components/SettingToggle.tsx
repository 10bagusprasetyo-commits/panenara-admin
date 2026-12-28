import React from 'react';

interface SettingToggleProps {
  label: string;
  description?: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
}

export const SettingToggle: React.FC<SettingToggleProps> = ({
  label,
  description,
  checked,
  disabled,
  onChange,
}) => (
  <div className="setting-row">
    <div>
      <div style={{ fontWeight: 600, fontSize: 14 }}>{label}</div>
      {description && (
        <div style={{ fontSize: 12.5, color: 'var(--mut)', marginTop: 2 }}>
          {description}
        </div>
      )}
    </div>
    <label className="switch" aria-label={label}>
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="slider" />
    </label>
  </div>
);
