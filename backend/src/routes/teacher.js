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
    return { students: [], assignments: [], classes: [], interventions: [], messages: [], resources: [], events: [] };
  }
}

function writeData(data) {
  fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
}

// My Classes
router.get('/my-classes', authMiddleware, authorizeRole(['teacher']), (req, res) => {
    const data = readData();
    const teacherId = req.user?.id;
    const teacherClasses = (data.classes || []).filter(c => c.teacherId === teacherId || !c.teacherId);
    res.status(200).json({
        message: 'Teacher Classes',
        classes: teacherClasses.length > 0 ? teacherClasses : [
            { id: 1, name: 'Mathematics 101', department: 'Science', schedule: 'Mon-Wed-Fri 10:00 AM', studentCount: 25 },
            { id: 2, name: 'Physics 201', department: 'Science', schedule: 'Tue-Thu 2:00 PM', studentCount: 20 }
        ]
    });
});

router.post('/class', authMiddleware, authorizeRole(['teacher']), (req, res) => {
    const { name, department, schedule, description } = req.body;
    const data = readData();
    if (!data.classes) data.classes = [];
    
    const newClass = {
        id: Date.now(),
        name,
        department,
        schedule,
        description,
        teacherId: req.user?.id,
        studentCount: 0,
        createdAt: new Date().toISOString()
    };
    data.classes.push(newClass);
    writeData(data);
    
    res.status(201).json({ message: 'Class created successfully', class: newClass });
});

// Attendance Management
router.get('/class/:classId/attendance', authMiddleware, authorizeRole(['teacher']), (req, res) => {
    const { classId } = req.params;
    const data = readData();
    const attendance = data.attendance?.filter(a => a.classId === parseInt(classId)) || [
        { studentId: 1, name: 'John Doe', date: '2023-10-26', present: true },
        { studentId: 2, name: 'Jane Smith', date: '2023-10-26', present: false }
    ];
    res.status(200).json({
        message: `Attendance for Class ${classId}`,
        attendance
    });
});

router.post('/class/:classId/attendance', authMiddleware, authorizeRole(['teacher']), (req, res) => {
    const { classId } = req.params;
    const { studentId, date, present } = req.body;
    const data = readData();
    if (!data.attendance) data.attendance = [];
    
    const attendanceRecord = {
        id: Date.now(),
        classId: parseInt(classId),
        studentId,
        date,
        present,
        teacherId: req.user?.id,
        createdAt: new Date().toISOString()
    };
    data.attendance.push(attendanceRecord);
    writeData(data);
    
    res.status(200).json({ message: `Attendance for student ${studentId} in class ${classId} updated.`, record: attendanceRecord });
});

// Assignment Creation & Grading
router.get('/assignments', authMiddleware, authorizeRole(['teacher']), (req, res) => {
    const data = readData();
    const teacherAssignments = (data.assignments || []).filter(a => a.teacherId === req.user?.id);
    res.status(200).json({
        message: 'Teacher Assignments',
        assignments: teacherAssignments
    });
});

router.post('/assignments', authMiddleware, authorizeRole(['teacher']), (req, res) => {
    const { title, description, dueDate, classId, maxPoints } = req.body;
    const data = readData();
    if (!data.assignments) data.assignments = [];
    
    const newAssignment = {
        id: Date.now(),
        title,
        description,
        dueDate,
        classId,
        maxPoints: maxPoints || 100,
        teacherId: req.user?.id,
        createdAt: new Date().toISOString()
    };
    data.assignments.push(newAssignment);
    writeData(data);
    
    res.status(201).json({ message: 'Assignment created successfully', assignment: newAssignment });
});

router.put('/assignments/:assignmentId/grade', authMiddleware, authorizeRole(['teacher']), (req, res) => {
    const { assignmentId } = req.params;
    const { studentId, grade, feedback } = req.body;
    const data = readData();
    if (!data.grades) data.grades = [];
    
    const gradeRecord = {
        id: Date.now(),
        assignmentId: parseInt(assignmentId),
        studentId,
        grade,
        feedback,
        gradedBy: req.user?.id,
        gradedAt: new Date().toISOString()
    };
    data.grades.push(gradeRecord);
    writeData(data);
    
    res.status(200).json({ message: `Grade for assignment ${assignmentId} for student ${studentId} updated.`, grade: gradeRecord });
});

// Student Performance Analytics
router.get('/student-performance', authMiddleware, authorizeRole(['teacher']), (req, res) => {
    const data = readData();
    const students = data.students || [];
    const grades = data.grades || [];
    
    const topStudents = students.slice(0, 5).map(s => ({
        ...s,
        averageGrade: grades.filter(g => g.studentId === s.id).reduce((sum, g) => sum + g.grade, 0) / 
                       grades.filter(g => g.studentId === s.id).length || 0
    }));
    
    const atRiskStudents = students.filter(s => s.risk === 'high' || s.attendance < 80);
    
    res.status(200).json({
        message: 'Student Performance Analytics',
        analytics: {
            topStudents,
            atRiskStudents,
            overallClassPerformance: 'Good',
            averageClassGrade: 85,
            attendanceRate: 92
        }
    });
});

// AI Risk Insights
router.get('/student/:studentId/ai-risk', authMiddleware, authorizeRole(['teacher']), (req, res) => {
    const { studentId } = req.params;
    const data = readData();
    const student = data.students?.find(s => s.id === parseInt(studentId));
    
    res.status(200).json({
        message: `AI Risk Insights for Student ${studentId}`,
        riskScore: student?.risk === 'high' ? 0.85 : student?.risk === 'medium' ? 0.55 : 0.25,
        confidence: 0.92,
        riskFactors: student?.risk === 'high' ? ['Low attendance', 'Missed assignments', 'Declining grades'] : 
                    student?.risk === 'medium' ? ['Some missed classes', 'Late submissions'] : [],
        recommendations: student?.risk === 'high' ? ['Schedule a meeting', 'Offer tutoring', 'Contact parents'] : 
                        student?.risk === 'medium' ? ['Check in with student', 'Provide additional resources'] : 
                        ['Encourage continued performance', 'Consider leadership opportunities']
    });
});

// Intervention Planner
router.get('/interventions', authMiddleware, authorizeRole(['teacher']), (req, res) => {
    const data = readData();
    const teacherInterventions = (data.interventions || []).filter(i => i.teacherId === req.user?.id);
    res.status(200).json({
        message: 'Teacher Interventions',
        interventions: teacherInterventions
    });
});

router.post('/student/:studentId/intervention', authMiddleware, authorizeRole(['teacher']), (req, res) => {
    const { studentId } = req.params;
    const { type, description, dueDate, priority } = req.body;
    const data = readData();
    if (!data.interventions) data.interventions = [];
    
    const intervention = {
        id: Date.now(),
        studentId: parseInt(studentId),
        type,
        description,
        dueDate,
        priority: priority || 'medium',
        status: 'planned',
        teacherId: req.user?.id,
        createdAt: new Date().toISOString()
    };
    data.interventions.push(intervention);
    writeData(data);
    
    res.status(201).json({ message: `Intervention planned for student ${studentId}`, intervention });
});

router.put('/interventions/:interventionId', authMiddleware, authorizeRole(['teacher']), (req, res) => {
    const { interventionId } = req.params;
    const { status, notes } = req.body;
    const data = readData();
    const index = data.interventions?.findIndex(i => i.id === parseInt(interventionId));
    
    if (index !== -1 && index !== undefined) {
        data.interventions[index] = { ...data.interventions[index], status, notes, updatedAt: new Date().toISOString() };
        writeData(data);
        res.status(200).json({ message: 'Intervention updated', intervention: data.interventions[index] });
    } else {
        res.status(404).json({ message: 'Intervention not found' });
    }
});

// Parent Communication
router.post('/student/:studentId/message-parent', authMiddleware, authorizeRole(['teacher']), (req, res) => {
    const { studentId } = req.params;
    const { subject, message, priority } = req.body;
    const data = readData();
    if (!data.messages) data.messages = [];
    
    const newMessage = {
        id: Date.now(),
        studentId: parseInt(studentId),
        subject,
        message,
        priority: priority || 'normal',
        from: req.user?.email,
        type: 'parent_communication',
        status: 'sent',
        createdAt: new Date().toISOString()
    };
    data.messages.push(newMessage);
    writeData(data);
    
    res.status(200).json({ message: `Message sent to parent of student ${studentId}`, message: newMessage });
});

// Course Resources
router.get('/class/:classId/resources', authMiddleware, authorizeRole(['teacher']), (req, res) => {
    const { classId } = req.params;
    const data = readData();
    const resources = data.resources?.filter(r => r.classId === parseInt(classId)) || [
        { id: 1, name: 'Lecture Notes Week 1', type: 'PDF', url: '/files/lec1.pdf', classId: parseInt(classId) },
        { id: 2, name: 'Practice Problems', type: 'Doc', url: '/files/pp1.doc', classId: parseInt(classId) }
    ];
    res.status(200).json({
        message: `Resources for Class ${classId}`,
        resources
    });
});

router.post('/class/:classId/resources', authMiddleware, authorizeRole(['teacher']), (req, res) => {
    const { classId } = req.params;
    const { name, type, url, description } = req.body;
    const data = readData();
    if (!data.resources) data.resources = [];
    
    const newResource = {
        id: Date.now(),
        classId: parseInt(classId),
        name,
        type,
        url,
        description,
        uploadedBy: req.user?.id,
        createdAt: new Date().toISOString()
    };
    data.resources.push(newResource);
    writeData(data);
    
    res.status(201).json({ message: 'Resource uploaded successfully', resource: newResource });
});

// Calendar & Timetable
router.get('/my-calendar', authMiddleware, authorizeRole(['teacher']), (req, res) => {
    const data = readData();
    const teacherEvents = (data.events || []).filter(e => e.teacherId === req.user?.id);
    res.status(200).json({
        message: 'Teacher Calendar and Timetable',
        events: teacherEvents.length > 0 ? teacherEvents : [
            { id: 1, title: 'Math Class', date: '2023-10-26', time: '10:00 AM', type: 'class' },
            { id: 2, title: 'Meeting with John Doe Parent', date: '2023-10-27', time: '03:00 PM', type: 'meeting' }
        ]
    });
});

router.post('/calendar-event', authMiddleware, authorizeRole(['teacher']), (req, res) => {
    const { title, date, time, type, description } = req.body;
    const data = readData();
    if (!data.events) data.events = [];
    
    const newEvent = {
        id: Date.now(),
        title,
        date,
        time,
        type: type || 'class',
        description,
        teacherId: req.user?.id,
        createdAt: new Date().toISOString()
    };
    data.events.push(newEvent);
    writeData(data);
    
    res.status(201).json({ message: 'Event created successfully', event: newEvent });
});

export default router;
