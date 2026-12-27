'use client';

export const Panel = ({ title, icon: Icon, tone, children }) => <div className="opanel">
  <div className="ptitle"><i className={tone}><Icon size={17} /></i>{title}</div>{children}</div>;
export const Tile = ({ label, icon: Icon, tone = 'violet', children }) => <div className="tile">
  <i className={tone}><Icon size={18} /></i><div><small>{label}</small><b>{children || 'Not recorded'}</b></div></div>;
