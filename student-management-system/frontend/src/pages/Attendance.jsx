import { useEffect, useState, useCallback } from 'react';
import { ClipboardCheck, Save } from 'lucide-react';
import client from '../api/client';

const STATUS_OPTIONS = ['present', 'absent', 'late', 'excused'];
const today = () => new Date().toISOString().slice(0, 10);

export default function Attendance() {
  const [courses, setCourses] = useState([]);
  const [courseId, setCourseId] = useState('');
  const [sessionDate, setSessionDate] = useState(today());
  const [enrolled, setEnrolled] = useState([]);
  const [marks, setMarks] = useState({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [history, setHistory] = useState([]);

  useEffect(() => {
    client.get('/courses', { params: { limit: 100, status: 'active' } })
      .then(({ data }) => {
        setCourses(data.data);
        if (data.data.length && !courseId) setCourseId(String(data.data[0].id));
      })
      .catch(() => setError('Could not load courses.'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadRoster = useCallback(async () => {
    if (!courseId) return;
    setLoading(true);
    setError('');
    setMessage('');
    try {
      const { data } = await client.get(`/courses/${courseId}`);
      setEnrolled(data.students || []);

      const { data: existing } = await client.get('/attendance', {
        params: { course_id: courseId, date: sessionDate, limit: 200 },
      });
      const existingMap = {};
      existing.data.forEach((row) => { existingMap[row.student_id] = row.status; });

      const initialMarks = {};
      (data.students || []).forEach((s) => {
        initialMarks[s.id] = existingMap[s.id] || 'present';
      });
      setMarks(initialMarks);
      setHistory(existing.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load roster.');
    } finally {
      setLoading(false);
    }
  }, [courseId, sessionDate]);

  useEffect(() => { loadRoster(); }, [loadRoster]);

  function setMark(studentId, status) {
    setMarks((m) => ({ ...m, [studentId]: status }));
  }

  async function handleSave() {
    setSaving(true);
    setMessage('');
    setError('');
    try {
      const records = Object.entries(marks).map(([student_id, status]) => ({ student_id: Number(student_id), status }));
      const { data } = await client.post('/attendance/bulk', {
        course_id: Number(courseId),
        session_date: sessionDate,
        records,
      });
      setMessage(data.message);
      loadRoster();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save attendance.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <div className="topbar">
        <div>
          <div className="eyebrow">Daily Record</div>
          <h1>Attendance</h1>
        </div>
        <button className="btn btn-primary" onClick={handleSave} disabled={saving || !enrolled.length}>
          <Save size={15} /> {saving ? 'Saving…' : 'Save Attendance'}
        </button>
      </div>

      <div className="content">
        {error && <div className="alert-banner error">{error}</div>}
        {message && <div className="alert-banner success">{message}</div>}

        <div className="toolbar">
          <select className="select-filter" value={courseId} onChange={(e) => setCourseId(e.target.value)}>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>{c.course_code} — {c.title}</option>
            ))}
          </select>
          <input
            type="date"
            className="select-filter"
            value={sessionDate}
            onChange={(e) => setSessionDate(e.target.value)}
          />
        </div>

        <div className="card">
          {loading ? (
            <div className="loading-row">Loading roster…</div>
          ) : enrolled.length === 0 ? (
            <div className="empty-state">
              <ClipboardCheck size={28} />
              <div>No students enrolled in this course yet.</div>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Student</th>
                  <th>Mark</th>
                </tr>
              </thead>
              <tbody>
                {enrolled.map((s) => (
                  <tr key={s.id}>
                    <td className="mono">{s.student_code}</td>
                    <td>{s.first_name} {s.last_name}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        {STATUS_OPTIONS.map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            className={`badge badge-${opt}`}
                            style={{
                              cursor: 'pointer', border: marks[s.id] === opt ? '2px solid var(--ink)' : '2px solid transparent',
                            }}
                            onClick={() => setMark(s.id, opt)}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  );
}
