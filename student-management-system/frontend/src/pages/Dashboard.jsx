import { useEffect, useState } from 'react';
import { Users, BookOpen, ClipboardCheck, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import client from '../api/client';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    client.get('/dashboard/stats')
      .then(({ data }) => setStats(data))
      .catch((err) => setError(err.response?.data?.message || 'Could not load dashboard stats.'));
  }, []);

  return (
    <>
      <div className="topbar">
        <div>
          <div className="eyebrow">Overview</div>
          <h1>Dashboard</h1>
        </div>
      </div>

      <div className="content">
        {error && <div className="alert-banner error">{error}</div>}
        {!stats && !error && <div className="loading-row">Loading dashboard…</div>}

        {stats && (
          <>
            <div className="stat-grid">
              <div className="stat-card">
                <div className="stat-label"><Users size={12} /> Total Students</div>
                <div className="stat-value">{stats.students.total}</div>
                <div className="stat-sub">{stats.students.active} active</div>
              </div>
              <div className="stat-card">
                <div className="stat-label"><BookOpen size={12} /> Courses Offered</div>
                <div className="stat-value">{stats.courses.total}</div>
                <div className="stat-sub">{stats.courses.active} active</div>
              </div>
              <div className="stat-card">
                <div className="stat-label"><TrendingUp size={12} /> Active Enrollments</div>
                <div className="stat-value">{stats.activeEnrollments}</div>
              </div>
              <div className="stat-card">
                <div className="stat-label"><ClipboardCheck size={12} /> Attendance Today</div>
                <div className="stat-value">
                  {stats.attendanceToday.find((a) => a.status === 'present')?.count || 0}
                </div>
                <div className="stat-sub">marked present</div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 16 }}>
              <div className="card">
                <div className="card-header"><h2>Enrollment Trend</h2></div>
                <div className="card-body" style={{ height: 260 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats.enrollmentTrend}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#dcd8cd" />
                      <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#5b6270' }} />
                      <YAxis tick={{ fontSize: 11, fill: '#5b6270' }} allowDecimals={false} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#b5652d" radius={[3, 3, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="card">
                <div className="card-header"><h2>Recently Added</h2></div>
                <div className="card-body" style={{ padding: 0 }}>
                  {stats.recentStudents.length === 0 && <div className="empty-state">No students yet.</div>}
                  <table>
                    <tbody>
                      {stats.recentStudents.map((s) => (
                        <tr key={s.id}>
                          <td>
                            <div style={{ fontWeight: 600 }}>{s.first_name} {s.last_name}</div>
                            <div className="mono" style={{ fontSize: 11, color: '#5b6270' }}>{s.student_code}</div>
                          </td>
                          <td style={{ textAlign: 'right', fontSize: 12, color: '#5b6270' }}>
                            {new Date(s.enrollment_date).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}
