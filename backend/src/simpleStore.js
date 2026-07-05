import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const storePath = path.join(__dirname, 'students-store.json');
const seedPath = path.join(__dirname, 'data.json');

function loadSeedData() {
  return JSON.parse(fs.readFileSync(seedPath, 'utf8')).students || [];
}

function ensureStore() {
  if (!fs.existsSync(storePath)) {
    fs.writeFileSync(storePath, JSON.stringify(loadSeedData(), null, 2));
  }
}

export function readStore() {
  ensureStore();
  return JSON.parse(fs.readFileSync(storePath, 'utf8'));
}

export function writeStore(students) {
  fs.writeFileSync(storePath, JSON.stringify(students, null, 2));
  try {
    const data = JSON.parse(fs.readFileSync(seedPath, 'utf8'));
    data.students = students;
    fs.writeFileSync(seedPath, JSON.stringify(data, null, 2));
  } catch {
    // keep student store authoritative even if data.json sync fails
  }
}

export function getStudentsStore() {
  return readStore();
}

export function getStudentByIdStore(studentId) {
  return readStore().find((student) => student.id === Number(studentId)) || null;
}

export function createStudentStore(payload) {
  const students = readStore();
  const newStudent = { id: Date.now(), ...payload, risk: payload.risk || 'medium', gpa: Number(payload.gpa || 0), attendance: Number(payload.attendance || 0), cohort: payload.cohort || '', email: payload.email || '' };
  students.push(newStudent);
  writeStore(students);
  return newStudent;
}

export function updateStudentStore(studentId, payload) {
  const students = readStore();
  const updated = students.map((student) => (student.id === Number(studentId) ? { ...student, ...payload, risk: payload.risk || student.risk, gpa: Number(payload.gpa || student.gpa), attendance: Number(payload.attendance || student.attendance), cohort: payload.cohort || student.cohort || '', email: payload.email || student.email || '' } : student));
  writeStore(updated);
  return updated.find((student) => student.id === Number(studentId)) || null;
}

export function deleteStudentStore(studentId) {
  const students = readStore().filter((student) => student.id !== Number(studentId));
  writeStore(students);
  return true;
}
