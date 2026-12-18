import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, UserRole } from '../types';

const USERS_KEY = 'users';
const SESSION_KEY = 'session';
const ONBOARDED_KEY = 'onboarded';

const demoUsers: User[] = [
  { id: 'u1', name: 'G Praveen', email: 'intern@demo.com', password: '123456', role: 'Intern' },
  { id: 'u2', name: 'Arun Kumar', email: 'mentor@demo.com', password: '123456', role: 'Mentor' },
];

async function getSavedUsers(): Promise<User[]> {
  const raw = await AsyncStorage.getItem(USERS_KEY);
  return raw ? JSON.parse(raw) : [];
}

export async function registerUser(
  name: string,
  email: string,
  password: string,
  role: UserRole
): Promise<User> {
  const saved = await getSavedUsers();
  const exists = [...demoUsers, ...saved].some(
    (u) => u.email.toLowerCase() === email.toLowerCase()
  );
  if (exists) throw new Error('This email is already registered');
  const user: User = { id: Date.now().toString(), name, email, password, role };
  await AsyncStorage.setItem(USERS_KEY, JSON.stringify([...saved, user]));
  return user;
}

export async function loginUser(email: string, password: string): Promise<User> {
  const saved = await getSavedUsers();
  const user = [...demoUsers, ...saved].find(
    (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
  );
  if (!user) throw new Error('Invalid email or password');
  return user;
}

export async function saveSession(user: User) {
  await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(user));
}

export async function loadSession(): Promise<User | null> {
  const raw = await AsyncStorage.getItem(SESSION_KEY);
  return raw ? JSON.parse(raw) : null;
}

export async function clearSession() {
  await AsyncStorage.removeItem(SESSION_KEY);
}

export async function isOnboarded(): Promise<boolean> {
  return (await AsyncStorage.getItem(ONBOARDED_KEY)) === 'true';
}

export async function setOnboarded() {
  await AsyncStorage.setItem(ONBOARDED_KEY, 'true');
}