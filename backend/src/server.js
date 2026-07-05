import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import axios from 'axios';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { signToken, verifyToken } from './auth.js';
import { createStudentStore, deleteStudentStore, getStudentByIdStore, getStudentsStore, updateStudentStore } from './simpleStore.js';
import { appendNotificationStore, getNotificationsStore } from './notificationsStore.js';
import adminRoutes from './routes/admin.js';
import teacherRoutes from './routes/teacher.js';
import studentRoutes from './routes/student.js';
import parentRoutes from './routes/parent.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataFile = path.join(__dirname, 'data.json');

const app = express();
const PORT = process.env.PORT || 4000;

function readData() {
  const raw = fs.readFileSync(dataFile, 'utf8');
  return JSON.parse(raw);
}

function writeData(data) {
  fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
}

function getStudents() {
  return getStudentsStore();
}

function getStudentById(studentId) {
  return getStudentByIdStore(studentId);
}

function getAnalytics() {
  return readData().analytics;
}

function getAlerts() {
  return getStudents()
    .filter((student) => student.risk === 'high' || student.attendance < 80)
    .slice(0, 6)
    .map((student, index) => ({
      id: `${student.id}-${index}`,
      title: student.risk === 'high' ? 'High-risk student flagged' : 'Attendance dip detected',
      message: `${student.name} is trending toward intervention with ${student.attendance}% attendance and ${student.risk} risk.`,
      severity: student.risk === 'high' ? 'high' : 'medium',
      studentName: student.name,
    }));
}

app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

// Serve static files from frontend in production
app.use(express.static(path.join(__dirname, '../../frontend/dist')));

function authMiddleware(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
  try {
    req.user = verifyToken(token);
    next();
  } catch (error) {
    res.status(401).json({ message: 'Invalid token' });
  }
}

app.post('/api/login', (req, res) => {
  const { email, role } = req.body;
  if (!email) {
    return res.status(400).json({ message: 'Email is required' });
  }
  const selectedRole = role || 'admin';
  const data = readData();
  let user = data.users?.find((entry) => entry.email === email && entry.role === selectedRole);

  if (!user && selectedRole === 'student') {
    const student = data.students?.find((entry) => entry.email === email) || data.students?.[0];
    if (student) {
      user = { id: student.id, name: student.name, email: student.email, role: 'student' };
    }
  }

  if (!user && selectedRole === 'parent') {
    const child = data.students?.find((entry) => entry.email === email.replace('parent', 'ava')) || data.students?.[0];
    user = { id: 100, name: 'Parent User', email, role: 'parent', childId: child?.id || 1 };
  }

  if (!user && selectedRole === 'teacher') {
    user = { id: 50, name: 'Teacher Jane', email, role: 'teacher' };
  }

  if (!user && selectedRole === 'admin') {
    user = { id: 1, name: 'Admin User', email, role: 'admin' };
  }

  if (!user) {
    user = { id: Date.now(), name: email.split('@')[0], email, role: selectedRole };
  }

  const token = signToken({
    id: user.id,
    email: user.email,
    role: user.role,
    name: user.name,
    childId: user.childId,
  });
  res.json({ token, role: user.role, email: user.email, id: user.id, name: user.name, childId: user.childId });
});

app.post('/api/outreach', authMiddleware, (req, res) => {
  const { recipient, message, channel = 'email' } = req.body;
  const item = {
    id: Date.now(),
    recipient: recipient || 'family@example.edu',
    channel,
    message: message || 'Academic support note prepared for the student.',
    status: 'queued',
    createdAt: new Date().toISOString(),
    delivery: channel === 'email' ? 'simulated delivery queued' : 'simulated delivery queued',
  };
  const stored = appendNotificationStore(item);
  res.json(stored);
});

app.get('/api/notifications', (_req, res) => {
  res.json(getNotificationsStore().slice(0, 8));
});

app.get('/api/health', async (_req, res) => {
  try {
    const aiHealth = await axios.get('http://127.0.0.1:8001/health');
    res.json({ status: 'healthy', aiService: aiHealth.data });
  } catch (error) {
    res.json({ status: 'degraded', aiService: 'unreachable' });
  }
});

app.post('/api/predict-risk', async (req, res) => {
  try {
    const aiResponse = await axios.post('http://127.0.0.1:8001/predict', req.body);
    res.json(aiResponse.data);
  } catch (error) {
    res.status(502).json({ message: 'AI prediction service unavailable', error: error.message });
  }
});

app.get('/api/students', (_req, res) => {
  res.json(getStudents());
});

app.get('/api/students/:id', (req, res) => {
  const student = getStudentById(req.params.id);
  if (!student) {
    return res.status(404).json({ message: 'Student not found' });
  }
  res.json(student);
});

app.post('/api/students', authMiddleware, (req, res) => {
  const newStudent = createStudentStore(req.body);
  res.status(201).json(newStudent);
});

app.put('/api/students/:id', authMiddleware, (req, res) => {
  const studentId = Number(req.params.id);
  const updated = updateStudentStore(studentId, req.body);
  res.json(updated);
});

app.delete('/api/students/:id', authMiddleware, (req, res) => {
  const studentId = Number(req.params.id);
  const deleted = deleteStudentStore(studentId);
  res.json({ success: deleted });
});

app.get('/api/analytics', (_req, res) => {
  const analytics = getAnalytics();
  res.json({
    ...analytics,
    summary: {
      totalStudents: getStudents().length,
      highRiskStudents: getStudents().filter((student) => student.risk === 'high').length,
      averageAttendance: Math.round(getStudents().reduce((sum, student) => sum + student.attendance, 0) / getStudents().length),
    },
  });
});

app.post('/api/import-students', authMiddleware, (req, res) => {
  const rows = req.body.rows || [];
  const imported = rows.map((row) => createStudentStore({
    name: row.name,
    risk: row.risk || 'medium',
    gpa: Number(row.gpa || 0),
    attendance: Number(row.attendance || 0),
    cohort: row.cohort || '',
    email: row.email || '',
  }));
  res.json({ imported: imported.length });
});

app.get('/api/export-students', authMiddleware, (_req, res) => {
  const csv = ['name,risk,gpa,attendance,cohort,email', ...getStudents().map((student) => `${student.name},${student.risk},${student.gpa},${student.attendance},${student.cohort || ''},${student.email || ''}`)].join('\n');
  res.type('text/csv').send(csv);
});

app.get('/api/alerts', (_req, res) => {
  res.json(getAlerts());
});

// Mount role-based routes
app.use('/api/admin', adminRoutes);
app.use('/api/teacher', teacherRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/parent', parentRoutes);

// AI Chatbot endpoint
app.post('/api/chatbot', async (req, res) => {
  const { message, context } = req.body;
  try {
    const aiResponse = await axios.post('http://127.0.0.1:8001/chatbot', { message, context });
    res.json(aiResponse.data);
  } catch (error) {
    res.status(502).json({ message: 'AI chatbot service unavailable', error: error.message });
  }
});

// File upload endpoint (simplified - in production use multer)
app.post('/api/upload', authMiddleware, (req, res) => {
  const { fileName, fileType, fileData } = req.body;
  const data = readData();
  if (!data.uploads) data.uploads = [];
  
  const upload = {
    id: Date.now(),
    fileName,
    fileType,
    fileData,
    uploadedBy: req.user?.email,
    uploadedAt: new Date().toISOString()
  };
  data.uploads.push(upload);
  writeData(data);
  
  res.status(201).json({ message: 'File uploaded successfully', upload });
});

// PDF Report generation endpoint
app.post('/api/generate-report', authMiddleware, (req, res) => {
  const { reportType, data, format } = req.body;
  const reportId = Date.now();
  
  // In production, use a PDF library like pdfkit or puppeteer
  res.json({
    message: 'Report generation initiated',
    reportId,
    status: 'processing',
    downloadUrl: `/api/reports/${reportId}.${format || 'pdf'}`
  });
});

// Role-scoped notifications endpoint
app.get('/api/my-notifications', authMiddleware, (req, res) => {
  const userId = req.user?.id;
  const data = readData();
  const notifications = data.notifications?.filter((n) => n.userId === userId) || [];
  res.json({ notifications });
});

app.post('/api/notifications/mark-read', authMiddleware, (req, res) => {
  const { notificationIds } = req.body;
  const data = readData();
  
  data.notifications?.forEach(n => {
    if (notificationIds.includes(n.id)) {
      n.read = true;
      n.readAt = new Date().toISOString();
    }
  });
  
  writeData(data);
  res.json({ message: 'Notifications marked as read' });
});

// Search endpoint
app.get('/api/search', authMiddleware, (req, res) => {
  const { query, type } = req.query;
  const data = readData();
  
  const results = [];
  
  if (!type || type === 'students') {
    const studentResults = data.students?.filter(s => 
      s.name?.toLowerCase().includes(query.toLowerCase()) ||
      s.email?.toLowerCase().includes(query.toLowerCase())
    ) || [];
    results.push({ type: 'students', data: studentResults });
  }
  
  if (!type || type === 'courses') {
    const courseResults = data.courses?.filter(c => 
      c.name?.toLowerCase().includes(query.toLowerCase())
    ) || [];
    results.push({ type: 'courses', data: courseResults });
  }
  
  if (!type || type === 'users') {
    const userResults = data.users?.filter(u => 
      u.name?.toLowerCase().includes(query.toLowerCase()) ||
      u.email?.toLowerCase().includes(query.toLowerCase())
    ) || [];
    results.push({ type: 'users', data: userResults });
  }
  
  res.json({ results });
});

// Activity logs endpoint
app.get('/api/activity-logs', authMiddleware, (req, res) => {
  const { limit = 20, offset = 0 } = req.query;
  const data = readData();
  
  const logs = data.auditLogs?.reverse().slice(parseInt(offset), parseInt(offset) + parseInt(limit)) || [];
  res.json({ logs, total: data.auditLogs?.length || 0 });
});

app.listen(PORT, () => {
  console.log(`Backend API listening on port ${PORT}`);
});
