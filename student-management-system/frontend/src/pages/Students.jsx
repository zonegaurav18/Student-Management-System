import { useEffect, useState, useCallback } from 'react';
import { Search, Plus, Pencil, Trash2, Users } from 'lucide-react';
import client from '../api/client';
import Pagination from '../components/Pagination';
import StudentFormModal from '../components/StudentFormModal';
import ConfirmDialog from '../components/ConfirmDialog';
import { useAuth } from '../context/AuthContext';

export default function Students() {
  const { user } = useAuth();
  const [students, setStudents] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [editingStudent, setEditingStudent] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await client.get('/students', {
        params: { search, status, page, limit: 10 },
      });
      setStudents(data.data);
      setPagination(data.pagination);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load students.');
    } finally {
      setLoading(false);
    }
  }, [search, status, page]);

  useEffect(() => {
    const timer = setTimeout(fetchStudents, 300); // debounce search
    return () => clearTimeout(timer);
  }, [fetchStudents]);

  function openCreate() {
    setEditingStudent(null);
    setFormError('');
    setShowForm(true);
  }

  function openEdit(student) {
    setEditingStudent(student);
    setFormError('');
    setShowForm(true);
  }

  async function handleSave(form) {
    setSaving(true);
    setFormError('');
    try {
      if (editingStudent) {
        await client.put(`/students/${editingStudent.id}`, form);
      } else {
        await client.post('/students', form);
      }
      setShowForm(false);
      fetchStudents();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Could not save student.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await client.delete(`/students/${deleteTarget.id}`);
      setDeleteTarget(null);
      fetchStudents();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete student.');
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <div className="topbar">
        <div>
          <div className="eyebrow">Records</div>
          <h1>Students</h1>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>
          <Plus size={15} /> Add Student
        </button>
      </div>

      <div className="content">
        {error && <div className="alert-banner error">{error}</div>}

        <div className="toolbar">
          <div className="search-box">
            <Search size={15} />
            <input
              placeholder="Search by name, email, or student code…"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          <select className="select-filter" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="graduated">Graduated</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>

        <div className="card">
          {loading ? (
            <div className="loading-row">Loading students…</div>
          ) : students.length === 0 ? (
            <div className="empty-state">
              <Users size={28} />
              <div>No students found. Try adjusting your search or add a new student.</div>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Enrolled</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {students.map((s) => (
                  <tr key={s.id}>
                    <td className="mono">{s.student_code}</td>
                    <td>{s.first_name} {s.last_name}</td>
                    <td>{s.email}</td>
                    <td>{s.phone || '—'}</td>
                    <td>{new Date(s.enrollment_date).toLocaleDateString()}</td>
                    <td><span className={`badge badge-${s.status}`}>{s.status}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: 4, justifyContent: 'flex-end' }}>
                        <button className="icon-btn" onClick={() => openEdit(s)} aria-label="Edit"><Pencil size={15} /></button>
                        {user?.role === 'admin' && (
                          <button className="icon-btn" onClick={() => setDeleteTarget(s)} aria-label="Delete"><Trash2 size={15} /></button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <Pagination pagination={pagination} onPageChange={setPage} />
        </div>
      </div>

      {showForm && (
        <StudentFormModal
          initial={editingStudent}
          onClose={() => setShowForm(false)}
          onSave={handleSave}
          saving={saving}
          error={formError}
        />
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Delete student"
          message={`Remove ${deleteTarget.first_name} ${deleteTarget.last_name} (${deleteTarget.student_code}) permanently? This cannot be undone.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          busy={deleting}
        />
      )}
    </>
  );
}
