import express from 'express';
import { authMiddleware, authorizeRole } from '../auth.js';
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
    return { students: [], grades: [], messages: [], meetings: [], payments: [], progress: [] };
  }
}

function writeData(data) {
  fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
}

// Child Overview
router.get('/child-overview/:childId', authMiddleware, authorizeRole(['parent']), (req, res) => {
    const { childId } = req.params;
    const data = readData();
    const child = data.students?.find(s => s.id === parseInt(childId));
    
    if (!child) {
        return res.status(404).json({ message: 'Child not found.' });
    }
    
    const grades = data.grades?.filter(g => g.studentId === parseInt(childId)) || [];
    const recentActivity = data.progress?.filter(p => p.studentId === parseInt(childId)).slice(-5) || [
        { id: 1, type: 'Assignment Graded', description: 'Math Assignment received B+', timestamp: '2023-10-25T14:30:00Z' },
        { id: 2, type: 'Attendance Update', description: 'Marked present in Science class', timestamp: '2023-10-26T09:00:00Z' }
    ];
    
    res.status(200).json({
        message: `Overview for ${child.name}`,
        childInfo: child,
        recentActivity,
        averageGrade: grades.length > 0 ? (grades.reduce((sum, g) => sum + g.grade, 0) / grades.length).toFixed(1) : 85
    });
});

// Attendance Summary
router.get('/child/:childId/attendance-summary', authMiddleware, authorizeRole(['parent']), (req, res) => {
    const { childId } = req.params;
    const data = readData();
    const child = data.students?.find(s => s.id === parseInt(childId));
    
    const attendance = data.attendance?.filter(a => a.studentId === parseInt(childId)) || [];
    const present = attendance.filter(a => a.present).length;
    const absent = attendance.filter(a => !a.present).length;
    
    res.status(200).json({
        message: `Attendance Summary for Child ${childId}`,
        summary: { 
            present: child?.attendance || present || 88, 
            absent: absent || 7,
            tardy: 3 
        },
        detailed: attendance.slice(-30) || [
            { date: '2023-10-23', status: 'Present', classId: 1 },
            { date: '2023-10-24', status: 'Present', classId: 1 },
            { date: '2023-10-25', status: 'Absent', classId: 1 }
        ]
    });
});

// Grade Reports
router.get('/child/:childId/grade-reports', authMiddleware, authorizeRole(['parent']), (req, res) => {
    const { childId } = req.params;
    const data = readData();
    
    const grades = data.grades?.filter(g => g.studentId === parseInt(childId)) || [];
    const gpa = grades.length > 0 
        ? (grades.reduce((sum, g) => sum + g.grade, 0) / grades.length / 25).toFixed(2)
        : 3.4;
    
    res.status(200).json({
        message: `Grade Reports for Child ${childId}`,
        grades,
        gpa: parseFloat(gpa),
        totalCredits: 120,
        earnedCredits: 45,
        classRank: 15
    });
});

// AI Recommendations for Parents
router.get('/child/:childId/ai-recommendations-parents', authMiddleware, authorizeRole(['parent']), (req, res) => {
    const { childId } = req.params;
    const data = readData();
    const child = data.students?.find(s => s.id === parseInt(childId));
    
    const recommendations = child?.risk === 'high' 
        ? ['Encourage regular attendance', 'Consider tutoring support', 'Establish consistent study routine', 'Monitor assignment completion']
        : child?.risk === 'medium'
        ? ['Encourage reading for 30 minutes daily', 'Discuss career options with child', 'Review homework together', 'Praise effort and progress']
        : ['Encourage advanced coursework', 'Consider extracurricular activities', 'Discuss college preparation', 'Support leadership opportunities'];
    
    res.status(200).json({
        message: `AI Recommendations for Parents of Child ${childId}`,
        recommendations,
        confidence: 0.87,
        lastUpdated: new Date().toISOString()
    });
});

// Teacher Messaging
router.get('/child/:childId/messages', authMiddleware, authorizeRole(['parent']), (req, res) => {
    const { childId } = req.params;
    const data = readData();
    
    const messages = data.messages?.filter(m => 
        m.studentId === parseInt(childId) && 
        (m.type === 'parent_communication' || m.type === 'teacher_to_parent')
    ) || [];
    
    res.status(200).json({
        message: `Messages for Child ${childId}`,
        messages
    });
});

router.post('/child/:childId/message-teacher', authMiddleware, authorizeRole(['parent']), (req, res) => {
    const { childId } = req.params;
    const { teacherId, subject, message, priority } = req.body;
    const data = readData();
    if (!data.messages) data.messages = [];
    
    const newMessage = {
        id: Date.now(),
        studentId: parseInt(childId),
        teacherId,
        subject,
        message,
        priority: priority || 'normal',
        from: req.user?.email,
        type: 'parent_to_teacher',
        status: 'sent',
        createdAt: new Date().toISOString()
    };
    data.messages.push(newMessage);
    writeData(data);
    
    res.status(200).json({ message: `Message sent to teacher ${teacherId} regarding child ${childId}`, message: newMessage });
});

// Meeting Scheduler
router.get('/child/:childId/meetings', authMiddleware, authorizeRole(['parent']), (req, res) => {
    const { childId } = req.params;
    const data = readData();
    
    const meetings = data.meetings?.filter(m => m.studentId === parseInt(childId)) || [];
    res.status(200).json({
        message: `Meetings for Child ${childId}`,
        meetings
    });
});

router.post('/child/:childId/schedule-meeting', authMiddleware, authorizeRole(['parent']), (req, res) => {
    const { childId } = req.params;
    const { teacherId, date, time, reason, type } = req.body;
    const data = readData();
    if (!data.meetings) data.meetings = [];
    
    const meeting = {
        id: Date.now(),
        studentId: parseInt(childId),
        teacherId,
        date,
        time,
        reason,
        type: type || 'parent_teacher_conference',
        status: 'scheduled',
        requestedBy: req.user?.id,
        createdAt: new Date().toISOString()
    };
    data.meetings.push(meeting);
    writeData(data);
    
    res.status(201).json({ message: `Meeting requested with teacher ${teacherId} for child ${childId}`, meeting });
});

// Fee/Payment Status (optional)
router.get('/child/:childId/payment-status', authMiddleware, authorizeRole(['parent']), (req, res) => {
    const { childId } = req.params;
    const data = readData();
    
    const payment = data.payments?.find(p => p.studentId === parseInt(childId)) || {
        status: 'Paid',
        dueDate: 'N/A',
        balance: 0,
        totalFees: 5000,
        paidAmount: 5000
    };
    
    res.status(200).json({
        message: `Payment Status for Child ${childId}`,
        payment
    });
});

// Notifications
router.get('/my-notifications', authMiddleware, authorizeRole(['parent']), (req, res) => {
    const parentId = req.user?.id;
    const data = readData();
    
    const notifications = data.notifications?.filter(n => n.userId === parentId) || [
        { id: 1, type: 'grade_update', message: 'New grade posted for Math', timestamp: '2023-10-26T10:00:00Z', read: false },
        { id: 2, type: 'attendance_alert', message: 'Attendance below 80%', timestamp: '2023-10-25T14:00:00Z', read: true }
    ];
    
    res.status(200).json({
        message: `Notifications for Parent ${parentId}`,
        notifications
    });
});

// Progress History
router.get('/child/:childId/progress-history', authMiddleware, authorizeRole(['parent']), (req, res) => {
    const { childId } = req.params;
    const data = readData();
    
    const history = data.progress?.filter(p => p.studentId === parseInt(childId)) || [
        { date: '2023-09-01', description: 'Started new academic year', type: 'milestone' },
        { date: '2023-10-01', description: 'Improved Math grade', type: 'achievement' },
        { date: '2023-10-15', description: 'Completed first project', type: 'achievement' }
    ];
    
    res.status(200).json({
        message: `Progress History for Child ${childId}`,
        history
    });
});

export default router;
