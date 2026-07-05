import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataFile = path.join(__dirname, 'data.json');

const data = {
  students: [
    { id: 1, name: 'Ava Chen', risk: 'medium', gpa: 3.2, attendance: 84, cohort: 'CS101', email: 'ava@example.edu' },
    { id: 2, name: 'Liam Ortiz', risk: 'high', gpa: 2.6, attendance: 71, cohort: 'ENG202', email: 'liam@example.edu' },
    { id: 3, name: 'Mina Patel', risk: 'low', gpa: 3.8, attendance: 91, cohort: 'MATH301', email: 'mina@example.edu' },
    { id: 4, name: 'Noah Kim', risk: 'high', gpa: 2.4, attendance: 67, cohort: 'BIO110', email: 'noah@example.edu' }
  ],
  analytics: {
    attendanceTrend: [
      { week: 'W1', attendance: 82, retention: 88 },
      { week: 'W2', attendance: 85, retention: 89 },
      { week: 'W3', attendance: 80, retention: 86 },
      { week: 'W4', attendance: 88, retention: 91 },
      { week: 'W5', attendance: 84, retention: 90 }
    ],
    riskDistribution: [
      { name: 'Low', value: 58 },
      { name: 'Medium', value: 27 },
      { name: 'High', value: 15 }
    ],
    retentionMetrics: { retentionRate: 89, atRiskCount: 248, interventions: 94 },
    activityLogs: [
      { id: 1, title: 'Attendance dip', detail: '40 students logged a 15% week-over-week decline in attendance.' },
      { id: 2, title: 'Intervention queued', detail: 'Academic mentors were assigned to 12 flagged learners.' },
      { id: 3, title: 'Support request', detail: 'Three students requested tutoring and counseling follow up.' }
    ]
  }
};

fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
console.log('Seeded data.json');
