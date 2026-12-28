import React from 'react';

interface DataPanelProps {
  title?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  style?: React.CSSProperties;
}

export const DataPanel: React.FC<DataPanelProps> = ({
  title,
  actions,
  children,
  style,
}) => (
  <section className="panel" style={style}>
    {(title || actions) && (
      <div className="panel-header">
        {title ? <h2 className="panel-title">{title}</h2> : <div />}
        {actions && <div className="toolbar">{actions}</div>}
      </div>
    )}
    {children}
  </section>
);
