import express from 'express';
import { authMiddleware, authorizeRole } from '../auth.js';
import { getStudentsStore } from '../simpleStore.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataFile = path.join(__dirname, '../data.json');

function readData() {
  try {
    const raw = fs.readFileSync(dataFile, 'utf8');
    return JSON.parse(raw);
  } catch (error) {
    return { students: [], analytics: {}, departments: [], courses: [], users: [], auditLogs: [] };
  }
}

function writeData(data) {
  fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
}

// Admin Dashboard - Global analytics
router.get('/dashboard', authMiddleware, authorizeRole(['admin']), (req, res) => {
    const data = readData();
    const students = data.students || [];
    const atRiskCount = students.filter(s => s.risk === 'high').length;
    const avgAttendance = students.length > 0 
      ? Math.round(students.reduce((sum, s) => sum + (s.attendance || 0), 0) / students.length) 
      : 0;

    res.status(200).json({
        message: 'Admin Global Analytics Dashboard',
        kpis: {
            totalStudents: students.length,
            activeTeachers: data.users?.filter(u => u.role === 'teacher').length || 75,
            coursesOffered: data.courses?.length || 120,
            retentionRate: '85%',
            atRiskStudents: atRiskCount,
            averageAttendance: `${avgAttendance}%`
        },
        recentActivities: data.auditLogs?.slice(-5) || [
            { id: 1, type: 'User Added', description: 'New student John Doe enrolled', timestamp: '2023-10-26T10:00:00Z' },
            { id: 2, type: 'Course Updated', description: 'Mathematics curriculum revised', timestamp: '2023-10-26T09:30:00Z' }
        ]
    });
});

// User & Role Management
router.get('/users', authMiddleware, authorizeRole(['admin']), (req, res) => {
    const data = readData();
    res.status(200).json({
        message: 'User and Role Management',
        users: data.users || [
            { id: 1, name: 'Admin User', email: 'admin@example.com', role: 'admin' },
            { id: 2, name: 'Teacher Jane', email: 'jane@example.com', role: 'teacher' },
            { id: 3, name: 'Student John', email: 'john@example.com', role: 'student' }
        ]
    });
});

router.post('/user', authMiddleware, authorizeRole(['admin']), (req, res) => {
    const { name, email, role } = req.body;
    const data = readData();
    if (!data.users) data.users = [];
    const newUser = { id: Date.now(), name, email, role, createdAt: new Date().toISOString() };
    data.users.push(newUser);
    
    // Add to audit logs
    if (!data.auditLogs) data.auditLogs = [];
    data.auditLogs.push({
        id: Date.now(),
        action: 'User Created',
        user: req.user?.email || 'admin',
        details: `Created user ${name} with role ${role}`,
        timestamp: new Date().toISOString()
    });
    
    writeData(data);
    res.status(201).json({ message: `User ${name} created with role ${role}`, user: newUser });
});

router.put('/user/:id', authMiddleware, authorizeRole(['admin']), (req, res) => {
    const { id } = req.params;
    const { name, email, role } = req.body;
    const data = readData();
    const userIndex = data.users?.findIndex(u => u.id === parseInt(id));
    
    if (userIndex === -1 || userIndex === undefined) {
        return res.status(404).json({ message: 'User not found' });
    }
    
    data.users[userIndex] = { ...data.users[userIndex], name, email, role, updatedAt: new Date().toISOString() };
    
    // Add to audit logs
    data.auditLogs.push({
        id: Date.now(),
        action: 'User Updated',
        user: req.user?.email || 'admin',
        details: `Updated user ${name}`,
        timestamp: new Date().toISOString()
    });
    
    writeData(data);
    res.status(200).json({ message: 'User updated successfully', user: data.users[userIndex] });
});

router.delete('/user/:id', authMiddleware, authorizeRole(['admin']), (req, res) => {
    const { id } = req.params;
    const data = readData();
    const userIndex = data.users?.findIndex(u => u.id === parseInt(id));
    
    if (userIndex === -1 || userIndex === undefined) {
        return res.status(404).json({ message: 'User not found' });
    }
    
    const deletedUser = data.users.splice(userIndex, 1)[0];
    
    // Add to audit logs
    data.auditLogs.push({
        id: Date.now(),
        action: 'User Deleted',
        user: req.user?.email || 'admin',
        details: `Deleted user ${deletedUser.name}`,
        timestamp: new Date().toISOString()
    });
    
    writeData(data);
    res.status(200).json({ message: 'User deleted successfully' });
});

// Department and Course Management
router.get('/departments', authMiddleware, authorizeRole(['admin']), (req, res) => {
    const data = readData();
    res.status(200).json({
        message: 'Department Management',
        departments: data.departments || ['Science', 'Arts', 'Commerce']
    });
});

router.post('/department', authMiddleware, authorizeRole(['admin']), (req, res) => {
    const { name, head } = req.body;
    const data = readData();
    if (!data.departments) data.departments = [];
    const newDept = { id: Date.now(), name, head, createdAt: new Date().toISOString() };
    data.departments.push(newDept);
    
    data.auditLogs.push({
        id: Date.now(),
        action: 'Department Created',
        user: req.user?.email || 'admin',
        details: `Created department ${name}`,
        timestamp: new Date().toISOString()
    });
    
    writeData(data);
    res.status(201).json({ message: 'Department created successfully', department: newDept });
});

router.get('/courses', authMiddleware, authorizeRole(['admin']), (req, res) => {
    const data = readData();
    res.status(200).json({
        message: 'Department and Course Management',
        departments: data.departments || ['Science', 'Arts', 'Commerce'],
        courses: data.courses || [
            { id: 101, name: 'Physics I', department: 'Science' },
            { id: 102, name: 'History of Art', department: 'Arts' }
        ]
    });
});

router.post('/course', authMiddleware, authorizeRole(['admin']), (req, res) => {
    const { name, department, credits, teacherId } = req.body;
    const data = readData();
    if (!data.courses) data.courses = [];
    const newCourse = { id: Date.now(), name, department, credits, teacherId, createdAt: new Date().toISOString() };
    data.courses.push(newCourse);
    
    data.auditLogs.push({
        id: Date.now(),
        action: 'Course Created',
        user: req.user?.email || 'admin',
        details: `Created course ${name} in ${department}`,
        timestamp: new Date().toISOString()
    });
    
    writeData(data);
    res.status(201).json({ message: 'Course created successfully', course: newCourse });
});

router.put('/course/:id', authMiddleware, authorizeRole(['admin']), (req, res) => {
    const { id } = req.params;
    const { name, department, credits, teacherId } = req.body;
    const data = readData();
    const courseIndex = data.courses?.findIndex(c => c.id === parseInt(id));
    
    if (courseIndex === -1 || courseIndex === undefined) {
        return res.status(404).json({ message: 'Course not found' });
    }
    
    data.courses[courseIndex] = { ...data.courses[courseIndex], name, department, credits, teacherId, updatedAt: new Date().toISOString() };
    
    data.auditLogs.push({
        id: Date.now(),
        action: 'Course Updated',
        user: req.user?.email || 'admin',
        details: `Updated course ${name}`,
        timestamp: new Date().toISOString()
    });
    
    writeData(data);
    res.status(200).json({ message: 'Course updated successfully', course: data.courses[courseIndex] });
});

router.delete('/course/:id', authMiddleware, authorizeRole(['admin']), (req, res) => {
    const { id } = req.params;
    const data = readData();
    const courseIndex = data.courses?.findIndex(c => c.id === parseInt(id));
    
    if (courseIndex === -1 || courseIndex === undefined) {
        return res.status(404).json({ message: 'Course not found' });
    }
    
    const deletedCourse = data.courses.splice(courseIndex, 1)[0];
    
    data.auditLogs.push({
        id: Date.now(),
        action: 'Course Deleted',
        user: req.user?.email || 'admin',
        details: `Deleted course ${deletedCourse.name}`,
        timestamp: new Date().toISOString()
    });
    
    writeData(data);
    res.status(200).json({ message: 'Course deleted successfully' });
});

// AI Model Monitoring
router.get('/ai-monitoring', authMiddleware, authorizeRole(['admin']), (req, res) => {
    const data = readData();
    res.status(200).json({
        message: 'AI Model Monitoring Dashboard',
        modelStatus: data.aiMonitoring?.status || 'Operational',
        metrics: data.aiMonitoring?.metrics || {
            accuracy: '92%',
            precision: '89%',
            recall: '87%',
            f1Score: '88%',
            drift: 'Low',
            lastUpdated: new Date().toISOString(),
            lastRetrained: new Date().toISOString()
        },
        recentAlerts: data.aiMonitoring?.alerts || [],
        modelVersion: data.aiMonitoring?.version || '1.0.0',
        trainingDataSize: data.aiMonitoring?.trainingDataSize || 10000
    });
});

router.post('/ai-monitoring/retrain', authMiddleware, authorizeRole(['admin']), (req, res) => {
    const data = readData();
    if (!data.aiMonitoring) data.aiMonitoring = {};
    
    data.aiMonitoring.lastRetrained = new Date().toISOString();
    data.aiMonitoring.version = `${parseFloat(data.aiMonitoring.version || '1.0.0') + 0.1}.0`;
    
    data.auditLogs.push({
        id: Date.now(),
        action: 'AI Model Retrained',
        user: req.user?.email || 'admin',
        details: `Model retrained to version ${data.aiMonitoring.version}`,
        timestamp: new Date().toISOString()
    });
    
    writeData(data);
    res.status(200).json({ message: 'AI model retraining initiated', version: data.aiMonitoring.version });
});

// Audit Logs
router.get('/audit-logs', authMiddleware, authorizeRole(['admin']), (req, res) => {
    const data = readData();
    const { limit = 50, offset = 0, action, user } = req.query;
    
    let logs = data.auditLogs || [];
    
    if (action) logs = logs.filter(log => log.action.toLowerCase().includes(action.toLowerCase()));
    if (user) logs = logs.filter(log => log.user?.toLowerCase().includes(user.toLowerCase()));
    
    logs = logs.reverse().slice(parseInt(offset), parseInt(offset) + parseInt(limit));
    
    res.status(200).json({
        message: 'System Audit Logs',
        logs,
        total: data.auditLogs?.length || 0,
        pagination: { limit: parseInt(limit), offset: parseInt(offset) }
    });
});

// System Settings
router.get('/settings', authMiddleware, authorizeRole(['admin']), (req, res) => {
    const data = readData();
    res.status(200).json({
        message: 'System Settings',
        settings: data.systemSettings || {
            enableNotifications: true,
            dataRetentionDays: 365,
            securityLevel: 'High',
            mfaRequired: true,
            sessionTimeout: 30,
            passwordMinLength: 8,
            allowedFileTypes: ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'csv'],
            maxFileSize: 10
        }
    });
});

router.put('/settings', authMiddleware, authorizeRole(['admin']), (req, res) => {
    const data = readData();
    data.systemSettings = { ...data.systemSettings, ...req.body };
    
    data.auditLogs.push({
        id: Date.now(),
        action: 'Settings Updated',
        user: req.user?.email || 'admin',
        details: 'System settings updated',
        timestamp: new Date().toISOString()
    });
    
    writeData(data);
    res.status(200).json({ message: 'Settings updated successfully', settings: data.systemSettings });
});

// Bulk Import/Export
router.post('/bulk-import', authMiddleware, authorizeRole(['admin']), (req, res) => {
    const { type, data } = req.body;
    const fileData = readData();
    
    let imported = 0;
    if (type === 'students' && Array.isArray(data)) {
        if (!fileData.students) fileData.students = [];
        const newStudents = data.map(item => ({
            id: Date.now() + Math.random(),
            ...item,
            createdAt: new Date().toISOString()
        }));
        fileData.students.push(...newStudents);
        imported = newStudents.length;
    } else if (type === 'users' && Array.isArray(data)) {
        if (!fileData.users) fileData.users = [];
        const newUsers = data.map(item => ({
            id: Date.now() + Math.random(),
            ...item,
            createdAt: new Date().toISOString()
        }));
        fileData.users.push(...newUsers);
        imported = newUsers.length;
    }
    
    fileData.auditLogs.push({
        id: Date.now(),
        action: 'Bulk Import',
        user: req.user?.email || 'admin',
        details: `Imported ${imported} ${type} records`,
        timestamp: new Date().toISOString()
    });
    
    writeData(fileData);
    res.status(200).json({ message: 'Bulk import completed', imported });
});

router.get('/bulk-export', authMiddleware, authorizeRole(['admin']), (req, res) => {
    const { type } = req.query;
    const data = readData();
    
    let exportData = [];
    let filename = 'export.csv';
    
    if (type === 'students') {
        exportData = data.students || [];
        filename = 'students_export.csv';
    } else if (type === 'users') {
        exportData = data.users || [];
        filename = 'users_export.csv';
    } else if (type === 'courses') {
        exportData = data.courses || [];
        filename = 'courses_export.csv';
    }
    
    const csv = [Object.keys(exportData[0] || {}).join(','), ...exportData.map(row => Object.values(row).join(','))].join('\n');
    
    data.auditLogs.push({
        id: Date.now(),
        action: 'Bulk Export',
        user: req.user?.email || 'admin',
        details: `Exported ${exportData.length} ${type} records`,
        timestamp: new Date().toISOString()
    });
    
    writeData(data);
    res.type('text/csv').header('Content-Disposition', `attachment; filename=${filename}`).send(csv);
});

// Notification Management
router.get('/notification-settings', authMiddleware, authorizeRole(['admin']), (req, res) => {
    const data = readData();
    res.status(200).json({
        message: 'Notification Management',
        templates: data.notificationTemplates || [
            { id: 1, name: 'Welcome Email', subject: 'Welcome to Our Institution', type: 'email' },
            { id: 2, name: 'Assignment Due Reminder', subject: 'Assignment Due Soon', type: 'email' },
            { id: 3, name: 'Risk Alert', subject: 'Student Risk Alert', type: 'email' }
        ],
        channels: data.notificationChannels || ['Email', 'SMS', 'In-App', 'Push']
    });
});

router.post('/notification-template', authMiddleware, authorizeRole(['admin']), (req, res) => {
    const { name, subject, type, content } = req.body;
    const data = readData();
    if (!data.notificationTemplates) data.notificationTemplates = [];
    
    const newTemplate = { id: Date.now(), name, subject, type, content, createdAt: new Date().toISOString() };
    data.notificationTemplates.push(newTemplate);
    
    data.auditLogs.push({
        id: Date.now(),
        action: 'Notification Template Created',
        user: req.user?.email || 'admin',
        details: `Created template ${name}`,
        timestamp: new Date().toISOString()
    });
    
    writeData(data);
    res.status(201).json({ message: 'Template created successfully', template: newTemplate });
});

// Reports & Analytics
router.get('/reports', authMiddleware, authorizeRole(['admin']), (req, res) => {
    const data = readData();
    res.status(200).json({
        message: 'Reports and Analytics',
        availableReports: [
            'Student Enrollment Report',
            'Teacher Activity Report',
            'Retention Analysis',
            'Course Performance',
            'Risk Distribution',
            'Attendance Summary'
        ],
        generatedReports: data.generatedReports || [
            { id: 1, name: 'Monthly Enrollment', date: '2023-10-01', format: 'PDF', status: 'completed' }
        ]
    });
});

router.post('/reports/generate', authMiddleware, authorizeRole(['admin']), (req, res) => {
    const { reportType, format, dateRange } = req.body;
    const data = readData();
    if (!data.generatedReports) data.generatedReports = [];
    
    const newReport = {
        id: Date.now(),
        name: `${reportType} Report`,
        type: reportType,
        format: format || 'PDF',
        dateRange,
        status: 'generating',
        createdAt: new Date().toISOString()
    };
    data.generatedReports.push(newReport);
    
    data.auditLogs.push({
        id: Date.now(),
        action: 'Report Generated',
        user: req.user?.email || 'admin',
        details: `Generated ${reportType} report`,
        timestamp: new Date().toISOString()
    });
    
    writeData(data);
    res.status(201).json({ message: 'Report generation initiated', report: newReport });
});

// Security Center
router.get('/security-center', authMiddleware, authorizeRole(['admin']), (req, res) => {
    const data = readData();
    res.status(200).json({
        message: 'Security Center',
        securityAlerts: data.securityAlerts || [],
        securitySettings: data.securitySettings || {
            mfaEnabled: true,
            passwordPolicy: 'Strong',
            loginAttempts: 5,
            sessionTimeout: 30,
            ipWhitelist: [],
            twoFactorMethods: ['SMS', 'Email', 'Authenticator App']
        },
        recentLogins: data.recentLogins || []
    });
});

router.put('/security-settings', authMiddleware, authorizeRole(['admin']), (req, res) => {
    const data = readData();
    data.securitySettings = { ...data.securitySettings, ...req.body };
    
    data.auditLogs.push({
        id: Date.now(),
        action: 'Security Settings Updated',
        user: req.user?.email || 'admin',
        details: 'Security settings updated',
        timestamp: new Date().toISOString()
    });
    
    writeData(data);
    res.status(200).json({ message: 'Security settings updated', settings: data.securitySettings });
});

export default router;
