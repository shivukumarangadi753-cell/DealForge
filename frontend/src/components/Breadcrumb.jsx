import React from 'react';
import { ChevronRight, Home } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Breadcrumb({ items = [] }) {
  return (
    <nav aria-label="Breadcrumb" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem', fontSize: '0.8125rem' }}>
      <Link to="/" style={{ display: 'flex', alignItems: 'center', color: 'var(--text-muted)' }}>
        <Home size={14} />
      </Link>
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <React.Fragment key={idx}>
            <ChevronRight size={12} color="var(--text-muted)" />
            {isLast || !item.to ? (
              <span style={{ color: 'var(--text-main)', fontWeight: 600 }}>{item.label}</span>
            ) : (
              <Link to={item.to} style={{ color: 'var(--text-secondary)' }}>
                {item.label}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}
