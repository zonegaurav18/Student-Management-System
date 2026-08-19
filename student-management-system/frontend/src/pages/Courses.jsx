import { useEffect, useState, useCallback } from 'react';
import { Search, Plus, Pencil, Trash2, BookOpen } from 'lucide-react';
import client from '../api/client';
import Pagination from '../components/Pagination';
import CourseFormModal from '../components/CourseFormModal';
import ConfirmDialog from '../components/ConfirmDialog';
import { useAuth } from '../context/AuthContext';

export default function Courses() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [editingCourse, setEditingCourse] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchCourses = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await client.get('/courses', { params: { search, status, page, limit: 10 } });
      setCourses(data.data);
      setPagination(data.pagination);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load courses.');
    } finally {
      setLoading(false);
    }
  }, [search, status, page]);

  useEffect(() => {
    const timer = setTimeout(fetchCourses, 300);
    return () => clearTimeout(timer);
  }, [fetchCourses]);

  function openCreate() {
    setEditingCourse(null);
    setFormError('');
    setShowForm(true);
  }

  function openEdit(course) {
    setEditingCourse(course);
    setFormError('');
    setShowForm(true);
  }

  async function handleSave(form) {
    setSaving(true);
    setFormError('');
    try {
      if (editingCourse) {
        await client.put(`/courses/${editingCourse.id}`, form);
      } else {
        await client.post('/courses', form);
      }
      setShowForm(false);
      fetchCourses();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Could not save course.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await client.delete(`/courses/${deleteTarget.id}`);
      setDeleteTarget(null);
      fetchCourses();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete course.');
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <div className="topbar">
        <div>
          <div className="eyebrow">Catalog</div>
          <h1>Courses</h1>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>
          <Plus size={15} /> Add Course
        </button>
      </div>

      <div className="content">
        {error && <div className="alert-banner error">{error}</div>}

        <div className="toolbar">
          <div className="search-box">
            <Search size={15} />
            <input
              placeholder="Search by title, code, or instructor…"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          <select className="select-filter" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="archived">Archived</option>
          </select>
        </div>

        <div className="card">
          {loading ? (
            <div className="loading-row">Loading courses…</div>
          ) : courses.length === 0 ? (
            <div className="empty-state">
              <BookOpen size={28} />
              <div>No courses found. Try adjusting your search or add a new course.</div>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Title</th>
                  <th>Instructor</th>
                  <th>Credits</th>
                  <th>Enrolled / Cap.</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {courses.map((c) => (
                  <tr key={c.id}>
                    <td className="mono">{c.course_code}</td>
                    <td>{c.title}</td>
                    <td>{c.instructor || '—'}</td>
                    <td>{c.credits}</td>
                    <td>{c.enrolled_count} / {c.capacity}</td>
                    <td><span className={`badge badge-${c.status === 'active' ? 'active' : 'inactive'}`}>{c.status}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: 4, justifyContent: 'flex-end' }}>
                        <button className="icon-btn" onClick={() => openEdit(c)} aria-label="Edit"><Pencil size={15} /></button>
                        {user?.role === 'admin' && (
                          <button className="icon-btn" onClick={() => setDeleteTarget(c)} aria-label="Delete"><Trash2 size={15} /></button>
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
        <CourseFormModal
          initial={editingCourse}
          onClose={() => setShowForm(false)}
          onSave={handleSave}
          saving={saving}
          error={formError}
        />
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Delete course"
          message={`Remove "${deleteTarget.title}" (${deleteTarget.course_code}) permanently? Enrollment and attendance records tied to it will be deleted too.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          busy={deleting}
        />
      )}
    </>
  );
}
