import { Route, Routes, NavLink, Navigate, useNavigate } from 'react-router-dom';
import { LayoutDashboard, ShieldCheck, Users, TrendingUp, BrainCircuit, Mail, Sparkles, Activity, ArrowRight, GraduationCap, Plus, Pencil, Trash2, Eye, AlertTriangle, LogOut, Send, Home, MessageCircle, Bell, CalendarDays, FileText, Upload, Settings, Search, Filter, FileSpreadsheet, Download, CheckCircle2, Target, BookOpen, MessagesSquare, Clock3, BadgeCheck, UserCog, Building2, FileCheck, Shield, MessageSquare, Calendar, Award, Target as TargetIcon, BarChart3, Lock, Database, Printer, Send as SendIcon, History, CheckSquare, FolderOpen, User, Users as UsersIcon, School, Briefcase } from 'lucide-react';
import { useEffect, useState } from 'react';
import axios from 'axios';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell, Legend, BarChart, Bar, AreaChart, Area } from 'recharts';
import {
  AdminUsersPage, AdminDepartmentsPage, AdminCoursesPage, AdminAIMonitoringPage,
  AdminAuditLogsPage, AdminSecurityPage, AdminReportsPage, AdminNotificationsPage,
  AdminBulkPage, AdminSettingsPage,
  TeacherClassesPage, TeacherAttendancePage, TeacherAssignmentsPage, TeacherGradingPage,
  TeacherPerformancePage, TeacherInterventionsPage, TeacherCommunicationPage,
  TeacherResourcesPage, TeacherCalendarPage,
  StudentDashboardPage, StudentAttendancePage, StudentAssignmentsPage, StudentGradesPage,
  StudentRecommendationsPage, StudentStudyPlanPage, StudentGoalsPage, StudentProgressPage,
  StudentForumPage, StudentAchievementsPage,
  ParentAttendancePage, ParentGradesPage, ParentRecommendationsPage, ParentMessagesPage,
  ParentMeetingsPage, ParentPaymentsPage, ParentNotificationsPage, ParentProgressPage,
} from './RolePages';

console.log('App.jsx loaded successfully');

const adminNavItems = [
  { label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Students', to: '/admin/students', icon: Users },
  { label: 'Risk Insights', to: '/admin/risk', icon: ShieldCheck },
  { label: 'Analytics', to: '/admin/analytics', icon: TrendingUp },
  { label: 'AI Prediction', to: '/admin/ai-prediction', icon: Sparkles },
  { label: 'Communications', to: '/admin/communications', icon: Mail },
  { label: 'AI Assistant', to: '/admin/ai-chat', icon: MessageCircle },
  { label: 'Users & Roles', to: '/admin/users', icon: UserCog },
  { label: 'Departments', to: '/admin/departments', icon: Building2 },
  { label: 'Courses', to: '/admin/courses', icon: BookOpen },
  { label: 'AI Monitoring', to: '/admin/ai-monitoring', icon: BrainCircuit },
  { label: 'Audit Logs', to: '/admin/audit-logs', icon: FileCheck },
  { label: 'System Settings', to: '/admin/settings', icon: Settings },
  { label: 'Security', to: '/admin/security', icon: Shield },
  { label: 'Reports', to: '/admin/reports', icon: FileText },
  { label: 'Notifications', to: '/admin/notifications', icon: Bell },
  { label: 'Bulk Import/Export', to: '/admin/bulk', icon: FileSpreadsheet },
];

const teacherNavItems = [
  { label: 'Dashboard', to: '/teacher/dashboard', icon: LayoutDashboard },
  { label: 'Students', to: '/teacher/students', icon: Users },
  { label: 'AI Prediction', to: '/teacher/ai-prediction', icon: Sparkles },
  { label: 'My Classes', to: '/teacher/classes', icon: School },
  { label: 'Attendance', to: '/teacher/attendance', icon: CheckSquare },
  { label: 'Assignments', to: '/teacher/assignments', icon: FileText },
  { label: 'Grading', to: '/teacher/grading', icon: Award },
  { label: 'Student Performance', to: '/teacher/performance', icon: TrendingUp },
  { label: 'AI Risk Insights', to: '/teacher/ai-risk', icon: ShieldCheck },
  { label: 'Interventions', to: '/teacher/interventions', icon: TargetIcon },
  { label: 'Parent Communication', to: '/teacher/communication', icon: MessageSquare },
  { label: 'Resources', to: '/teacher/resources', icon: FolderOpen },
  { label: 'Calendar', to: '/teacher/calendar', icon: Calendar },
];

const studentNavItems = [
  { label: 'Dashboard', to: '/student/dashboard', icon: LayoutDashboard },
  { label: 'Attendance', to: '/student/attendance', icon: CheckSquare },
  { label: 'Assignments', to: '/student/assignments', icon: FileText },
  { label: 'Grades', to: '/student/grades', icon: Award },
  { label: 'AI Recommendations', to: '/student/recommendations', icon: Sparkles },
  { label: 'Study Planner', to: '/student/study-plan', icon: BookOpen },
  { label: 'Goals', to: '/student/goals', icon: TargetIcon },
  { label: 'Progress Timeline', to: '/student/progress', icon: History },
  { label: 'Discussion Forum', to: '/student/forum', icon: MessageCircle },
  { label: 'Achievements', to: '/student/achievements', icon: BadgeCheck },
  { label: 'Settings', to: '/student/settings', icon: Settings },
];

const parentNavItems = [
  { label: 'Dashboard', to: '/parent/dashboard', icon: LayoutDashboard },
  { label: 'Child Overview', to: '/parent/overview', icon: User },
  { label: 'Attendance', to: '/parent/attendance', icon: CheckSquare },
  { label: 'Grade Reports', to: '/parent/grades', icon: Award },
  { label: 'AI Recommendations', to: '/parent/recommendations', icon: Sparkles },
  { label: 'Teacher Messages', to: '/parent/messages', icon: MessageSquare },
  { label: 'Meetings', to: '/parent/meetings', icon: Calendar },
  { label: 'Payment Status', to: '/parent/payments', icon: Briefcase },
  { label: 'Notifications', to: '/parent/notifications', icon: Bell },
  { label: 'Progress History', to: '/parent/progress', icon: History },
];

const getNavItems = (role) => {
  switch (role) {
    case 'admin': return adminNavItems;
    case 'teacher': return teacherNavItems;
    case 'student': return studentNavItems;
    case 'parent': return parentNavItems;
    default: return adminNavItems;
  }
};

const palette = ['#22d3ee', '#818cf8', '#f59e0b', '#34d399'];

function StatCard({ title, value, delta }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 shadow-soft">
      <p className="text-sm text-slate-400">{title}</p>
      <div className="mt-3 flex items-end justify-between">
        <h3 className="text-3xl font-semibold text-white">{value}</h3>
        <span className="text-sm text-emerald-400">{delta}</span>
      </div>
    </div>
  );
}

function PageHeader({ eyebrow, title, description }) {
  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-8 shadow-soft">
      <p className="text-sm uppercase tracking-[0.35em] text-cyan-400">{eyebrow}</p>
      <h1 className="mt-3 text-4xl font-semibold text-white">{title}</h1>
      <p className="mt-3 max-w-3xl text-lg text-slate-400">{description}</p>
    </div>
  );
}

function SettingsPanel({ role }) {
  const [profile, setProfile] = useState({ name: 'Jordan Lee', email: 'jordan@example.edu', role });
  const [settings, setSettings] = useState({ emailAlerts: true, smsAlerts: true, darkMode: true, aiCoach: true });

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="System Settings" title="Profile and platform management" description="Control alerts, visibility, and profile details from one place." />
      <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-soft">
          <h2 className="text-xl font-semibold text-white">Profile</h2>
          <div className="mt-4 space-y-3">
            <input value={profile.name} onChange={(event) => setProfile({ ...profile, name: event.target.value })} className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
            <input value={profile.email} onChange={(event) => setProfile({ ...profile, email: event.target.value })} className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
            <input value={profile.role} readOnly className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-400" />
          </div>
        </div>
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-soft">
          <h2 className="text-xl font-semibold text-white">Preferences</h2>
          <div className="mt-4 space-y-3 text-sm text-slate-400">
            {[
              ['emailAlerts', 'Email alerts'],
              ['smsAlerts', 'SMS alerts'],
              ['darkMode', 'Dark mode'],
              ['aiCoach', 'AI academic coach'],
            ].map(([key, label]) => (
              <label key={key} className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950/70 px-3 py-2">
                <span>{label}</span>
                <input type="checkbox" checked={settings[key]} onChange={() => setSettings({ ...settings, [key]: !settings[key] })} className="h-4 w-4 rounded border-slate-700 bg-slate-900" />
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function StudentDetailModal({ student, onClose }) {
  if (!student) return null;

  const focus = student.risk === 'high' ? 'Immediate outreach' : student.attendance < 80 ? 'Targeted coaching' : 'Progress check-in';
  const interventionScore = Math.max(40, Math.min(95, student.attendance + (student.risk === 'high' ? 20 : student.risk === 'medium' ? 10 : 5)));
  const supportPlan = student.risk === 'high'
    ? ['Student success call', 'Tutor pairing', 'Parent follow-up']
    : student.attendance < 80
      ? ['Attendance coaching', 'Assignment checkpoint', 'Advisor message']
      : ['Weekly progress review', 'Peer mentor invitation', 'Goal-setting meeting'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4">
      <div className="w-full max-w-3xl rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-soft">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.35em] text-cyan-400">Student Profile</p>
            <h3 className="mt-2 text-2xl font-semibold text-white">{student.name}</h3>
          </div>
          <button onClick={onClose} className="rounded-full border border-slate-700 px-3 py-2 text-sm text-slate-300">Close</button>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
            <p className="text-sm text-slate-400">Risk level</p>
            <p className="mt-2 text-lg font-semibold text-white capitalize">{student.risk}</p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
            <p className="text-sm text-slate-400">Attendance</p>
            <p className="mt-2 text-lg font-semibold text-white">{student.attendance}%</p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
            <p className="text-sm text-slate-400">Cohort</p>
            <p className="mt-2 text-lg font-semibold text-white">{student.cohort || 'Unassigned'}</p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
            <p className="text-sm text-slate-400">Email</p>
            <p className="mt-2 text-lg font-semibold text-white">{student.email || 'No email on file'}</p>
          </div>
        </div>
        <div className="mt-6 rounded-2xl border border-cyan-500/20 bg-cyan-500/10 p-4">
          <p className="text-sm font-medium text-cyan-300">Recommended next step</p>
          <p className="mt-2 text-sm text-slate-300">{focus}: schedule a coaching conversation and review recent LMS activity.</p>
        </div>
        <div className="mt-6 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
            <p className="text-sm text-slate-400">Attendance trend</p>
            <div className="mt-3 h-28">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={[{name:'W1', value: Math.max(60, student.attendance - 5)}, {name:'W2', value: student.attendance}, {name:'W3', value: Math.min(100, student.attendance + 3)}]}>
                  <Line type="monotone" dataKey="value" stroke="#22d3ee" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
            <p className="text-sm text-slate-400">Intervention readiness</p>
            <div className="mt-3 flex items-end gap-3">
              <div className="text-4xl font-semibold text-white">{Math.round(interventionScore)}%</div>
              <div className="text-sm text-slate-400">ready for support action</div>
            </div>
            <div className="mt-3 space-y-2">
              {supportPlan.map((item) => (
                <div key={item} className="rounded-2xl border border-slate-800 bg-slate-900/70 px-3 py-2 text-sm text-slate-300">{item}</div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function DashboardHome({ summary, students, analytics, alerts, role = 'admin' }) {
  const roleCopy = {
    admin: {
      eyebrow: 'Retention Command Center',
      title: 'AI-powered retention intelligence for every learner',
      description: 'Track risk signals, understand dropout drivers, and activate interventions with explainable predictions.',
      primaryMetric: 'Active Students',
      secondaryMetric: 'Risk Alerts',
      tertiaryMetric: 'Interventions',
      quaternaryMetric: 'Avg Attendance',
      assistText: 'Admin overview',
    },
    teacher: {
      eyebrow: 'Teacher Workspace',
      title: 'One dashboard for teaching support and student follow-up',
      description: 'Monitor engagement trends, coordinate support, and keep outreach aligned without leaving the workspace.',
      primaryMetric: 'Students in View',
      secondaryMetric: 'Needs Attention',
      tertiaryMetric: 'Support Actions',
      quaternaryMetric: 'Attendance',
      assistText: 'Teacher overview',
    },
    parent: {
      eyebrow: 'Parent Hub',
      title: 'A simple view of your child’s learning progress and next steps',
      description: 'Stay informed about attendance, recent scores, and practical guidance for supporting learning at home.',
      primaryMetric: 'Attendance',
      secondaryMetric: 'Assignments',
      tertiaryMetric: 'Teacher Messages',
      quaternaryMetric: 'Risk Status',
      assistText: 'Parent overview',
    },
  };

  const copy = roleCopy[role] || roleCopy.admin;
  const roleMetrics = role === 'parent'
    ? [
        <StatCard key="attendance" title={copy.primaryMetric} value={`${students[0]?.attendance || 88}%`} delta="+3.1%" />,
        <StatCard key="assignments" title={copy.secondaryMetric} value="92%" delta="On track" />,
        <StatCard key="messages" title={copy.tertiaryMetric} value="2" delta="New" />,
        <StatCard key="risk" title={copy.quaternaryMetric} value={students[0]?.risk?.toUpperCase() || 'LOW'} delta="Stable" />,
      ]
    : role === 'teacher'
      ? [
          <StatCard key="students" title={copy.primaryMetric} value={students.length.toString()} delta="Updated" />,
          <StatCard key="attention" title={copy.secondaryMetric} value={analytics?.retentionMetrics?.atRiskCount || '12'} delta="This week" />,
          <StatCard key="actions" title={copy.tertiaryMetric} value={analytics?.retentionMetrics?.interventions || '7'} delta="Ready" />,
          <StatCard key="attendance" title={copy.quaternaryMetric} value={`${analytics?.summary?.averageAttendance || 84}%`} delta="+2.1%" />,
        ]
      : [
          <StatCard key="students" title={copy.primaryMetric} value={students.length.toString()} delta="+12.4%" />,
          <StatCard key="risk" title={copy.secondaryMetric} value={analytics?.retentionMetrics?.atRiskCount || '248'} delta="-3.2%" />,
          <StatCard key="interventions" title={copy.tertiaryMetric} value={analytics?.retentionMetrics?.interventions || '94'} delta="+8.1%" />,
          <StatCard key="attendance" title={copy.quaternaryMetric} value={`${analytics?.summary?.averageAttendance || 84}%`} delta="+2.1%" />,
        ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={copy.eyebrow}
        title={copy.title}
        description={copy.description}
      />
      <div className="grid gap-4 md:grid-cols-4">
        {roleMetrics}
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.4fr_0.9fr]">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-soft">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-white">Attendance trend</h2>
              <p className="mt-1 text-sm text-slate-400">Weekly engagement across the active cohort</p>
            </div>
            <div className="rounded-full border border-cyan-500/20 bg-cyan-500/10 px-3 py-1 text-sm text-cyan-300">{copy.assistText}</div>
          </div>
          <div className="mt-5 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={analytics?.attendanceTrend || []}>
                <CartesianGrid stroke="#1f2937" strokeDasharray="3 3" />
                <XAxis dataKey="week" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip />
                <Line type="monotone" dataKey="attendance" stroke="#22d3ee" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-soft">
          <h2 className="text-xl font-semibold text-white">Live alerts</h2>
          <div className="mt-6 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-300">
            {summary ? `API status: ${summary.status}` : 'Checking connectivity...'}
          </div>
          <div className="mt-4 space-y-3">
            {(alerts || []).slice(0, 4).map((alert) => (
              <div key={alert.id} className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3">
                <div className="flex items-center gap-2 text-sm font-medium text-white">
                  <AlertTriangle size={14} className={alert.severity === 'high' ? 'text-rose-400' : 'text-amber-400'} />
                  {alert.title}
                </div>
                <p className="mt-1 text-sm text-slate-400">{alert.message}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function RiskPage({ analytics }) {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Risk Insights"
        title="Early-warning detection and intervention routing"
        description="Every alert is linked to a clear explanation, action plan, and faculty follow-up path."
      />
      <div className="grid gap-6 lg:grid-cols-[1fr_0.8fr]">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-soft">
          <h2 className="text-xl font-semibold text-white">Risk distribution</h2>
          <div className="mt-5 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={analytics?.riskDistribution || []} dataKey="value" nameKey="name" innerRadius={70} outerRadius={100} paddingAngle={3}>
                  { (analytics?.riskDistribution || []).map((entry, index) => <Cell key={entry.name} fill={palette[index % palette.length]} />) }
                </Pie>
                <Legend />
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="space-y-4">
          {analytics?.activityLogs?.map((log) => (
            <div key={log.id} className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5 shadow-soft">
              <div className="flex items-center gap-2 text-cyan-300">
                <Activity size={16} />
                <span className="text-sm font-medium">{log.title}</span>
              </div>
              <p className="mt-2 text-sm text-slate-400">{log.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StudentsPage({ students, refreshStudents }) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [csvText, setCsvText] = useState('');
  const [form, setForm] = useState({ name: '', risk: 'medium', gpa: 3.0, attendance: 80, cohort: '', email: '' });
  const [editingId, setEditingId] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (editingId) {
      await axios.put(`/api/students/${editingId}`, form);
    } else {
      await axios.post('/api/students', form);
    }
    setForm({ name: '', risk: 'medium', gpa: 3.0, attendance: 80, cohort: '', email: '' });
    setEditingId(null);
    refreshStudents();
  };

  const handleEdit = (student) => {
    setEditingId(student.id);
    setForm({ name: student.name, risk: student.risk, gpa: student.gpa, attendance: student.attendance, cohort: student.cohort || '', email: student.email || '' });
  };

  const handleDelete = async (studentId) => {
    await axios.delete(`/api/students/${studentId}`);
    refreshStudents();
  };

  const handleViewDetails = async (studentId) => {
    setDetailLoading(true);
    try {
      const response = await axios.get(`/api/students/${studentId}`);
      setSelectedStudent(response.data);
    } catch (error) {
      setSelectedStudent(null);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleImport = async () => {
    const rows = csvText.trim().split('\n').slice(1).map((line) => {
      const [name, risk, gpa, attendance, cohort, email] = line.split(',');
      return { name, risk, gpa, attendance, cohort, email };
    });
    await axios.post('/api/import-students', { rows });
    setCsvText('');
    refreshStudents();
  };

  const handleExport = async () => {
    const response = await axios.get('/api/export-students', { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'students.csv');
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Student Operations"
        title="Cohort monitoring and intervention ownership"
        description="Faculty can review student trajectories, engagement trends, and recommended actions from a single workspace."
      />
      <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-soft">
        <form onSubmit={handleSubmit} className="grid gap-3 rounded-2xl border border-slate-800 bg-slate-950/70 p-4 md:grid-cols-2">
          <input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Student name" className="rounded-2xl border border-slate-700 bg-slate-900 px-3 py-2 text-white" />
          <input required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="Email" className="rounded-2xl border border-slate-700 bg-slate-900 px-3 py-2 text-white" />
          <input required value={form.cohort} onChange={(event) => setForm({ ...form, cohort: event.target.value })} placeholder="Cohort" className="rounded-2xl border border-slate-700 bg-slate-900 px-3 py-2 text-white" />
          <select value={form.risk} onChange={(event) => setForm({ ...form, risk: event.target.value })} className="rounded-2xl border border-slate-700 bg-slate-900 px-3 py-2 text-white">
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
          <input required type="number" step="0.1" value={form.gpa} onChange={(event) => setForm({ ...form, gpa: Number(event.target.value) })} placeholder="GPA" className="rounded-2xl border border-slate-700 bg-slate-900 px-3 py-2 text-white" />
          <input required type="number" value={form.attendance} onChange={(event) => setForm({ ...form, attendance: Number(event.target.value) })} placeholder="Attendance" className="rounded-2xl border border-slate-700 bg-slate-900 px-3 py-2 text-white" />
          <div className="md:col-span-2 flex items-center gap-3">
            <button type="submit" className="flex items-center gap-2 rounded-full bg-cyan-500 px-4 py-2 font-medium text-slate-950">
              {editingId ? <Pencil size={16} /> : <Plus size={16} />} {editingId ? 'Update' : 'Add'} student
            </button>
            {editingId ? <button type="button" onClick={() => { setEditingId(null); setForm({ name: '', risk: 'medium', gpa: 3.0, attendance: 80, cohort: '', email: '' }); }} className="rounded-full border border-slate-700 px-4 py-2 text-slate-300">Cancel</button> : null}
          </div>
        </form>
      </div>
      <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-soft">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <button onClick={handleExport} className="rounded-full border border-cyan-500/20 bg-cyan-500/10 px-3 py-2 text-sm text-cyan-300">Export CSV</button>
          <button onClick={() => {
            const rows = [['name','risk','gpa','attendance','cohort','email'], ...students.map((student) => [student.name, student.risk, student.gpa, student.attendance, student.cohort || '', student.email || ''])];
            const csv = rows.map((row) => row.join(',')).join('\n');
            const blob = new Blob([csv], { type: 'application/vnd.ms-excel' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = 'students.xls';
            link.click();
            URL.revokeObjectURL(url);
          }} className="rounded-full border border-violet-500/20 bg-violet-500/10 px-3 py-2 text-sm text-violet-300">Export Excel</button>
          <div className="flex flex-1 flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 rounded-2xl border border-slate-700 bg-slate-950 px-3 py-2">
              <Search size={14} className="text-slate-400" />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search" className="bg-transparent text-sm text-white outline-none" />
            </div>
            <div className="flex items-center gap-2 rounded-2xl border border-slate-700 bg-slate-950 px-3 py-2">
              <Filter size={14} className="text-slate-400" />
              <select value={filter} onChange={(event) => setFilter(event.target.value)} className="bg-transparent text-sm text-white outline-none">
                <option value="all">All</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>
          <textarea value={csvText} onChange={(event) => setCsvText(event.target.value)} placeholder="name,risk,gpa,attendance,cohort,email" className="min-h-24 flex-1 rounded-2xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white" />
          <button onClick={handleImport} className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-300">Import rows</button>
        </div>
        <div className="overflow-hidden rounded-2xl border border-slate-800">
          <table className="min-w-full divide-y divide-slate-800 text-left text-sm">
            <thead className="bg-slate-800/80 text-slate-300">
              <tr>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Risk</th>
                <th className="px-4 py-3">GPA</th>
                <th className="px-4 py-3">Attendance</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 bg-slate-900/60">
              {students.filter((student) => (filter === 'all' ? true : student.risk === filter)).filter((student) => student.name.toLowerCase().includes(search.toLowerCase()) || student.email.toLowerCase().includes(search.toLowerCase())).map((student) => (
                <tr key={student.id}>
                  <td className="px-4 py-3 text-white">
                    <div className="font-medium">{student.name}</div>
                    <div className="text-xs text-slate-500">{student.email}</div>
                  </td>
                  <td className="px-4 py-3">{student.risk}</td>
                  <td className="px-4 py-3">{student.gpa}</td>
                  <td className="px-4 py-3">{student.attendance}%</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button onClick={() => handleViewDetails(student.id)} className="rounded-full border border-violet-500/20 bg-violet-500/10 px-3 py-1 text-violet-300">{detailLoading ? 'Loading…' : 'View'} </button>
                      <button onClick={() => handleEdit(student)} className="rounded-full border border-cyan-500/20 bg-cyan-500/10 px-3 py-1 text-cyan-300">Edit</button>
                      <button onClick={() => handleDelete(student.id)} className="rounded-full border border-rose-500/20 bg-rose-500/10 px-3 py-1 text-rose-300">Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <StudentDetailModal student={selectedStudent} onClose={() => setSelectedStudent(null)} />
    </div>
  );
}

function AnalyticsPage({ analytics }) {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Analytics"
        title="Retention performance and institutional health"
        description="Higher-level reporting for attendance, risk, and intervention outcomes."
      />
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard title="Retention rate" value={`${analytics?.retentionMetrics?.retentionRate || '89'}%`} delta="+4.1%" />
        <StatCard title="At-risk students" value={analytics?.retentionMetrics?.atRiskCount || '248'} delta="-8.2%" />
        <StatCard title="Successful interventions" value={analytics?.retentionMetrics?.interventions || '94'} delta="+11.6%" />
      </div>
      <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-soft">
        <h2 className="text-xl font-semibold text-white">Engagement outlook</h2>
        <div className="mt-5 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={analytics?.attendanceTrend || []}>
              <CartesianGrid stroke="#1f2937" strokeDasharray="3 3" />
              <XAxis dataKey="week" stroke="#64748b" />
              <YAxis stroke="#64748b" />
              <Tooltip />
              <Line type="monotone" dataKey="retention" stroke="#34d399" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function AIPredictionPage() {
  const [form, setForm] = useState({ gpa: 3.2, attendance: 84, assignment_speed: 72, lms_engagement: 81, feedback_score: 3.4 });
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const response = await axios.post('/api/predict-risk', form);
      setPrediction(response.data);
    } catch (err) {
      setError('Prediction service could not be reached.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="AI Engine"
        title="Explainable student retention scoring"
        description="Use the same risk model that powers intervention routing with a transparent feature breakdown."
      />
      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <form onSubmit={handleSubmit} className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-soft">
          <h2 className="text-xl font-semibold text-white">Prediction inputs</h2>
          {Object.entries(form).map(([key, value]) => (
            <label key={key} className="mt-4 block text-sm text-slate-400">
              <span className="mb-2 block capitalize">{key.replace('_', ' ')}</span>
              <input
                type="number"
                step="0.1"
                value={value}
                onChange={(event) => setForm({ ...form, [key]: Number(event.target.value) })}
                className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none"
              />
            </label>
          ))}
          <button type="submit" disabled={loading} className="mt-6 flex items-center gap-2 rounded-full bg-cyan-500 px-4 py-2 font-medium text-slate-950">
            {loading ? 'Scoring…' : 'Run prediction'} <ArrowRight size={16} />
          </button>
          {error ? <p className="mt-3 text-sm text-rose-400">{error}</p> : null}
        </form>
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-soft">
          <div className="flex items-center gap-2 text-cyan-300">
            <Sparkles size={18} />
            <span className="text-sm font-medium">Explainable output</span>
          </div>
          {prediction ? (
            <>
              <div className="mt-4 rounded-2xl border border-cyan-500/20 bg-cyan-500/10 p-4">
                <p className="text-sm text-slate-400">Risk score</p>
                <p className="mt-2 text-4xl font-semibold text-white">{Math.round(prediction.risk_score * 100)}%</p>
                <p className="mt-2 text-sm text-cyan-300">{prediction.risk_label.toUpperCase()} risk</p>
              </div>
              <div className="mt-6">
                <h3 className="text-lg font-semibold text-white">Feature importance</h3>
                <div className="mt-3 space-y-3">
                  {Object.entries(prediction.explanation.feature_importance).map(([name, value]) => (
                    <div key={name}>
                      <div className="mb-1 flex justify-between text-sm text-slate-400">
                        <span>{name}</span>
                        <span>{Math.round(value * 100)}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-800">
                        <div className="h-2 rounded-full bg-cyan-500" style={{ width: `${value * 100}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="mt-6 rounded-2xl border border-dashed border-slate-700 p-8 text-center text-slate-400">
              Submit a student profile to receive a risk score and explainability report.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
//test
function CommunicationsPage({ alerts, onSendOutreach }) {
  const [draft, setDraft] = useState({ recipient: '', message: '', channel: 'email' });
  const [sent, setSent] = useState([]);

  const handleSend = async (event) => {
    event.preventDefault();
    const response = await onSendOutreach(draft);
    setSent((prev) => [response, ...prev].slice(0, 5));
    setDraft({ recipient: '', message: '', channel: 'email' });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Communications"
        title="Faculty, parent, and student outreach workflow"
        description="Interventions can be routed directly to the right stakeholder with concise, action-oriented summaries."
      />
      <div className="grid gap-4 lg:grid-cols-3">
        {[
          { title: 'Faculty briefing', detail: '14 high-priority interventions assigned to academic advisors.' },
          { title: 'Parent update', detail: 'Automated contact draft prepared for four at-risk families.' },
          { title: 'Student support', detail: 'Tutoring referrals triggered for three students with attendance declines.' },
        ].map((item) => (
          <div key={item.title} className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-soft">
            <div className="flex items-center gap-2 text-cyan-300">
              <Mail size={16} />
              <span className="text-sm font-medium">{item.title}</span>
            </div>
            <p className="mt-3 text-sm text-slate-400">{item.detail}</p>
          </div>
        ))}
      </div>
      <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-soft">
        <h2 className="text-xl font-semibold text-white">Simulate outreach</h2>
        <form onSubmit={handleSend} className="mt-4 grid gap-3 md:grid-cols-2">
          <input value={draft.recipient} onChange={(event) => setDraft({ ...draft, recipient: event.target.value })} placeholder="Recipient" className="rounded-2xl border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
          <select value={draft.channel} onChange={(event) => setDraft({ ...draft, channel: event.target.value })} className="rounded-2xl border border-slate-700 bg-slate-950 px-3 py-2 text-white">
            <option value="email">Email</option>
            <option value="sms">SMS</option>
            <option value="portal">Portal</option>
          </select>
          <textarea value={draft.message} onChange={(event) => setDraft({ ...draft, message: event.target.value })} placeholder="Message" className="md:col-span-2 min-h-24 rounded-2xl border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
          <div className="md:col-span-2 flex items-center gap-3">
            <button type="submit" className="rounded-full bg-cyan-500 px-4 py-2 font-medium text-slate-950">Send outreach</button>
            <span className="text-sm text-slate-400">Simulated workflow for now — fast and lightweight.</span>
          </div>
        </form>
        <div className="mt-6 space-y-2">
          {sent.map((item) => (
            <div key={item.id} className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3 text-sm text-slate-400">
              <div className="font-medium text-white">{item.channel.toUpperCase()} → {item.recipient}</div>
              <p className="mt-1">{item.message}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-soft">
        <h2 className="text-xl font-semibold text-white">Alert queue</h2>
        <div className="mt-4 space-y-3">
          {(alerts || []).slice(0, 5).map((alert) => (
            <div key={alert.id} className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3 text-sm text-slate-400">
              <div className="font-medium text-white">{alert.title}</div>
              <p className="mt-1">{alert.message}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ParentDashboard({ students }) {
  const student = students[0];
  const [messages, setMessages] = useState([
    { id: 1, from: 'Mrs. Rivera', course: 'Algebra I', subject: 'Attendance check-in', content: 'We can review the missing assignment together this week.' },
  ]);
  const [draft, setDraft] = useState({ subject: '', message: '' });

  if (!student) return null;

  const testScores = [
    { name: 'Math Quiz', score: student.gpa >= 3.2 ? 86 : 78 },
    { name: 'Reading Check', score: student.attendance >= 90 ? 91 : 81 },
    { name: 'Project Milestone', score: student.risk === 'high' ? 74 : 88 },
  ];

  const trendData = [
    { week: 'W1', attendance: Math.max(70, student.attendance - 8), completion: 78 },
    { week: 'W2', attendance: student.attendance, completion: 84 },
    { week: 'W3', attendance: Math.min(100, student.attendance + 4), completion: 91 },
  ];

  const recommendations = student.risk === 'high'
    ? [
        'Create a calm 20-minute homework routine after dinner to reduce stress.',
        'Give praise for small wins so confidence grows during busy weeks.',
        'Keep a simple daily check-in about attendance and mood.',
      ]
    : student.attendance < 85
      ? [
          'Set a morning reminder for school readiness and transportation.',
          'Review the week’s deadlines together before the weekend begins.',
          'Ask about one class challenge each evening to keep support consistent.',
        ]
      : [
          'Keep encouraging independence with a short weekly goal review.',
          'Celebrate steady progress and maintain a positive study rhythm.',
          'Stay connected with the teacher for early support if stress appears.',
        ];

  const handleSendMessage = (event) => {
    event.preventDefault();
    if (!draft.subject.trim() || !draft.message.trim()) return;
    setMessages((prev) => [
      ...prev,
      { id: Date.now(), from: 'You', course: 'Algebra I', subject: draft.subject, content: draft.message },
    ]);
    setDraft({ subject: '', message: '' });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Parent Module"
        title="Child progression dashboard and family support tools"
        description="Parents can review attendance, recent scores, assignment completion, and receive simple guidance for supporting their child at home."
      />
      <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-soft">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-white">{student.name}</h2>
              <p className="mt-1 text-sm text-slate-400">Real-time view of academic progress and participation</p>
            </div>
            <div className="rounded-full border border-cyan-500/20 bg-cyan-500/10 px-3 py-1 text-sm text-cyan-300">Read only</div>
          </div>
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
              <p className="text-sm text-slate-400">Attendance</p>
              <p className="mt-2 text-2xl font-semibold text-white">{student.attendance}%</p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
              <p className="text-sm text-slate-400">Current GPA</p>
              <p className="mt-2 text-2xl font-semibold text-white">{student.gpa}</p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
              <p className="text-sm text-slate-400">Assignment completion</p>
              <p className="mt-2 text-2xl font-semibold text-white">92%</p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
              <p className="text-sm text-slate-400">Risk status</p>
              <p className="mt-2 text-2xl font-semibold text-white capitalize">{student.risk}</p>
            </div>
          </div>
          <div className="mt-6 grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
              <p className="text-sm text-slate-400">Recent test scores</p>
              <div className="mt-3 space-y-2">
                {testScores.map((item) => (
                  <div key={item.name} className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-900/70 px-3 py-2 text-sm text-slate-300">
                    <span>{item.name}</span>
                    <span className="font-semibold text-white">{item.score}%</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
              <p className="text-sm text-slate-400">Historical progress</p>
              <div className="mt-3 h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={trendData}>
                    <CartesianGrid stroke="#1f2937" strokeDasharray="3 3" />
                    <XAxis dataKey="week" stroke="#64748b" />
                    <YAxis stroke="#64748b" />
                    <Tooltip />
                    <Bar dataKey="attendance" fill="#22d3ee" />
                    <Bar dataKey="completion" fill="#34d399" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
        <div className="space-y-6">
          <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-soft">
            <div className="flex items-center gap-2 text-cyan-300">
              <Sparkles size={16} />
              <span className="text-sm font-medium">AI parent recommendations</span>
            </div>
            <div className="mt-4 space-y-3">
              {recommendations.map((item) => (
                <div key={item} className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3 text-sm text-slate-400">{item}</div>
              ))}
            </div>
          </div>
          <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-soft">
            <div className="flex items-center gap-2 text-cyan-300">
              <MessageCircle size={16} />
              <span className="text-sm font-medium">Direct teacher communication</span>
            </div>
            <p className="mt-3 text-sm text-slate-400">Secure, structured contact with {student.cohort || 'the relevant instructor'}.</p>
            <form onSubmit={handleSendMessage} className="mt-4 space-y-3">
              <input value={draft.subject} onChange={(event) => setDraft({ ...draft, subject: event.target.value })} placeholder="Subject" className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
              <textarea value={draft.message} onChange={(event) => setDraft({ ...draft, message: event.target.value })} placeholder="Share a question or update" className="min-h-24 w-full rounded-2xl border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
              <button type="submit" className="rounded-full bg-cyan-500 px-4 py-2 font-medium text-slate-950">Send to teacher</button>
            </form>
            <div className="mt-4 space-y-2">
              {messages.map((message) => (
                <div key={message.id} className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3 text-sm text-slate-400">
                  <div className="font-medium text-white">{message.from} • {message.subject}</div>
                  <p className="mt-1">{message.content}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function AIChatPanel({ students }) {
  const [message, setMessage] = useState('');
  const [history, setHistory] = useState([]);
  const student = students[0];

  const handleSubmit = (event) => {
    event.preventDefault();
    const prompt = message.trim();
    if (!prompt) return;
    const suggestion = student
      ? `Recommendation: follow up with ${student.name} on attendance and offer tutoring support. Suggested contact: email + parent check-in.`
      : 'Recommendation: review the highest-risk students this week and prepare advisor outreach.';
    const nextEntry = {
      id: Date.now(),
      prompt,
      reply: suggestion,
      tone: prompt.toLowerCase().includes('parent') ? 'Parent-friendly' : 'Action-oriented',
    };
    setHistory((prev) => [nextEntry, ...prev].slice(0, 5));
    setMessage('');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="AI Assistant"
        title="Ask for next-best actions"
        description="Use a lightweight advisory layer for support recommendations and communication prompts."
      />
      <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-soft">
        <form onSubmit={handleSubmit} className="space-y-3">
          <textarea value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Ask for a recommendation..." className="min-h-24 w-full rounded-2xl border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
          <button type="submit" className="rounded-full bg-cyan-500 px-4 py-2 font-medium text-slate-950">Get recommendation</button>
        </form>
        <div className="mt-6 space-y-3">
          {history.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-700 p-4 text-sm text-slate-400">Ask about a student, a parent update, or an intervention plan to generate a recommended next step.</div>
          ) : history.map((item) => (
            <div key={item.id} className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4 text-sm text-slate-300">
              <div className="font-medium text-white">You: {item.prompt}</div>
              <div className="mt-2 text-cyan-300">{item.tone}</div>
              <div className="mt-2 text-slate-400">AI: {item.reply}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function LoginPage({ loginForm, setLoginForm, onLogin, error, loading }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 px-4 text-white">
      <GraduationCap size={48} className="text-cyan-400" />
      <h1 className="mt-4 text-4xl font-semibold text-cyan-400">Student Retention Intelligence</h1>
      <p className="mt-2 text-slate-400">AI-Powered Student Success Platform</p>
      <div className="mt-8 w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900/80 p-8 shadow-soft">
        <p className="text-sm uppercase tracking-[0.35em] text-cyan-400">Sign In</p>
        <form onSubmit={onLogin} className="mt-6 space-y-4">
          <input
            required
            type="email"
            value={loginForm.email}
            onChange={(event) => setLoginForm({ ...loginForm, email: event.target.value })}
            placeholder="Email address"
            className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none"
          />
          <select
            value={loginForm.role}
            onChange={(event) => setLoginForm({ ...loginForm, role: event.target.value })}
            className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none"
          >
            <option value="admin">Admin</option>
            <option value="teacher">Teacher</option>
            <option value="student">Student</option>
            <option value="parent">Parent</option>
          </select>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-cyan-500 px-4 py-3 font-semibold text-slate-950 disabled:opacity-60"
          >
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>
        {error ? <p className="mt-4 text-sm text-rose-400">{error}</p> : null}
      </div>
    </div>
  );
}

function AppShell({ auth, onLogout, navItems, children }) {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="flex min-h-screen">
        <aside className="hidden w-72 shrink-0 flex-col border-r border-slate-800 bg-slate-900/80 p-6 lg:flex">
          <div className="flex items-center gap-3">
            <GraduationCap className="text-cyan-400" size={28} />
            <div>
              <p className="font-semibold text-white">Retention AI</p>
              <p className="text-xs capitalize text-slate-400">{auth.role} portal</p>
            </div>
          </div>
          <nav className="mt-8 flex-1 space-y-1 overflow-y-auto">
            {navItems.map(({ label, to, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-2xl px-3 py-2 text-sm transition ${
                    isActive ? 'bg-cyan-500/10 text-cyan-300' : 'text-slate-400 hover:bg-slate-800/80 hover:text-white'
                  }`
                }
              >
                <Icon size={16} />
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-950/70 p-3 text-xs text-slate-400">
            <p className="text-white">{auth.email}</p>
            <button onClick={onLogout} className="mt-3 flex items-center gap-2 text-rose-300">
              <LogOut size={14} /> Sign out
            </button>
          </div>
        </aside>
        <main className="flex-1 overflow-y-auto p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}

function App() {
  const navigate = useNavigate();
  const [auth, setAuth] = useState(() => {
    const token = localStorage.getItem('retention-token');
    const role = localStorage.getItem('retention-role');
    const email = localStorage.getItem('retention-email');
    if (token) {
      axios.defaults.headers.common.Authorization = `Bearer ${token}`;
      return { token, role, email };
    }
    return null;
  });
  const [loginForm, setLoginForm] = useState({ email: 'admin@example.edu', role: 'admin' });
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [students, setStudents] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [summary, setSummary] = useState(null);

  const refreshStudents = async () => {
    const response = await axios.get('/api/students');
    setStudents(response.data);
  };

  const loadDashboardData = async () => {
    try {
      const [healthRes, studentsRes, analyticsRes, alertsRes] = await Promise.all([
        axios.get('/api/health'),
        axios.get('/api/students'),
        axios.get('/api/analytics'),
        axios.get('/api/alerts'),
      ]);
      setSummary(healthRes.data);
      setStudents(studentsRes.data);
      setAnalytics(analyticsRes.data);
      setAlerts(alertsRes.data);
    } catch (error) {
      console.error('Failed to load dashboard data', error);
    }
  };

  useEffect(() => {
    if (auth) {
      loadDashboardData();
    }
  }, [auth]);

  const handleLogin = async (event) => {
    event.preventDefault();
    setLoginError('');
    setLoginLoading(true);
    try {
      const response = await axios.post('/api/login', loginForm);
      localStorage.setItem('retention-token', response.data.token);
      localStorage.setItem('retention-role', response.data.role);
      localStorage.setItem('retention-email', response.data.email);
      if (response.data.id) localStorage.setItem('retention-user-id', String(response.data.id));
      if (response.data.childId) localStorage.setItem('retention-child-id', String(response.data.childId));
      axios.defaults.headers.common.Authorization = `Bearer ${response.data.token}`;
      setAuth({ token: response.data.token, role: response.data.role, email: response.data.email, id: response.data.id, childId: response.data.childId });
      navigate(`/${response.data.role}/dashboard`);
    } catch (error) {
      setLoginError('Unable to sign in. Make sure the backend is running on port 4000.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('retention-token');
    localStorage.removeItem('retention-role');
    localStorage.removeItem('retention-email');
    delete axios.defaults.headers.common.Authorization;
    setAuth(null);
    navigate('/');
  };

  const onSendOutreach = async (draft) => {
    const response = await axios.post('/api/outreach', draft);
    return response.data;
  };

  if (!auth) {
    return (
      <LoginPage
        loginForm={loginForm}
        setLoginForm={setLoginForm}
        onLogin={handleLogin}
        error={loginError}
        loading={loginLoading}
      />
    );
  }

  const role = auth.role;
  const navItems = getNavItems(role);
  const dashboardProps = { summary, students, analytics, alerts, role };

  return (
    <AppShell auth={auth} onLogout={handleLogout} navItems={navItems}>
      <Routes>
        <Route path="/" element={<Navigate to={`/${role}/dashboard`} replace />} />

        {role === 'admin' && (
          <>
            <Route path="/admin/dashboard" element={<DashboardHome {...dashboardProps} role="admin" />} />
            <Route path="/admin/users" element={<AdminUsersPage />} />
            <Route path="/admin/departments" element={<AdminDepartmentsPage />} />
            <Route path="/admin/courses" element={<AdminCoursesPage />} />
            <Route path="/admin/ai-monitoring" element={<AdminAIMonitoringPage />} />
            <Route path="/admin/audit-logs" element={<AdminAuditLogsPage />} />
            <Route path="/admin/settings" element={<AdminSettingsPage />} />
            <Route path="/admin/security" element={<AdminSecurityPage />} />
            <Route path="/admin/reports" element={<AdminReportsPage />} />
            <Route path="/admin/notifications" element={<AdminNotificationsPage />} />
            <Route path="/admin/bulk" element={<AdminBulkPage />} />
            <Route path="/admin/students" element={<StudentsPage students={students} refreshStudents={refreshStudents} />} />
            <Route path="/admin/risk" element={<RiskPage analytics={analytics} />} />
            <Route path="/admin/analytics" element={<AnalyticsPage analytics={analytics} />} />
            <Route path="/admin/ai-prediction" element={<AIPredictionPage />} />
            <Route path="/admin/communications" element={<CommunicationsPage alerts={alerts} onSendOutreach={onSendOutreach} />} />
            <Route path="/admin/ai-chat" element={<AIChatPanel students={students} />} />
          </>
        )}

        {role === 'teacher' && (
          <>
            <Route path="/teacher/dashboard" element={<DashboardHome {...dashboardProps} role="teacher" />} />
            <Route path="/teacher/classes" element={<TeacherClassesPage />} />
            <Route path="/teacher/attendance" element={<TeacherAttendancePage students={students} />} />
            <Route path="/teacher/assignments" element={<TeacherAssignmentsPage />} />
            <Route path="/teacher/grading" element={<TeacherGradingPage students={students} />} />
            <Route path="/teacher/performance" element={<TeacherPerformancePage />} />
            <Route path="/teacher/ai-risk" element={<RiskPage analytics={analytics} />} />
            <Route path="/teacher/interventions" element={<TeacherInterventionsPage students={students} />} />
            <Route path="/teacher/communication" element={<TeacherCommunicationPage students={students} />} />
            <Route path="/teacher/resources" element={<TeacherResourcesPage />} />
            <Route path="/teacher/calendar" element={<TeacherCalendarPage />} />
            <Route path="/teacher/students" element={<StudentsPage students={students} refreshStudents={refreshStudents} />} />
            <Route path="/teacher/ai-prediction" element={<AIPredictionPage />} />
          </>
        )}

        {role === 'student' && (
          <>
            <Route path="/student/dashboard" element={<StudentDashboardPage />} />
            <Route path="/student/attendance" element={<StudentAttendancePage />} />
            <Route path="/student/assignments" element={<StudentAssignmentsPage />} />
            <Route path="/student/grades" element={<StudentGradesPage />} />
            <Route path="/student/recommendations" element={<StudentRecommendationsPage />} />
            <Route path="/student/study-plan" element={<StudentStudyPlanPage />} />
            <Route path="/student/goals" element={<StudentGoalsPage />} />
            <Route path="/student/progress" element={<StudentProgressPage />} />
            <Route path="/student/forum" element={<StudentForumPage />} />
            <Route path="/student/achievements" element={<StudentAchievementsPage />} />
            <Route path="/student/settings" element={<SettingsPanel role="student" />} />
            <Route path="/student/ai-chat" element={<AIChatPanel students={students} />} />
          </>
        )}

        {role === 'parent' && (
          <>
            <Route path="/parent/dashboard" element={<DashboardHome {...dashboardProps} role="parent" />} />
            <Route path="/parent/overview" element={<ParentDashboard students={students} />} />
            <Route path="/parent/attendance" element={<ParentAttendancePage students={students} />} />
            <Route path="/parent/grades" element={<ParentGradesPage students={students} />} />
            <Route path="/parent/recommendations" element={<ParentRecommendationsPage students={students} />} />
            <Route path="/parent/messages" element={<ParentMessagesPage students={students} />} />
            <Route path="/parent/meetings" element={<ParentMeetingsPage students={students} />} />
            <Route path="/parent/payments" element={<ParentPaymentsPage students={students} />} />
            <Route path="/parent/notifications" element={<ParentNotificationsPage />} />
            <Route path="/parent/progress" element={<ParentProgressPage students={students} />} />
          </>
        )}

        <Route path="*" element={<Navigate to={`/${role}/dashboard`} replace />} />
      </Routes>
    </AppShell>
  );
}

export default App;
