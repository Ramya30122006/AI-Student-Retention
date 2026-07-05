import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { Plus, Pencil, Trash2, Download, Upload, Send, CheckCircle2, Sparkles } from 'lucide-react';
import { PageHeader, LoadingState, ErrorState, inputClass, btnPrimary, cardClass } from './shared';

function useApiData(fetcher, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await fetcher();
      setData(result);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  }, deps);

  useEffect(() => {
    load();
  }, [load]);

  return { data, loading, error, reload: load, setData };
}

function getChildId(students) {
  const stored = localStorage.getItem('retention-child-id');
  if (stored) return Number(stored);
  return students?.[0]?.id || 1;
}

// ─── ADMIN PAGES ───────────────────────────────────────────────

export function AdminUsersPage() {
  const { data, loading, error, reload } = useApiData(() => axios.get('/api/admin/users').then((r) => r.data));
  const [form, setForm] = useState({ name: '', email: '', role: 'teacher' });
  const [editId, setEditId] = useState(null);

  const saveUser = async (e) => {
    e.preventDefault();
    if (editId) {
      await axios.put(`/api/admin/user/${editId}`, form);
    } else {
      await axios.post('/api/admin/user', form);
    }
    setForm({ name: '', email: '', role: 'teacher' });
    setEditId(null);
    reload();
  };

  const deleteUser = async (id) => {
    await axios.delete(`/api/admin/user/${id}`);
    reload();
  };

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="User Management" title="Users & Role Management" description="Add, edit, and delete users with role assignments." />
      <div className={cardClass}>
        <form onSubmit={saveUser} className="grid gap-3 md:grid-cols-4">
          <input className={inputClass} placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <input className={inputClass} placeholder="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          <select className={inputClass} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
            <option value="admin">Admin</option>
            <option value="teacher">Teacher</option>
            <option value="student">Student</option>
            <option value="parent">Parent</option>
          </select>
          <button type="submit" className={btnPrimary}>{editId ? 'Update User' : 'Add User'}</button>
        </form>
        <div className="mt-6 space-y-2">
          {(data?.users || []).map((user) => (
            <div key={user.id} className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3">
              <div>
                <p className="font-medium text-white">{user.name}</p>
                <p className="text-sm text-slate-400">{user.email} · <span className="capitalize">{user.role}</span></p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => { setEditId(user.id); setForm({ name: user.name, email: user.email, role: user.role }); }} className="rounded-full border border-slate-700 px-3 py-1 text-sm text-cyan-300"><Pencil size={14} /></button>
                <button onClick={() => deleteUser(user.id)} className="rounded-full border border-slate-700 px-3 py-1 text-sm text-rose-300"><Trash2 size={14} /></button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AdminDepartmentsPage() {
  const { data, loading, error, reload } = useApiData(() => axios.get('/api/admin/departments').then((r) => r.data));
  const [form, setForm] = useState({ name: '', head: '' });

  const addDept = async (e) => {
    e.preventDefault();
    await axios.post('/api/admin/department', form);
    setForm({ name: '', head: '' });
    reload();
  };

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Department Management" title="Departments" description="Manage academic departments and department heads." />
      <div className={cardClass}>
        <form onSubmit={addDept} className="flex flex-wrap gap-3">
          <input className={inputClass} placeholder="Department name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <input className={inputClass} placeholder="Department head" value={form.head} onChange={(e) => setForm({ ...form, head: e.target.value })} />
          <button type="submit" className={btnPrimary}><Plus size={16} className="inline mr-1" />Add Department</button>
        </form>
        <div className="mt-6 grid gap-3 md:grid-cols-3">
          {(data?.departments || []).map((dept) => (
            <div key={dept.id || dept.name} className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
              <p className="font-semibold text-white">{typeof dept === 'string' ? dept : dept.name}</p>
              {dept.head ? <p className="mt-1 text-sm text-slate-400">Head: {dept.head}</p> : null}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AdminCoursesPage() {
  const { data, loading, error, reload } = useApiData(() => axios.get('/api/admin/courses').then((r) => r.data));
  const [form, setForm] = useState({ name: '', department: 'Science', credits: 3 });
  const [editId, setEditId] = useState(null);

  const saveCourse = async (e) => {
    e.preventDefault();
    if (editId) {
      await axios.put(`/api/admin/course/${editId}`, form);
    } else {
      await axios.post('/api/admin/course', form);
    }
    setForm({ name: '', department: 'Science', credits: 3 });
    setEditId(null);
    reload();
  };

  const deleteCourse = async (id) => {
    await axios.delete(`/api/admin/course/${id}`);
    reload();
  };

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Course Management" title="Courses" description="Create and manage courses across departments." />
      <div className={cardClass}>
        <form onSubmit={saveCourse} className="grid gap-3 md:grid-cols-4">
          <input className={inputClass} placeholder="Course name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <input className={inputClass} placeholder="Department" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
          <input className={inputClass} type="number" placeholder="Credits" value={form.credits} onChange={(e) => setForm({ ...form, credits: Number(e.target.value) })} />
          <button type="submit" className={btnPrimary}>{editId ? 'Update' : 'Add Course'}</button>
        </form>
        <div className="mt-6 space-y-2">
          {(data?.courses || []).map((course) => (
            <div key={course.id} className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3">
              <div>
                <p className="font-medium text-white">{course.name}</p>
                <p className="text-sm text-slate-400">{course.department} · {course.credits} credits</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => { setEditId(course.id); setForm({ name: course.name, department: course.department, credits: course.credits }); }} className="text-cyan-300"><Pencil size={14} /></button>
                <button onClick={() => deleteCourse(course.id)} className="text-rose-300"><Trash2 size={14} /></button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AdminAIMonitoringPage() {
  const { data, loading, error, reload } = useApiData(() => axios.get('/api/admin/ai-monitoring').then((r) => r.data));
  const retrain = async () => {
    await axios.post('/api/admin/ai-monitoring/retrain');
    reload();
  };

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const metrics = data?.metrics || {};
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="AI Monitoring" title="AI Model Monitoring" description="Monitor model performance, accuracy, and drift." />
      <div className="grid gap-4 md:grid-cols-3">
        <div className={cardClass}><p className="text-slate-400">Status</p><p className="mt-2 text-2xl font-semibold text-emerald-400">{data?.modelStatus}</p></div>
        <div className={cardClass}><p className="text-slate-400">Version</p><p className="mt-2 text-2xl font-semibold text-white">{data?.modelVersion}</p></div>
        <div className={cardClass}><p className="text-slate-400">Training Data</p><p className="mt-2 text-2xl font-semibold text-white">{data?.trainingDataSize?.toLocaleString()}</p></div>
      </div>
      <div className={cardClass}>
        <h2 className="text-xl font-semibold text-white">Performance Metrics</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-5">
          {Object.entries(metrics).map(([key, val]) => (
            <div key={key} className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3">
              <p className="text-xs uppercase text-slate-500">{key}</p>
              <p className="mt-1 text-lg font-semibold text-cyan-300">{String(val)}</p>
            </div>
          ))}
        </div>
        <button onClick={retrain} className={`mt-6 ${btnPrimary}`}>Retrain Model</button>
      </div>
    </div>
  );
}

export function AdminAuditLogsPage() {
  const [filter, setFilter] = useState('');
  const { data, loading, error, reload } = useApiData(
    () => axios.get('/api/admin/audit-logs', { params: { limit: 50, action: filter || undefined } }).then((r) => r.data),
    [filter]
  );

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Audit Logs" title="System Audit Logs" description="View all system activities and changes." />
      <div className={cardClass}>
        <input className={inputClass} placeholder="Filter by action..." value={filter} onChange={(e) => setFilter(e.target.value)} />
        <div className="mt-4 space-y-2">
          {(data?.logs || []).map((log) => (
            <div key={log.id} className="rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-sm">
              <div className="flex justify-between"><span className="font-medium text-white">{log.action}</span><span className="text-slate-500">{new Date(log.timestamp).toLocaleString()}</span></div>
              <p className="mt-1 text-slate-400">{log.details || log.description}</p>
              <p className="text-xs text-slate-500">By: {log.user}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AdminSecurityPage() {
  const { data, loading, error, reload } = useApiData(() => axios.get('/api/admin/security-center').then((r) => r.data));
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    if (data?.securitySettings) setSettings(data.securitySettings);
  }, [data]);

  const save = async () => {
    await axios.put('/api/admin/security-settings', settings);
    reload();
  };

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Security Center" title="Security Settings" description="Manage security policies and monitor threats." />
      <div className={cardClass}>
        {settings ? (
          <div className="space-y-3">
            {[
              ['mfaEnabled', 'Multi-factor authentication'],
              ['passwordPolicy', 'Password policy'],
              ['loginAttempts', 'Max login attempts'],
              ['sessionTimeout', 'Session timeout (minutes)'],
            ].map(([key, label]) => (
              <label key={key} className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3">
                <span className="text-slate-300">{label}</span>
                {typeof settings[key] === 'boolean' ? (
                  <input type="checkbox" checked={settings[key]} onChange={() => setSettings({ ...settings, [key]: !settings[key] })} />
                ) : (
                  <input className="w-32 rounded-xl border border-slate-700 bg-slate-950 px-2 py-1 text-white" value={settings[key]} onChange={(e) => setSettings({ ...settings, [key]: e.target.value })} />
                )}
              </label>
            ))}
            <button onClick={save} className={btnPrimary}>Save Security Settings</button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export function AdminReportsPage() {
  const { data, loading, error, reload } = useApiData(() => axios.get('/api/admin/reports').then((r) => r.data));
  const [reportType, setReportType] = useState('Student Enrollment Report');

  const generate = async () => {
    await axios.post('/api/admin/reports/generate', { reportType, format: 'PDF' });
    reload();
  };

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Reports" title="Reports & Analytics" description="Generate and view institutional reports." />
      <div className={cardClass}>
        <div className="flex flex-wrap gap-3">
          <select className={inputClass} value={reportType} onChange={(e) => setReportType(e.target.value)}>
            {(data?.availableReports || []).map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
          <button onClick={generate} className={btnPrimary}>Generate Report</button>
        </div>
        <div className="mt-6 space-y-2">
          {(data?.generatedReports || []).map((report) => (
            <div key={report.id} className="flex justify-between rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3">
              <div><p className="font-medium text-white">{report.name}</p><p className="text-sm text-slate-400">{report.format} · {report.status}</p></div>
              <span className="text-sm text-slate-500">{report.date || report.createdAt?.split('T')[0]}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AdminNotificationsPage() {
  const { data, loading, error, reload } = useApiData(() => axios.get('/api/admin/notification-settings').then((r) => r.data));
  const [form, setForm] = useState({ name: '', subject: '', type: 'email', content: '' });

  const addTemplate = async (e) => {
    e.preventDefault();
    await axios.post('/api/admin/notification-template', form);
    setForm({ name: '', subject: '', type: 'email', content: '' });
    reload();
  };

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Notification Management" title="Notification Settings" description="Manage notification templates and channels." />
      <div className={cardClass}>
        <p className="text-sm text-slate-400">Channels: {(data?.channels || []).join(', ')}</p>
        <form onSubmit={addTemplate} className="mt-4 grid gap-3 md:grid-cols-2">
          <input className={inputClass} placeholder="Template name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <input className={inputClass} placeholder="Subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} required />
          <textarea className={`${inputClass} md:col-span-2`} placeholder="Content" value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} />
          <button type="submit" className={btnPrimary}>Add Template</button>
        </form>
        <div className="mt-6 space-y-2">
          {(data?.templates || []).map((t) => (
            <div key={t.id} className="rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3">
              <p className="font-medium text-white">{t.name}</p>
              <p className="text-sm text-slate-400">{t.subject} · {t.type}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AdminBulkPage() {
  const [importType, setImportType] = useState('students');
  const [importText, setImportText] = useState('');
  const [message, setMessage] = useState('');

  const handleImport = async () => {
    const lines = importText.trim().split('\n').filter(Boolean);
    const headers = lines[0]?.split(',') || [];
    const rows = lines.slice(1).map((line) => {
      const vals = line.split(',');
      const obj = {};
      headers.forEach((h, i) => { obj[h.trim()] = vals[i]?.trim(); });
      return obj;
    });
    const res = await axios.post('/api/admin/bulk-import', { type: importType, data: rows });
    setMessage(`Imported ${res.data.imported} ${importType} records`);
  };

  const handleExport = async () => {
    const res = await axios.get('/api/admin/bulk-export', { params: { type: importType }, responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${importType}_export.csv`;
    a.click();
  };

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Bulk Operations" title="Bulk Import/Export" description="Import and export data in bulk." />
      <div className={cardClass}>
        <select className={inputClass} value={importType} onChange={(e) => setImportType(e.target.value)}>
          <option value="students">Students</option>
          <option value="users">Users</option>
        </select>
        <textarea className={`${inputClass} mt-3 min-h-32`} placeholder="Paste CSV (header row + data rows)..." value={importText} onChange={(e) => setImportText(e.target.value)} />
        <div className="mt-3 flex gap-3">
          <button onClick={handleImport} className={btnPrimary}><Upload size={16} className="inline mr-1" />Import</button>
          <button onClick={handleExport} className="rounded-full border border-cyan-500/30 px-4 py-2 text-cyan-300"><Download size={16} className="inline mr-1" />Export</button>
        </div>
        {message ? <p className="mt-3 text-emerald-400">{message}</p> : null}
      </div>
    </div>
  );
}

export function AdminSettingsPage() {
  const { data, loading, error, reload } = useApiData(() => axios.get('/api/admin/settings').then((r) => r.data));
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    if (data?.settings) setSettings(data.settings);
  }, [data]);

  const save = async () => {
    await axios.put('/api/admin/settings', settings);
    reload();
  };

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="System Settings" title="Platform Settings" description="Configure system-wide settings." />
      <div className={cardClass}>
        {settings ? (
          <div className="space-y-3">
            {Object.entries(settings).map(([key, val]) => (
              <label key={key} className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3">
                <span className="text-slate-300 capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                {typeof val === 'boolean' ? (
                  <input type="checkbox" checked={val} onChange={() => setSettings({ ...settings, [key]: !val })} />
                ) : (
                  <input className="w-32 rounded-xl border border-slate-700 bg-slate-950 px-2 py-1 text-white" value={val} onChange={(e) => setSettings({ ...settings, [key]: e.target.value })} />
                )}
              </label>
            ))}
            <button onClick={save} className={btnPrimary}>Save Settings</button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

// ─── TEACHER PAGES ─────────────────────────────────────────────

export function TeacherClassesPage() {
  const { data, loading, error, reload } = useApiData(() => axios.get('/api/teacher/my-classes').then((r) => r.data));
  const [form, setForm] = useState({ name: '', department: '', schedule: '', description: '' });

  const addClass = async (e) => {
    e.preventDefault();
    await axios.post('/api/teacher/class', form);
    setForm({ name: '', department: '', schedule: '', description: '' });
    reload();
  };

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="My Classes" title="Class Management" description="View and manage your assigned classes." />
      <div className={cardClass}>
        <form onSubmit={addClass} className="grid gap-3 md:grid-cols-2">
          <input className={inputClass} placeholder="Class name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <input className={inputClass} placeholder="Department" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
          <input className={inputClass} placeholder="Schedule" value={form.schedule} onChange={(e) => setForm({ ...form, schedule: e.target.value })} />
          <button type="submit" className={btnPrimary}>Add Class</button>
        </form>
        <div className="mt-6 grid gap-3 md:grid-cols-2">
          {(data?.classes || []).map((cls) => (
            <div key={cls.id} className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
              <p className="font-semibold text-white">{cls.name}</p>
              <p className="text-sm text-slate-400">{cls.department} · {cls.schedule}</p>
              <p className="mt-1 text-sm text-cyan-300">{cls.studentCount} students</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function TeacherAttendancePage({ students }) {
  const [classId, setClassId] = useState(1);
  const { data, loading, error, reload } = useApiData(
    () => axios.get(`/api/teacher/class/${classId}/attendance`).then((r) => r.data),
    [classId]
  );

  const markAttendance = async (studentId, present) => {
    await axios.post(`/api/teacher/class/${classId}/attendance`, {
      studentId,
      date: new Date().toISOString().split('T')[0],
      present,
    });
    reload();
  };

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Attendance" title="Attendance Management" description="Track and manage student attendance." />
      <div className={cardClass}>
        <select className={inputClass} value={classId} onChange={(e) => setClassId(Number(e.target.value))}>
          <option value={1}>Class 1 - Mathematics 101</option>
          <option value={2}>Class 2 - Physics 201</option>
        </select>
        <div className="mt-4 space-y-2">
          {(students || []).map((student) => {
            const record = (data?.attendance || []).find((a) => a.studentId === student.id);
            return (
              <div key={student.id} className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3">
                <span className="text-white">{student.name}</span>
                <div className="flex gap-2">
                  <button onClick={() => markAttendance(student.id, true)} className={`rounded-full px-3 py-1 text-sm ${record?.present ? 'bg-emerald-500/20 text-emerald-300' : 'border border-slate-700 text-slate-400'}`}>Present</button>
                  <button onClick={() => markAttendance(student.id, false)} className={`rounded-full px-3 py-1 text-sm ${record && !record.present ? 'bg-rose-500/20 text-rose-300' : 'border border-slate-700 text-slate-400'}`}>Absent</button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function TeacherAssignmentsPage() {
  const { data, loading, error, reload } = useApiData(() => axios.get('/api/teacher/assignments').then((r) => r.data));
  const [form, setForm] = useState({ title: '', description: '', dueDate: '', classId: 1, maxPoints: 100 });

  const create = async (e) => {
    e.preventDefault();
    await axios.post('/api/teacher/assignments', form);
    setForm({ title: '', description: '', dueDate: '', classId: 1, maxPoints: 100 });
    reload();
  };

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Assignments" title="Assignment Management" description="Create and manage assignments." />
      <div className={cardClass}>
        <form onSubmit={create} className="grid gap-3 md:grid-cols-2">
          <input className={inputClass} placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          <input className={inputClass} type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} required />
          <textarea className={`${inputClass} md:col-span-2`} placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <button type="submit" className={btnPrimary}>Create Assignment</button>
        </form>
        <div className="mt-6 space-y-2">
          {(data?.assignments || []).map((a) => (
            <div key={a.id} className="rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3">
              <p className="font-medium text-white">{a.title}</p>
              <p className="text-sm text-slate-400">Due: {a.dueDate} · {a.maxPoints} pts</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function TeacherGradingPage({ students }) {
  const { data, loading, error, reload } = useApiData(() => axios.get('/api/teacher/assignments').then((r) => r.data));
  const [form, setForm] = useState({ assignmentId: '', studentId: '', grade: '', feedback: '' });

  const submitGrade = async (e) => {
    e.preventDefault();
    await axios.put(`/api/teacher/assignments/${form.assignmentId}/grade`, {
      studentId: Number(form.studentId),
      grade: Number(form.grade),
      feedback: form.feedback,
    });
    setForm({ assignmentId: '', studentId: '', grade: '', feedback: '' });
    reload();
  };

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Grading" title="Assignment Grading" description="Grade student submissions." />
      <div className={cardClass}>
        <form onSubmit={submitGrade} className="grid gap-3 md:grid-cols-2">
          <select className={inputClass} value={form.assignmentId} onChange={(e) => setForm({ ...form, assignmentId: e.target.value })} required>
            <option value="">Select assignment</option>
            {(data?.assignments || []).map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}
          </select>
          <select className={inputClass} value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })} required>
            <option value="">Select student</option>
            {(students || []).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <input className={inputClass} type="number" placeholder="Grade (0-100)" value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value })} required />
          <input className={inputClass} placeholder="Feedback" value={form.feedback} onChange={(e) => setForm({ ...form, feedback: e.target.value })} />
          <button type="submit" className={btnPrimary}>Submit Grade</button>
        </form>
      </div>
    </div>
  );
}

export function TeacherPerformancePage() {
  const { data, loading, error, reload } = useApiData(() => axios.get('/api/teacher/student-performance').then((r) => r.data));

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const analytics = data?.analytics || {};
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Performance" title="Student Performance" description="View student performance analytics." />
      <div className="grid gap-4 md:grid-cols-3">
        <div className={cardClass}><p className="text-slate-400">Class Performance</p><p className="mt-2 text-2xl font-semibold text-white">{analytics.overallClassPerformance}</p></div>
        <div className={cardClass}><p className="text-slate-400">Average Grade</p><p className="mt-2 text-2xl font-semibold text-white">{analytics.averageClassGrade}%</p></div>
        <div className={cardClass}><p className="text-slate-400">Attendance Rate</p><p className="mt-2 text-2xl font-semibold text-white">{analytics.attendanceRate}%</p></div>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className={cardClass}>
          <h2 className="text-lg font-semibold text-white">Top Students</h2>
          <div className="mt-3 space-y-2">
            {(analytics.topStudents || []).map((s) => (
              <div key={s.id} className="flex justify-between rounded-2xl border border-slate-800 bg-slate-950/70 px-3 py-2">
                <span className="text-white">{s.name}</span>
                <span className="text-cyan-300">{Math.round(s.averageGrade || s.gpa * 25)}%</span>
              </div>
            ))}
          </div>
        </div>
        <div className={cardClass}>
          <h2 className="text-lg font-semibold text-white">At-Risk Students</h2>
          <div className="mt-3 space-y-2">
            {(analytics.atRiskStudents || []).map((s) => (
              <div key={s.id} className="flex justify-between rounded-2xl border border-rose-500/20 bg-rose-500/10 px-3 py-2">
                <span className="text-white">{s.name}</span>
                <span className="capitalize text-rose-300">{s.risk}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function TeacherInterventionsPage({ students }) {
  const { data, loading, error, reload } = useApiData(() => axios.get('/api/teacher/interventions').then((r) => r.data));
  const [form, setForm] = useState({ studentId: '', type: 'Tutoring', description: '', dueDate: '', priority: 'medium' });

  const create = async (e) => {
    e.preventDefault();
    await axios.post(`/api/teacher/student/${form.studentId}/intervention`, form);
    setForm({ studentId: '', type: 'Tutoring', description: '', dueDate: '', priority: 'medium' });
    reload();
  };

  const updateStatus = async (id, status) => {
    await axios.put(`/api/teacher/interventions/${id}`, { status });
    reload();
  };

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Interventions" title="Intervention Planner" description="Plan and track student interventions." />
      <div className={cardClass}>
        <form onSubmit={create} className="grid gap-3 md:grid-cols-2">
          <select className={inputClass} value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })} required>
            <option value="">Select student</option>
            {(students || []).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <input className={inputClass} placeholder="Type" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} />
          <input className={inputClass} type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
          <textarea className={`${inputClass} md:col-span-2`} placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <button type="submit" className={btnPrimary}>Plan Intervention</button>
        </form>
        <div className="mt-6 space-y-2">
          {(data?.interventions || []).map((item) => (
            <div key={item.id} className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3">
              <div>
                <p className="font-medium text-white">{item.type}</p>
                <p className="text-sm text-slate-400">{item.description}</p>
              </div>
              <select value={item.status} onChange={(e) => updateStatus(item.id, e.target.value)} className="rounded-xl border border-slate-700 bg-slate-950 px-2 py-1 text-sm text-white">
                <option value="planned">Planned</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function TeacherCommunicationPage({ students }) {
  const [form, setForm] = useState({ studentId: '', subject: '', message: '' });
  const [sent, setSent] = useState([]);

  const send = async (e) => {
    e.preventDefault();
    const res = await axios.post(`/api/teacher/student/${form.studentId}/message-parent`, form);
    setSent((prev) => [res.data.message, ...prev]);
    setForm({ studentId: '', subject: '', message: '' });
  };

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Communication" title="Parent Communication" description="Send messages to student parents." />
      <div className={cardClass}>
        <form onSubmit={send} className="space-y-3">
          <select className={inputClass} value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })} required>
            <option value="">Select student</option>
            {(students || []).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <input className={inputClass} placeholder="Subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} required />
          <textarea className={inputClass} placeholder="Message" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required />
          <button type="submit" className={btnPrimary}><Send size={16} className="inline mr-1" />Send to Parent</button>
        </form>
        <div className="mt-4 space-y-2">
          {sent.map((m) => (
            <div key={m.id} className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3 text-sm">
              <p className="font-medium text-white">{m.subject}</p>
              <p className="text-slate-400">{m.message}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function TeacherResourcesPage() {
  const [classId, setClassId] = useState(1);
  const { data, loading, error, reload } = useApiData(
    () => axios.get(`/api/teacher/class/${classId}/resources`).then((r) => r.data),
    [classId]
  );
  const [form, setForm] = useState({ name: '', type: 'PDF', url: '', description: '' });

  const upload = async (e) => {
    e.preventDefault();
    await axios.post(`/api/teacher/class/${classId}/resources`, form);
    setForm({ name: '', type: 'PDF', url: '', description: '' });
    reload();
  };

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Resources" title="Course Resources" description="Manage course materials and resources." />
      <div className={cardClass}>
        <select className={inputClass} value={classId} onChange={(e) => setClassId(Number(e.target.value))}>
          <option value={1}>Class 1</option>
          <option value={2}>Class 2</option>
        </select>
        <form onSubmit={upload} className="mt-4 grid gap-3 md:grid-cols-2">
          <input className={inputClass} placeholder="Resource name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <input className={inputClass} placeholder="URL" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} />
          <button type="submit" className={btnPrimary}>Add Resource</button>
        </form>
        <div className="mt-4 space-y-2">
          {(data?.resources || []).map((r) => (
            <div key={r.id} className="rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3">
              <p className="font-medium text-white">{r.name}</p>
              <p className="text-sm text-slate-400">{r.type} · {r.url}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function TeacherCalendarPage() {
  const { data, loading, error, reload } = useApiData(() => axios.get('/api/teacher/my-calendar').then((r) => r.data));
  const [form, setForm] = useState({ title: '', date: '', time: '', type: 'class', description: '' });

  const addEvent = async (e) => {
    e.preventDefault();
    await axios.post('/api/teacher/calendar-event', form);
    setForm({ title: '', date: '', time: '', type: 'class', description: '' });
    reload();
  };

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Calendar" title="Calendar & Timetable" description="View your schedule and upcoming events." />
      <div className={cardClass}>
        <form onSubmit={addEvent} className="grid gap-3 md:grid-cols-2">
          <input className={inputClass} placeholder="Event title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          <input className={inputClass} type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
          <input className={inputClass} placeholder="Time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} />
          <button type="submit" className={btnPrimary}>Add Event</button>
        </form>
        <div className="mt-6 space-y-2">
          {(data?.events || []).map((ev) => (
            <div key={ev.id} className="flex justify-between rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3">
              <div><p className="font-medium text-white">{ev.title}</p><p className="text-sm capitalize text-slate-400">{ev.type}</p></div>
              <span className="text-cyan-300">{ev.date} {ev.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── STUDENT PAGES ─────────────────────────────────────────────

export function StudentDashboardPage() {
  const { data, loading, error, reload } = useApiData(() => axios.get('/api/student/dashboard').then((r) => r.data));

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Student Dashboard" title={`Welcome, ${data?.student?.name || 'Student'}`} description="Your personal academic overview." />
      <div className="grid gap-4 md:grid-cols-4">
        <div className={cardClass}><p className="text-slate-400">Attendance</p><p className="mt-2 text-2xl font-semibold text-white">{data?.attendanceSummary?.present}%</p></div>
        <div className={cardClass}><p className="text-slate-400">GPA</p><p className="mt-2 text-2xl font-semibold text-white">{data?.student?.gpa || '—'}</p></div>
        <div className={cardClass}><p className="text-slate-400">Risk Level</p><p className="mt-2 text-2xl font-semibold capitalize text-white">{data?.student?.risk || 'low'}</p></div>
        <div className={cardClass}><p className="text-slate-400">Pending Assignments</p><p className="mt-2 text-2xl font-semibold text-white">{data?.upcomingAssignments?.length || 0}</p></div>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className={cardClass}>
          <h2 className="text-lg font-semibold text-white">Upcoming Assignments</h2>
          <div className="mt-3 space-y-2">
            {(data?.upcomingAssignments || []).map((a) => (
              <div key={a.id} className="rounded-2xl border border-slate-800 bg-slate-950/70 px-3 py-2">
                <p className="text-white">{a.title}</p>
                <p className="text-sm text-slate-400">Due: {a.dueDate}</p>
              </div>
            ))}
          </div>
        </div>
        <div className={cardClass}>
          <div className="flex items-center gap-2 text-cyan-300"><Sparkles size={16} /><h2 className="text-lg font-semibold">AI Recommendations</h2></div>
          <div className="mt-3 space-y-2">
            {(data?.aiRecommendations || []).map((rec) => (
              <div key={rec} className="rounded-2xl border border-slate-800 bg-slate-950/70 px-3 py-2 text-sm text-slate-400">{rec}</div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function StudentAttendancePage() {
  const { data, loading, error, reload } = useApiData(() => axios.get('/api/student/attendance').then((r) => r.data));

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Attendance" title="My Attendance" description="View your attendance record." />
      <div className="grid gap-4 md:grid-cols-4">
        {Object.entries(data?.summary || {}).map(([key, val]) => (
          <div key={key} className={cardClass}><p className="capitalize text-slate-400">{key}</p><p className="mt-2 text-2xl font-semibold text-white">{val}%</p></div>
        ))}
      </div>
      <div className={cardClass}>
        <h2 className="text-lg font-semibold text-white">History</h2>
        <div className="mt-3 space-y-2">
          {(data?.history || []).map((h, i) => (
            <div key={i} className="flex justify-between rounded-2xl border border-slate-800 bg-slate-950/70 px-3 py-2">
              <span className="text-white">{h.date}</span>
              <span className={h.status === 'Present' || h.present ? 'text-emerald-400' : 'text-rose-400'}>{h.status || (h.present ? 'Present' : 'Absent')}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function StudentAssignmentsPage() {
  const { data, loading, error, reload } = useApiData(() => axios.get('/api/student/assignments').then((r) => r.data));
  const [submitId, setSubmitId] = useState(null);
  const [submissionText, setSubmissionText] = useState('');

  const submit = async (assignmentId) => {
    await axios.post(`/api/student/assignments/${assignmentId}/submit`, { submissionText });
    setSubmitId(null);
    setSubmissionText('');
    reload();
  };

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Assignments" title="My Assignments" description="View and submit assignments." />
      <div className={cardClass}>
        <div className="space-y-3">
          {(data?.assignments || []).map((a) => (
            <div key={a.id} className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
              <div className="flex justify-between">
                <div><p className="font-medium text-white">{a.title}</p><p className="text-sm text-slate-400">Due: {a.dueDate}</p></div>
                <span className={`rounded-full px-3 py-1 text-xs capitalize ${a.status === 'submitted' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'}`}>{a.status || 'pending'}</span>
              </div>
              {a.status !== 'submitted' && submitId !== a.id ? (
                <button onClick={() => setSubmitId(a.id)} className={`mt-3 ${btnPrimary}`}>Submit</button>
              ) : null}
              {submitId === a.id ? (
                <div className="mt-3 space-y-2">
                  <textarea className={inputClass} placeholder="Your submission..." value={submissionText} onChange={(e) => setSubmissionText(e.target.value)} />
                  <button onClick={() => submit(a.id)} className={btnPrimary}>Confirm Submit</button>
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function StudentGradesPage() {
  const { data, loading, error, reload } = useApiData(() => axios.get('/api/student/grades').then((r) => r.data));

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Grades" title="My Grades & GPA" description="View your grades and GPA." />
      <div className="grid gap-4 md:grid-cols-3">
        <div className={cardClass}><p className="text-slate-400">GPA</p><p className="mt-2 text-3xl font-semibold text-cyan-300">{data?.gpa}</p></div>
        <div className={cardClass}><p className="text-slate-400">Earned Credits</p><p className="mt-2 text-3xl font-semibold text-white">{data?.earnedCredits}</p></div>
        <div className={cardClass}><p className="text-slate-400">Total Credits</p><p className="mt-2 text-3xl font-semibold text-white">{data?.totalCredits}</p></div>
      </div>
      <div className={cardClass}>
        <div className="space-y-2">
          {(data?.grades || []).map((g) => (
            <div key={g.id} className="flex justify-between rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3">
              <span className="text-white">Assignment #{g.assignmentId}</span>
              <span className="font-semibold text-cyan-300">{g.grade}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function StudentRecommendationsPage() {
  const { data, loading, error, reload } = useApiData(() => axios.get('/api/student/ai-recommendations').then((r) => r.data));

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="AI Recommendations" title="Personalized Recommendations" description="AI-powered academic guidance." />
      <div className={cardClass}>
        <p className="text-sm text-slate-400">Confidence: {Math.round((data?.confidence || 0) * 100)}%</p>
        <div className="mt-4 space-y-3">
          {(data?.recommendations || []).map((rec) => (
            <div key={rec} className="flex items-start gap-3 rounded-2xl border border-cyan-500/20 bg-cyan-500/10 p-4">
              <Sparkles size={16} className="mt-1 text-cyan-300" />
              <p className="text-slate-300">{rec}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function StudentStudyPlanPage() {
  const { data, loading, error, reload } = useApiData(() => axios.get('/api/student/study-plan').then((r) => r.data));
  const [plan, setPlan] = useState([]);

  useEffect(() => {
    if (data?.studyPlan?.plan) setPlan(data.studyPlan.plan);
  }, [data]);

  const save = async () => {
    await axios.put('/api/student/study-plan', { plan });
    reload();
  };

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Study Planner" title="My Study Plan" description="Manage your weekly study schedule." />
      <div className={cardClass}>
        <div className="space-y-2">
          {plan.map((item, i) => (
            <div key={i} className="grid gap-2 rounded-2xl border border-slate-800 bg-slate-950/70 p-3 md:grid-cols-5">
              <input className={inputClass} value={item.day} onChange={(e) => { const next = [...plan]; next[i] = { ...item, day: e.target.value }; setPlan(next); }} />
              <input className={inputClass} value={item.subject} onChange={(e) => { const next = [...plan]; next[i] = { ...item, subject: e.target.value }; setPlan(next); }} />
              <input className={inputClass} value={item.topics} onChange={(e) => { const next = [...plan]; next[i] = { ...item, topics: e.target.value }; setPlan(next); }} />
              <input className={inputClass} type="number" value={item.hours} onChange={(e) => { const next = [...plan]; next[i] = { ...item, hours: Number(e.target.value) }; setPlan(next); }} />
              <span className="flex items-center text-sm capitalize text-slate-400">{item.priority}</span>
            </div>
          ))}
        </div>
        <button onClick={save} className={`mt-4 ${btnPrimary}`}>Save Study Plan</button>
      </div>
    </div>
  );
}

export function StudentGoalsPage() {
  const { data, loading, error, reload } = useApiData(() => axios.get('/api/student/goals').then((r) => r.data));
  const [form, setForm] = useState({ name: '', targetDate: '', category: 'academic' });

  const addGoal = async (e) => {
    e.preventDefault();
    await axios.post('/api/student/goals', form);
    setForm({ name: '', targetDate: '', category: 'academic' });
    reload();
  };

  const updateProgress = async (id, progress) => {
    await axios.put(`/api/student/goals/${id}`, { progress, status: progress >= 100 ? 'completed' : 'active' });
    reload();
  };

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Goals" title="My Goals" description="Track your academic goals." />
      <div className={cardClass}>
        <form onSubmit={addGoal} className="flex flex-wrap gap-3">
          <input className={inputClass} placeholder="Goal name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <input className={inputClass} type="date" value={form.targetDate} onChange={(e) => setForm({ ...form, targetDate: e.target.value })} />
          <button type="submit" className={btnPrimary}>Add Goal</button>
        </form>
        <div className="mt-6 space-y-3">
          {(data?.goals || []).map((g) => (
            <div key={g.id} className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
              <div className="flex justify-between"><p className="font-medium text-white">{g.name}</p><span className="text-sm text-slate-400">Target: {g.targetDate}</span></div>
              <div className="mt-2 flex items-center gap-3">
                <input type="range" min="0" max="100" value={g.progress || 0} onChange={(e) => updateProgress(g.id, Number(e.target.value))} className="flex-1" />
                <span className="text-cyan-300">{g.progress || 0}%</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function StudentProgressPage() {
  const { data, loading, error, reload } = useApiData(() => axios.get('/api/student/progress-timeline').then((r) => r.data));
  const [event, setEvent] = useState('');

  const addEntry = async (e) => {
    e.preventDefault();
    await axios.post('/api/student/progress-timeline', { event, type: 'achievement' });
    setEvent('');
    reload();
  };

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Progress" title="Progress Timeline" description="View your academic progress over time." />
      <div className={cardClass}>
        <form onSubmit={addEntry} className="flex gap-3">
          <input className={inputClass} placeholder="Add milestone..." value={event} onChange={(e) => setEvent(e.target.value)} required />
          <button type="submit" className={btnPrimary}>Add</button>
        </form>
        <div className="mt-6 space-y-3">
          {(data?.timeline || []).map((item, i) => (
            <div key={item.id || i} className="flex gap-4 rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-cyan-500/20 text-cyan-300"><CheckCircle2 size={18} /></div>
              <div><p className="font-medium text-white">{item.event}</p><p className="text-sm text-slate-400">{item.date} · {item.type}</p></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function StudentForumPage() {
  const { data, loading, error, reload } = useApiData(() => axios.get('/api/student/discussion-forum').then((r) => r.data));
  const [form, setForm] = useState({ title: '', content: '', category: 'general' });

  const post = async (e) => {
    e.preventDefault();
    await axios.post('/api/student/discussion-forum', form);
    setForm({ title: '', content: '', category: 'general' });
    reload();
  };

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Discussion Forum" title="Class Discussions" description="Participate in class discussions." />
      <div className={cardClass}>
        <form onSubmit={post} className="space-y-3">
          <input className={inputClass} placeholder="Topic title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          <textarea className={inputClass} placeholder="Your question or discussion..." value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} required />
          <button type="submit" className={btnPrimary}>Post Topic</button>
        </form>
        <div className="mt-6 space-y-2">
          {(data?.topics || []).map((t) => (
            <div key={t.id} className="rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3">
              <p className="font-medium text-white">{t.title}</p>
              <p className="text-sm text-slate-400">By {t.author} · {t.replyCount || t.replies || 0} replies</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function StudentAchievementsPage() {
  const { data, loading, error, reload } = useApiData(() => axios.get('/api/student/achievement-badges').then((r) => r.data));

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Achievements" title="My Badges" description="View your earned achievements." />
      <div className={cardClass}>
        <h2 className="text-lg font-semibold text-white">Earned Badges</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {(data?.earnedBadges || []).map((b) => (
            <div key={b.id} className="rounded-2xl border border-cyan-500/20 bg-cyan-500/10 p-4 text-center">
              <div className="text-3xl">{b.icon}</div>
              <p className="mt-2 font-medium text-white">{b.name}</p>
              <p className="text-xs text-slate-400">{b.earnedDate}</p>
            </div>
          ))}
        </div>
        <h2 className="mt-8 text-lg font-semibold text-white">Available Badges</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {(data?.availableBadges || []).map((b) => (
            <div key={b.id} className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4 text-center opacity-60">
              <div className="text-3xl">{b.icon}</div>
              <p className="mt-2 font-medium text-white">{b.name}</p>
              <p className="text-xs text-slate-400">{b.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── PARENT PAGES ──────────────────────────────────────────────

export function ParentAttendancePage({ students }) {
  const childId = getChildId(students);
  const { data, loading, error, reload } = useApiData(
    () => axios.get(`/api/parent/child/${childId}/attendance-summary`).then((r) => r.data),
    [childId]
  );

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Attendance" title="Child's Attendance" description="View your child's attendance record." />
      <div className="grid gap-4 md:grid-cols-3">
        {Object.entries(data?.summary || {}).map(([key, val]) => (
          <div key={key} className={cardClass}><p className="capitalize text-slate-400">{key}</p><p className="mt-2 text-2xl font-semibold text-white">{val}%</p></div>
        ))}
      </div>
      <div className={cardClass}>
        {(data?.detailed || []).map((h, i) => (
          <div key={i} className="flex justify-between border-b border-slate-800 py-2 last:border-0">
            <span className="text-white">{h.date}</span>
            <span className="text-emerald-400">{h.status || (h.present ? 'Present' : 'Absent')}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ParentGradesPage({ students }) {
  const childId = getChildId(students);
  const { data, loading, error, reload } = useApiData(
    () => axios.get(`/api/parent/child/${childId}/grade-reports`).then((r) => r.data),
    [childId]
  );

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Grades" title="Child's Grades" description="View your child's grade reports." />
      <div className="grid gap-4 md:grid-cols-3">
        <div className={cardClass}><p className="text-slate-400">GPA</p><p className="mt-2 text-3xl font-semibold text-cyan-300">{data?.gpa}</p></div>
        <div className={cardClass}><p className="text-slate-400">Class Rank</p><p className="mt-2 text-3xl font-semibold text-white">#{data?.classRank}</p></div>
        <div className={cardClass}><p className="text-slate-400">Credits</p><p className="mt-2 text-3xl font-semibold text-white">{data?.earnedCredits}/{data?.totalCredits}</p></div>
      </div>
      <div className={cardClass}>
        {(data?.grades || []).map((g) => (
          <div key={g.id} className="flex justify-between border-b border-slate-800 py-2">
            <span className="text-white">Assignment #{g.assignmentId}</span>
            <span className="text-cyan-300">{g.grade}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ParentRecommendationsPage({ students }) {
  const childId = getChildId(students);
  const { data, loading, error, reload } = useApiData(
    () => axios.get(`/api/parent/child/${childId}/ai-recommendations-parents`).then((r) => r.data),
    [childId]
  );

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="AI Recommendations" title="Parent Guidance" description="AI-powered recommendations for supporting your child." />
      <div className={cardClass}>
        {(data?.recommendations || []).map((rec) => (
          <div key={rec} className="mb-3 rounded-2xl border border-cyan-500/20 bg-cyan-500/10 p-4 text-slate-300">{rec}</div>
        ))}
      </div>
    </div>
  );
}

export function ParentMessagesPage({ students }) {
  const childId = getChildId(students);
  const { data, loading, error, reload } = useApiData(
    () => axios.get(`/api/parent/child/${childId}/messages`).then((r) => r.data),
    [childId]
  );
  const [form, setForm] = useState({ subject: '', message: '' });

  const send = async (e) => {
    e.preventDefault();
    await axios.post(`/api/parent/child/${childId}/message-teacher`, { teacherId: 50, ...form });
    setForm({ subject: '', message: '' });
    reload();
  };

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Messages" title="Teacher Communication" description="Message your child's teachers." />
      <div className={cardClass}>
        <form onSubmit={send} className="space-y-3">
          <input className={inputClass} placeholder="Subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} required />
          <textarea className={inputClass} placeholder="Message" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required />
          <button type="submit" className={btnPrimary}><Send size={16} className="inline mr-1" />Send</button>
        </form>
        <div className="mt-4 space-y-2">
          {(data?.messages || []).map((m) => (
            <div key={m.id} className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3">
              <p className="font-medium text-white">{m.subject}</p>
              <p className="text-sm text-slate-400">{m.message}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ParentMeetingsPage({ students }) {
  const childId = getChildId(students);
  const { data, loading, error, reload } = useApiData(
    () => axios.get(`/api/parent/child/${childId}/meetings`).then((r) => r.data),
    [childId]
  );
  const [form, setForm] = useState({ date: '', time: '', reason: '' });

  const schedule = async (e) => {
    e.preventDefault();
    await axios.post(`/api/parent/child/${childId}/schedule-meeting`, { teacherId: 50, ...form });
    setForm({ date: '', time: '', reason: '' });
    reload();
  };

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Meetings" title="Meeting Scheduler" description="Schedule meetings with teachers." />
      <div className={cardClass}>
        <form onSubmit={schedule} className="grid gap-3 md:grid-cols-2">
          <input className={inputClass} type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
          <input className={inputClass} placeholder="Time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} required />
          <textarea className={`${inputClass} md:col-span-2`} placeholder="Reason" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} />
          <button type="submit" className={btnPrimary}>Schedule Meeting</button>
        </form>
        <div className="mt-6 space-y-2">
          {(data?.meetings || []).map((m) => (
            <div key={m.id} className="flex justify-between rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3">
              <div><p className="text-white">{m.reason}</p><p className="text-sm capitalize text-slate-400">{m.status}</p></div>
              <span className="text-cyan-300">{m.date} {m.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ParentPaymentsPage({ students }) {
  const childId = getChildId(students);
  const { data, loading, error, reload } = useApiData(
    () => axios.get(`/api/parent/child/${childId}/payment-status`).then((r) => r.data),
    [childId]
  );

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const payment = data?.payment || {};
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Payments" title="Payment Status" description="View fee and payment status." />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className={cardClass}><p className="text-slate-400">Status</p><p className="mt-2 text-2xl font-semibold text-emerald-400">{payment.status}</p></div>
        <div className={cardClass}><p className="text-slate-400">Total Fees</p><p className="mt-2 text-2xl font-semibold text-white">${payment.totalFees?.toLocaleString()}</p></div>
        <div className={cardClass}><p className="text-slate-400">Paid</p><p className="mt-2 text-2xl font-semibold text-white">${payment.paidAmount?.toLocaleString()}</p></div>
        <div className={cardClass}><p className="text-slate-400">Balance</p><p className="mt-2 text-2xl font-semibold text-rose-300">${payment.balance?.toLocaleString()}</p></div>
      </div>
    </div>
  );
}

export function ParentNotificationsPage() {
  const { data, loading, error, reload } = useApiData(() => axios.get('/api/parent/my-notifications').then((r) => r.data));

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Notifications" title="My Notifications" description="View important notifications." />
      <div className={cardClass}>
        {(data?.notifications || []).map((n) => (
          <div key={n.id} className={`mb-2 rounded-2xl border px-4 py-3 ${n.read ? 'border-slate-800 bg-slate-950/70' : 'border-cyan-500/20 bg-cyan-500/10'}`}>
            <p className="text-white">{n.message}</p>
            <p className="text-xs text-slate-500">{new Date(n.timestamp).toLocaleString()}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ParentProgressPage({ students }) {
  const childId = getChildId(students);
  const { data, loading, error, reload } = useApiData(
    () => axios.get(`/api/parent/child/${childId}/progress-history`).then((r) => r.data),
    [childId]
  );

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Progress" title="Child's Progress History" description="View your child's academic progress." />
      <div className={cardClass}>
        {(data?.history || []).map((item, i) => (
          <div key={item.id || i} className="flex gap-4 border-b border-slate-800 py-4 last:border-0">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-cyan-500/20 text-cyan-300"><CheckCircle2 size={18} /></div>
            <div><p className="font-medium text-white">{item.description || item.event}</p><p className="text-sm text-slate-400">{item.date} · {item.type}</p></div>
          </div>
        ))}
      </div>
    </div>
  );
}
