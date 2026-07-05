import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const storePath = path.join(__dirname, 'notifications-store.json');

function ensureStore() {
  if (!fs.existsSync(storePath)) {
    fs.writeFileSync(storePath, '[]');
  }
}

export function getNotificationsStore() {
  ensureStore();
  return JSON.parse(fs.readFileSync(storePath, 'utf8'));
}

export function appendNotificationStore(notification) {
  const notifications = getNotificationsStore();
  notifications.unshift(notification);
  const trimmed = notifications.slice(0, 20);
  fs.writeFileSync(storePath, JSON.stringify(trimmed, null, 2));
  return notification;
}
