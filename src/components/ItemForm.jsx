import React, { useEffect, useState } from 'react';
import { DAYS, TYPES, localDateString } from '../data.js';

const blankForm = () => ({ title: '', type: 'class', day: String(new Date().getDay()), date: localDateString(), time: '', note: '' });

export default function ItemForm({ open, item, onClose, onSave }) {
  const [form, setForm] = useState(blankForm);

  useEffect(() => {
    if (!open) return;
    setForm(item ? {
      title: item.title, type: item.type, day: String(item.day), date: item.date,
      time: item.time, note: item.note,
    } : blankForm());
  }, [open, item]);

  if (!open) return null;
  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };
  const handleSubmit = (event) => {
    event.preventDefault();
    onSave({ ...form, day: Number(form.day) });
  };

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="planner-dialog" role="dialog" aria-modal="true" aria-labelledby="form-title">
        <form className="item-form" onSubmit={handleSubmit}>
          <div className="dialog-top">
            <div><p className="eyebrow">{item ? 'MAKE A QUICK CHANGE' : 'ADD SOMETHING TO YOUR WEEK'}</p><h2 id="form-title">{item ? 'Edit planner item' : 'New planner item'}<span>.</span></h2></div>
            <button type="button" className="close-button" onClick={onClose} aria-label="Close">×</button>
          </div>
          <label className="field-label" htmlFor="item-title">Title</label>
          <input id="item-title" className="text-input" name="title" value={form.title} onChange={handleChange} placeholder="e.g. Data Structures lecture" required maxLength="90" autoFocus />
          <div className="form-grid">
            <div><label className="field-label" htmlFor="item-type">Type</label><select id="item-type" className="text-input" name="type" value={form.type} onChange={handleChange}>{TYPES.map((type) => <option key={type} value={type}>{type[0].toUpperCase() + type.slice(1)}</option>)}</select></div>
            <div><label className="field-label" htmlFor="item-day">Day</label><select id="item-day" className="text-input" name="day" value={form.day} onChange={handleChange}>{DAYS.map((day) => <option key={day.value} value={day.value}>{day.name}</option>)}</select></div>
          </div>
          <div className="form-grid">
            <div><label className="field-label" htmlFor="item-date">Date</label><input id="item-date" className="text-input" type="date" name="date" value={form.date} onChange={handleChange} required /></div>
            <div><label className="field-label" htmlFor="item-time">Time <span className="optional">(optional)</span></label><input id="item-time" className="text-input" type="time" name="time" value={form.time} onChange={handleChange} /></div>
          </div>
          <label className="field-label" htmlFor="item-note">Note <span className="optional">(optional)</span></label>
          <textarea id="item-note" className="text-input note-input" rows="3" name="note" value={form.note} onChange={handleChange} placeholder="Room, topic, or anything to remember…" />
          <div className="form-actions"><button type="button" className="cancel-button" onClick={onClose}>Cancel</button><button className="save-button" type="submit">{item ? 'Update item' : 'Save item'} <span>↗</span></button></div>
        </form>
      </section>
    </div>
  );
}