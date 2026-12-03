import React from 'react';

// Functional reusable component: values arrive through props.
export default function StatCard({ label, value, foot, accent = false }) {
  return (
    <article className={`stat-card ${accent ? 'stat-card-accent' : ''}`}>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{String(value).padStart(2, '0')}</div>
      <div className="stat-foot">{foot}</div>
    </article>
  );
}