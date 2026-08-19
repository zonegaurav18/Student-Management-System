import { useState } from 'react';
import Modal from './Modal';

const EMPTY = {
  student_code: '', first_name: '', last_name: '', email: '', phone: '',
  date_of_birth: '', gender: '', address: '', status: 'active',
};

export default function StudentFormModal({ initial, onClose, onSave, saving, error }) {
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
      title={isEdit ? 'Edit Student' : 'Add Student'}
      onClose={onClose}
      footer={(
        <>
          <button className="btn btn-secondary" onClick={onClose} type="button">Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={saving}>
            {saving ? 'Saving…' : 'Save Student'}
          </button>
        </>
      )}
    >
      {error && <div className="alert-banner error">{error}</div>}
      <form onSubmit={handleSubmit}>
        <div className="field-row">
          <div className="field">
            <label>Student Code</label>
            <input value={form.student_code} onChange={(e) => update('student_code', e.target.value)} required />
          </div>
          <div className="field">
            <label>Status</label>
            <select value={form.status} onChange={(e) => update('status', e.target.value)}>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="graduated">Graduated</option>
              <option value="suspended">Suspended</option>
            </select>
          </div>
        </div>
        <div className="field-row">
          <div className="field">
            <label>First Name</label>
            <input value={form.first_name} onChange={(e) => update('first_name', e.target.value)} required />
          </div>
          <div className="field">
            <label>Last Name</label>
            <input value={form.last_name} onChange={(e) => update('last_name', e.target.value)} required />
          </div>
        </div>
        <div className="field">
          <label>Email</label>
          <input type="email" value={form.email} onChange={(e) => update('email', e.target.value)} required />
        </div>
        <div className="field-row">
          <div className="field">
            <label>Phone</label>
            <input value={form.phone || ''} onChange={(e) => update('phone', e.target.value)} />
          </div>
          <div className="field">
            <label>Date of Birth</label>
            <input type="date" value={form.date_of_birth || ''} onChange={(e) => update('date_of_birth', e.target.value)} />
          </div>
        </div>
        <div className="field-row">
          <div className="field">
            <label>Gender</label>
            <select value={form.gender || ''} onChange={(e) => update('gender', e.target.value)}>
              <option value="">—</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div className="field">
            <label>Address</label>
            <input value={form.address || ''} onChange={(e) => update('address', e.target.value)} />
          </div>
        </div>
      </form>
    </Modal>
  );
}
