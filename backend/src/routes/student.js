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
    return { students: [], assignments: [], grades: [], goals: [], progress: [], forumPosts: [], badges: [] };
  }
}

function writeData(data) {
  fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
}

// Personal Dashboard
router.get('/dashboard', authMiddleware, authorizeRole(['student']), (req, res) => {
    const studentId = req.user?.id;
    const data = readData();
    const student = data.students?.find(s => s.id === studentId);
    
    const upcomingAssignments = (data.assignments || []).filter(a => a.status !== 'completed').slice(0, 5);
    const recentGrades = (data.grades || []).filter(g => g.studentId === studentId).slice(-5);
    const goals = (data.goals || []).filter(g => g.studentId === studentId);
    
    res.status(200).json({
        message: `Student ${studentId} Dashboard`,
        student,
        upcomingAssignments,
        recentGrades,
        attendanceSummary: { present: student?.attendance || 90, absent: 5, tardy: 2 },
        aiRecommendations: ['Review Chapter 3 for upcoming test', 'Practice more algebra problems', 'Consider joining study group'],
        goals: goals.slice(0, 3),
        recentBadges: (data.badges || []).filter(b => b.studentId === studentId).slice(-3)
    });
});

// Attendance Tracker
router.get('/attendance', authMiddleware, authorizeRole(['student']), (req, res) => {
    const studentId = req.user?.id;
    const data = readData();
    const student = data.students?.find(s => s.id === studentId);
    
    res.status(200).json({
        message: `Attendance for Student ${studentId}`,
        summary: {
            present: student?.attendance || 90,
            absent: 5,
            tardy: 2,
            excused: 3
        },
        history: data.attendance?.filter(a => a.studentId === studentId).slice(-30) || [
            { date: '2023-10-23', status: 'Present', classId: 1 },
            { date: '2023-10-24', status: 'Present', classId: 1 },
            { date: '2023-10-25', status: 'Absent', classId: 1 }
        ]
    });
});

// Assignment Submission
router.get('/assignments', authMiddleware, authorizeRole(['student']), (req, res) => {
    const studentId = req.user?.id;
    const data = readData();
    
    const assignments = (data.assignments || []).filter(a => a.studentId === studentId || !a.studentId);
    const submissions = (data.submissions || []).filter(s => s.studentId === studentId);
    
    const assignmentsWithStatus = assignments.map(a => ({
        ...a,
        submission: submissions.find(s => s.assignmentId === a.id),
        status: submissions.find(s => s.assignmentId === a.id) ? 'submitted' : 'pending'
    }));
    
    res.status(200).json({
        message: `Assignments for Student ${studentId}`,
        assignments: assignmentsWithStatus
    });
});

router.post('/assignments/:assignmentId/submit', authMiddleware, authorizeRole(['student']), (req, res) => {
    const { assignmentId } = req.params;
    const { submissionText, fileUrl } = req.body;
    const data = readData();
    if (!data.submissions) data.submissions = [];
    
    const submission = {
        id: Date.now(),
        assignmentId: parseInt(assignmentId),
        studentId: req.user?.id,
        submissionText,
        fileUrl,
        submittedAt: new Date().toISOString(),
        status: 'submitted'
    };
    data.submissions.push(submission);
    writeData(data);
    
    res.status(200).json({ message: `Assignment ${assignmentId} submitted successfully.`, submission });
});

// Grades & GPA
router.get('/grades', authMiddleware, authorizeRole(['student']), (req, res) => {
    const studentId = req.user?.id;
    const data = readData();
    
    const grades = (data.grades || []).filter(g => g.studentId === studentId);
    const gpa = grades.length > 0 
        ? (grades.reduce((sum, g) => sum + g.grade, 0) / grades.length / 25).toFixed(2)
        : 3.5;
    
    res.status(200).json({
        message: `Grades for Student ${studentId}`,
        grades,
        gpa: parseFloat(gpa),
        totalCredits: 120,
        earnedCredits: 45
    });
});

// AI Recommendations
router.get('/ai-recommendations', authMiddleware, authorizeRole(['student']), (req, res) => {
    const studentId = req.user?.id;
    const data = readData();
    const student = data.students?.find(s => s.id === studentId);
    
    const recommendations = student?.risk === 'high' 
        ? ['Focus on improving attendance', 'Schedule tutoring sessions', 'Complete missing assignments']
        : student?.risk === 'medium'
        ? ['Review weak subjects', 'Join study groups', 'Practice time management']
        : ['Take advanced courses', 'Consider leadership roles', 'Help peers with tutoring'];
    
    res.status(200).json({
        message: `AI Recommendations for Student ${studentId}`,
        recommendations,
        confidence: 0.89,
        lastUpdated: new Date().toISOString()
    });
});

// Study Planner
router.get('/study-plan', authMiddleware, authorizeRole(['student']), (req, res) => {
    const studentId = req.user?.id;
    const data = readData();
    
    const studyPlan = data.studyPlans?.find(p => p.studentId === studentId) || {
        studentId,
        plan: [
            { day: 'Monday', subject: 'Math', topics: 'Algebra', hours: 2, priority: 'high' },
            { day: 'Tuesday', subject: 'Science', topics: 'Physics', hours: 1.5, priority: 'medium' },
            { day: 'Wednesday', subject: 'English', topics: 'Essay Writing', hours: 2, priority: 'high' },
            { day: 'Thursday', subject: 'Math', topics: 'Calculus', hours: 2, priority: 'high' },
            { day: 'Friday', subject: 'Science', topics: 'Chemistry', hours: 1.5, priority: 'medium' }
        ],
        createdAt: new Date().toISOString()
    };
    
    res.status(200).json({
        message: `Study Plan for Student ${studentId}`,
        studyPlan
    });
});

router.put('/study-plan', authMiddleware, authorizeRole(['student']), (req, res) => {
    const studentId = req.user?.id;
    const { plan } = req.body;
    const data = readData();
    if (!data.studyPlans) data.studyPlans = [];
    
    const existingIndex = data.studyPlans.findIndex(p => p.studentId === studentId);
    const updatedPlan = {
        studentId,
        plan,
        updatedAt: new Date().toISOString()
    };
    
    if (existingIndex !== -1) {
        data.studyPlans[existingIndex] = updatedPlan;
    } else {
        data.studyPlans.push(updatedPlan);
    }
    
    writeData(data);
    res.status(200).json({ message: 'Study plan updated successfully', studyPlan: updatedPlan });
});

// Goal Tracker
router.get('/goals', authMiddleware, authorizeRole(['student']), (req, res) => {
    const studentId = req.user?.id;
    const data = readData();
    
    const goals = (data.goals || []).filter(g => g.studentId === studentId);
    res.status(200).json({
        message: `Goals for Student ${studentId}`,
        goals
    });
});

router.post('/goals', authMiddleware, authorizeRole(['student']), (req, res) => {
    const studentId = req.user?.id;
    const { name, targetDate, category, priority } = req.body;
    const data = readData();
    if (!data.goals) data.goals = [];
    
    const newGoal = {
        id: Date.now(),
        studentId,
        name,
        targetDate,
        category: category || 'academic',
        priority: priority || 'medium',
        status: 'active',
        progress: 0,
        createdAt: new Date().toISOString()
    };
    data.goals.push(newGoal);
    writeData(data);
    
    res.status(201).json({ message: 'Goal created successfully', goal: newGoal });
});

router.put('/goals/:goalId', authMiddleware, authorizeRole(['student']), (req, res) => {
    const { goalId } = req.params;
    const { status, progress } = req.body;
    const data = readData();
    const index = data.goals?.findIndex(g => g.id === parseInt(goalId));
    
    if (index !== -1 && index !== undefined) {
        data.goals[index] = { ...data.goals[index], status, progress, updatedAt: new Date().toISOString() };
        writeData(data);
        res.status(200).json({ message: 'Goal updated successfully', goal: data.goals[index] });
    } else {
        res.status(404).json({ message: 'Goal not found' });
    }
});

// Progress Timeline
router.get('/progress-timeline', authMiddleware, authorizeRole(['student']), (req, res) => {
    const studentId = req.user?.id;
    const data = readData();
    
    const timeline = data.progress?.filter(p => p.studentId === studentId) || [
        { date: '2023-09-01', event: 'Started new academic year', type: 'milestone' },
        { date: '2023-10-01', event: 'Improved Math grade', type: 'achievement' },
        { date: '2023-10-15', event: 'Completed first project', type: 'achievement' }
    ];
    
    res.status(200).json({
        message: `Progress Timeline for Student ${studentId}`,
        timeline
    });
});

router.post('/progress-timeline', authMiddleware, authorizeRole(['student']), (req, res) => {
    const studentId = req.user?.id;
    const { event, type } = req.body;
    const data = readData();
    if (!data.progress) data.progress = [];
    
    const progressEntry = {
        id: Date.now(),
        studentId,
        date: new Date().toISOString().split('T')[0],
        event,
        type: type || 'achievement',
        createdAt: new Date().toISOString()
    };
    data.progress.push(progressEntry);
    writeData(data);
    
    res.status(201).json({ message: 'Progress entry added', entry: progressEntry });
});

// Discussion Forum
router.get('/discussion-forum', authMiddleware, authorizeRole(['student']), (req, res) => {
    const data = readData();
    
    const topics = (data.forumPosts || []).map(post => ({
        ...post,
        replyCount: data.forumReplies?.filter(r => r.postId === post.id).length || 0
    }));
    
    res.status(200).json({
        message: 'Discussion Forum Topics',
        topics: topics.length > 0 ? topics : [
            { id: 1, title: 'Help with Calculus Problem', author: 'Student A', replies: 5, createdAt: '2023-10-25' },
            { id: 2, title: 'Physics Project Ideas', author: 'Student B', replies: 12, createdAt: '2023-10-24' }
        ]
    });
});

router.post('/discussion-forum', authMiddleware, authorizeRole(['student']), (req, res) => {
    const { title, content, category } = req.body;
    const data = readData();
    if (!data.forumPosts) data.forumPosts = [];
    
    const newPost = {
        id: Date.now(),
        title,
        content,
        category: category || 'general',
        author: req.user?.name || 'Student',
        authorId: req.user?.id,
        createdAt: new Date().toISOString()
    };
    data.forumPosts.push(newPost);
    writeData(data);
    
    res.status(201).json({ message: 'Forum post created', post: newPost });
});

router.post('/discussion-forum/:postId/reply', authMiddleware, authorizeRole(['student']), (req, res) => {
    const { postId } = req.params;
    const { content } = req.body;
    const data = readData();
    if (!data.forumReplies) data.forumReplies = [];
    
    const reply = {
        id: Date.now(),
        postId: parseInt(postId),
        content,
        author: req.user?.name || 'Student',
        authorId: req.user?.id,
        createdAt: new Date().toISOString()
    };
    data.forumReplies.push(reply);
    writeData(data);
    
    res.status(201).json({ message: 'Reply added', reply });
});

// Achievement Badges
router.get('/achievement-badges', authMiddleware, authorizeRole(['student']), (req, res) => {
    const studentId = req.user?.id;
    const data = readData();
    
    const badges = (data.badges || []).filter(b => b.studentId === studentId);
    const availableBadges = [
        { id: 1, name: 'Math Whiz', description: 'Score 90%+ in Math', icon: '🧮' },
        { id: 2, name: 'Perfect Attendance', description: '100% attendance for a month', icon: '📅' },
        { id: 3, name: 'Assignment Master', description: 'Submit all assignments on time', icon: '📝' },
        { id: 4, name: 'Helpful Peer', description: 'Help 10 classmates', icon: '🤝' },
        { id: 5, name: 'Study Champion', description: 'Complete study plan for 4 weeks', icon: '📚' }
    ];
    
    res.status(200).json({
        message: `Achievement Badges for Student ${studentId}`,
        earnedBadges: badges.length > 0 ? badges : [
            { id: 1, name: 'Math Whiz', earnedDate: '2023-09-15', icon: '🧮' },
            { id: 2, name: 'Perfect Attendance', earnedDate: '2023-10-01', icon: '📅' }
        ],
        availableBadges
    });
});

export default router;
