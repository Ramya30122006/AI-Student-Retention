import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = path.join(__dirname, 'data.sqlite');
const seedPath = path.join(__dirname, 'data.json');

let db;

function loadSeedData() {
  const raw = fs.readFileSync(seedPath, 'utf8');
  return JSON.parse(raw);
}

function normalizeStudent(row) {
  return {
    id: Number(row.id),
    name: row.name,
    risk: row.risk,
    gpa: Number(row.gpa),
    attendance: Number(row.attendance),
    cohort: row.cohort,
    email: row.email,
  };
}

export function getDb() {
  if (!db) {
    db = new Database(dbPath);
    db.pragma('journal_mode = WAL');
    db.exec(`
      CREATE TABLE IF NOT EXISTS students (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        risk TEXT NOT NULL,
        gpa REAL NOT NULL,
        attendance INTEGER NOT NULL,
        cohort TEXT,
        email TEXT
      );
    `);
  }
  return db;
}

export function seedDatabaseIfNeeded() {
  const database = getDb();
  const count = database.prepare('SELECT COUNT(*) AS count FROM students').get().count;
  if (count > 0) {
    return;
  }
  const seed = loadSeedData();
  const insert = database.prepare('INSERT INTO students (name, risk, gpa, attendance, cohort, email) VALUES (?, ?, ?, ?, ?, ?)');
  const runInTransaction = database.transaction((students) => {
    for (const student of students) {
      insert.run(student.name, student.risk || 'medium', Number(student.gpa || 0), Number(student.attendance || 0), student.cohort || '', student.email || '');
    }
  });
  runInTransaction(seed.students || []);
}

export function getStudentsDb() {
  return getDb().prepare('SELECT id, name, risk, gpa, attendance, cohort, email FROM students ORDER BY id').all().map(normalizeStudent);
}

export function getStudentByIdDb(studentId) {
  const row = getDb().prepare('SELECT id, name, risk, gpa, attendance, cohort, email FROM students WHERE id = ?').get(Number(studentId));
  return row ? normalizeStudent(row) : null;
}

export function createStudentDb(payload) {
  const insert = getDb().prepare('INSERT INTO students (name, risk, gpa, attendance, cohort, email) VALUES (?, ?, ?, ?, ?, ?)');
  const result = insert.run(payload.name, payload.risk || 'medium', Number(payload.gpa || 0), Number(payload.attendance || 0), payload.cohort || '', payload.email || '');
  return getStudentByIdDb(result.lastInsertRowid);
}

export function updateStudentDb(studentId, payload) {
  const update = getDb().prepare('UPDATE students SET name = ?, risk = ?, gpa = ?, attendance = ?, cohort = ?, email = ? WHERE id = ?');
  update.run(payload.name, payload.risk || 'medium', Number(payload.gpa || 0), Number(payload.attendance || 0), payload.cohort || '', payload.email || '', Number(studentId));
  return getStudentByIdDb(studentId);
}

export function deleteStudentDb(studentId) {
  const remove = getDb().prepare('DELETE FROM students WHERE id = ?');
  const result = remove.run(Number(studentId));
  return result.changes > 0;
}
