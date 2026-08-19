import { useState } from 'react';
import Modal from './Modal';

const EMPTY = {
  course_code: '', title: '', description: '', credits: 3,
  instructor: '', capacity: 30, semester: '', status: 'active',
};

export default function CourseFormModal({ initial, onClose, onSave, saving, error }) {
  const [form, setForm] = useState(initial ? { ...EMPTY, ...initial } : EMPTY);
  const isEdit = Boolean(initial);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    onSave(form);
  }

  return (
    <Modal
      title={isEdit ? 'Edit Course' : 'Add Course'}
      onClose={onClose}
      footer={(
        <>
          <button className="btn btn-secondary" onClick={onClose} type="button">Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={saving}>
            {saving ? 'Saving…' : 'Save Course'}
          </button>
        </>
      )}
    >
      {error && <div className="alert-banner error">{error}</div>}
      <form onSubmit={handleSubmit}>
        <div className="field-row">
          <div className="field">
            <label>Course Code</label>
            <input value={form.course_code} onChange={(e) => update('course_code', e.target.value)} required />
          </div>
          <div className="field">
            <label>Status</label>
            <select value={form.status} onChange={(e) => update('status', e.target.value)}>
              <option value="active">Active</option>
              <option value="archived">Archived</option>
            </select>
          </div>
        </div>
        <div className="field">
          <label>Title</label>
          <input value={form.title} onChange={(e) => update('title', e.target.value)} required />
        </div>
        <div className="field">
          <label>Description</label>
          <textarea rows={3} value={form.description || ''} onChange={(e) => update('description', e.target.value)} />
        </div>
        <div className="field-row">
          <div className="field">
            <label>Instructor</label>
            <input value={form.instructor || ''} onChange={(e) => update('instructor', e.target.value)} />
          </div>
          <div className="field">
            <label>Semester</label>
            <input value={form.semester || ''} onChange={(e) => update('semester', e.target.value)} placeholder="e.g. Fall 2026" />
          </div>
        </div>
        <div className="field-row">
          <div className="field">
            <label>Credits</label>
            <input type="number" min="1" max="10" value={form.credits} onChange={(e) => update('credits', Number(e.target.value))} />
          </div>
          <div className="field">
            <label>Capacity</label>
            <input type="number" min="1" value={form.capacity} onChange={(e) => update('capacity', Number(e.target.value))} />
          </div>
        </div>
      </form>
    </Modal>
  );
}
