import React from 'react';
import { DAYS } from '../data.js';

export default function PlannerItem({ item, onToggle, onEdit, onDelete }) {
  const date = item.dateObject;
  const dayLabel = DAYS[item.day]?.short ?? '—';
  return (
    <article className={`study-item ${item.completed ? 'is-done' : ''}`}>
      <div className="date-block">
        <span className="date-day">{date.getDate()}</span>
        <span className="date-month">{date.toLocaleDateString('en', { month: 'short' })}</span>
      </div>
      <div className="item-main">
        <div className="item-topline">
          <span className="item-title">{item.title}</span>
          <span className={`type-tag type-${item.type}`}>{item.type}</span>
          {item.isOverdue && <span className="overdue-label">OVERDUE</span>}
          {item.isDue && !item.completed && <span className="overdue-label">DUE TODAY</span>}
        </div>
        <div className="item-subline">
          <span>{dayLabel}</span><span className="separator">·</span>
          <span>{date.toLocaleDateString('en', { month: 'long', day: 'numeric' })}</span>
          {item.time && <><span className="separator">·</span><span>{item.time}</span></>}
        </div>
        {item.note && <div className="item-note">{item.note}</div>}
      </div>
      <div className="item-actions">
        <button className="action-button complete" onClick={() => onToggle(item.id)} aria-label={item.completed ? 'Mark as not done' : 'Mark as done'}>{item.completed ? '↶' : '✓'}</button>
        <button className="action-button" onClick={() => onEdit(item)} aria-label="Edit item">✎</button>
        <button className="action-button" onClick={() => onDelete(item.id)} aria-label="Delete item">×</button>
      </div>
    </article>
  );
}