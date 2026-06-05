export interface Verse {
  id: string;
  sadr: string; // الصدر (First hemistich)
  ajuz: string; // العجز (Second hemistich)
  order: number;
}

export interface Poem {
  id: string;
  title: string;
  description?: string;
  category: string; // e.g., غزل، مديح، رثاء، وطني، فلسفة
  poet: string;
  meter?: string; // البحر الشعري (e.g., الطويل، البسيط، الكامل)
  rhyme?: string; // حرف الروي
  verses: Verse[];
  alignmentStyle: 'centered' | 'justified' | 'spread';
  fontFamily: 'Amiri' | 'Cairo' | 'Tajawal';
  fontSize: 'sm' | 'md' | 'lg' | 'xl';
  borderColor: string; // for custom decoration
  createdAt: string;
}

export interface SleepLog {
  id: string;
  date: string; // YYYY-MM-DD
  sleepTime: string; // HH:MM
  wakeTime: string; // HH:MM
  duration: number; // in hours
  quality: number; // 1 to 5 stars
  factors: string[]; // e.g., قهوة متأخرة، شاشات، رياضة، قراءة
  notes?: string;
}

export interface SleepScheduleGoal {
  bedtimeGoal: string; // HH:MM
  wakeGoal: string; // HH:MM
  remCyclesGoal: number; // e.g., 5 or 6 cycles
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  priority: 'high' | 'medium' | 'low';
  status: 'todo' | 'in-progress' | 'completed';
  category: 'personal' | 'work' | 'poems' | 'other';
  dueDate: string; // YYYY-MM-DD
  dueTime?: string; // HH:MM
}

export interface Note {
  id: string;
  title: string;
  content: string;
  category: string;
  color: string; // hex or tailwind bg class
  updatedAt: string;
}

export interface BackupData {
  poems: Poem[];
  sleepLogs: SleepLog[];
  sleepGoal: SleepScheduleGoal;
  tasks: Task[];
  notes: Note[];
}
