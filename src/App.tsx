import React, { useEffect, useMemo, useState } from 'react';
import { Poem, SleepLog, SleepScheduleGoal, Task, Note } from './types';
import PoemDiwan from './components/PoemDiwan';
import SleepManager from './components/SleepManager';
import DayPlanner from './components/DayPlanner';
import DataBackupAndImport from './components/DataBackupAndImport';
import { BookOpen, Calendar, CheckCircle2, Database, LayoutDashboard, Moon, PenLine, RefreshCw, Sparkles, Target } from 'lucide-react';
import { motion } from 'motion/react';

const SEED_POEMS: Poem[] = [
  {
    id: 'seed-poem-1',
    title: 'على قدر أهل العزم تأتي العزائمُ',
    description: 'نموذج كلاسيكي لتجربة تنسيق الصدر والعجز داخل الديوان.',
    category: 'فخر',
    poet: 'أبو الطيب المتنبي',
    meter: 'الطويل',
    rhyme: 'م',
    alignmentStyle: 'centered',
    fontFamily: 'Amiri',
    fontSize: 'xl',
    borderColor: 'border-sky-400/30',
    verses: [
      { id: 'v1', sadr: 'على قَدْرِ أهْلِ العَزْم تأتي العَزائِمُ', ajuz: 'وتأتي علَى قَدْرِ الكِرامِ المَكارِمُ', order: 1 },
      { id: 'v2', sadr: 'وتَعْظُمُ في عَينِ الصّغيرِ صغارُها', ajuz: 'وتَصْغُرُ في عَينِ العَظيمِ العَظائِمُ', order: 2 },
    ],
    createdAt: new Date().toISOString(),
  },
];

const SEED_SLEEP_LOGS: SleepLog[] = [
  {
    id: 'seed-sleep-1',
    date: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    sleepTime: '22:30',
    wakeTime: '06:00',
    duration: 7.5,
    quality: 5,
    factors: ['reading', 'dark_room'],
    notes: 'ليلة مستقرة، استيقاظ واضح، وصفاء مناسب للكتابة والعمل.',
  },
];

const DEFAULT_SLEEP_GOAL: SleepScheduleGoal = {
  bedtimeGoal: '22:30',
  wakeGoal: '06:00',
  remCyclesGoal: 5,
};

const SEED_TASKS: Task[] = [
  {
    id: 'seed-task-1',
    title: 'تحديد هدف اليوم الرئيسي قبل بدء العمل',
    description: 'اختر إنجازًا واحدًا لا يجوز أن ينتهي اليوم بدونه.',
    priority: 'high',
    status: 'todo',
    category: 'work',
    dueDate: new Date().toISOString().split('T')[0],
    dueTime: '09:00',
  },
  {
    id: 'seed-task-2',
    title: 'مراجعة خاطرة أو مسودة شعرية',
    description: 'تنظيف الفكرة وتحويلها إلى صياغة قابلة للحفظ في الديوان.',
    priority: 'medium',
    status: 'todo',
    category: 'poems',
    dueDate: new Date().toISOString().split('T')[0],
    dueTime: '18:00',
  },
];

const SEED_NOTES: Note[] = [
  {
    id: 'seed-note-1',
    title: 'بداية منظمة لليوم',
    content: 'اليوم الجيد لا يبدأ بكثرة المهام، بل يبدأ بتحديد المهمة التي تستحق أن تُنجز بدقة.',
    category: 'خواطر اليوم',
    color: 'bg-sky-50 border-sky-200',
    updatedAt: new Date().toISOString(),
  },
];

type TabKey = 'overview' | 'diwan' | 'sleep' | 'planner' | 'backup';

const storageKeys = {
  poems: 'diwan_and_sleep_poems',
  sleepLogs: 'diwan_and_sleep_logs',
  sleepGoal: 'diwan_and_sleep_goal',
  tasks: 'diwan_and_sleep_tasks',
  notes: 'diwan_and_sleep_notes',
};

export default function App() {
  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [poems, setPoems] = useState<Poem[]>([]);
  const [sleepLogs, setSleepLogs] = useState<SleepLog[]>([]);
  const [sleepGoal, setSleepGoal] = useState<SleepScheduleGoal>(DEFAULT_SLEEP_GOAL);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);

  useEffect(() => {
    setPoems(loadStored(storageKeys.poems, SEED_POEMS));
    setSleepLogs(loadStored(storageKeys.sleepLogs, SEED_SLEEP_LOGS));
    setSleepGoal(loadStored(storageKeys.sleepGoal, DEFAULT_SLEEP_GOAL));
    setTasks(loadStored(storageKeys.tasks, SEED_TASKS));
    setNotes(loadStored(storageKeys.notes, SEED_NOTES));
  }, []);

  useEffect(() => { if (poems.length) localStorage.setItem(storageKeys.poems, JSON.stringify(poems)); }, [poems]);
  useEffect(() => { if (sleepLogs.length) localStorage.setItem(storageKeys.sleepLogs, JSON.stringify(sleepLogs)); }, [sleepLogs]);
  useEffect(() => { localStorage.setItem(storageKeys.sleepGoal, JSON.stringify(sleepGoal)); }, [sleepGoal]);
  useEffect(() => { if (tasks.length) localStorage.setItem(storageKeys.tasks, JSON.stringify(tasks)); }, [tasks]);
  useEffect(() => { if (notes.length) localStorage.setItem(storageKeys.notes, JSON.stringify(notes)); }, [notes]);

  const dashboard = useMemo(() => {
    const completed = tasks.filter((task) => task.status === 'completed').length;
    const active = tasks.length - completed;
    const avgSleep = sleepLogs.length ? sleepLogs.reduce((sum, log) => sum + log.duration, 0) / sleepLogs.length : 0;
    const avgQuality = sleepLogs.length ? sleepLogs.reduce((sum, log) => sum + log.quality, 0) / sleepLogs.length : 0;
    const nextHighTask = tasks.find((task) => task.status !== 'completed' && task.priority === 'high') || tasks.find((task) => task.status !== 'completed');
    const lastNote = notes[0];
    return {
      completed,
      active,
      avgSleep: avgSleep.toFixed(1),
      avgQuality: avgQuality.toFixed(1),
      nextHighTask,
      lastNote,
      completionRate: tasks.length ? Math.round((completed / tasks.length) * 100) : 0,
    };
  }, [notes, sleepLogs, tasks]);

  const resetData = () => {
    if (!confirm('سيتم حذف بيانات المتصفح الحالية وإعادة البيانات النموذجية. هل تريد المتابعة؟')) return;
    Object.values(storageKeys).forEach((key) => localStorage.removeItem(key));
    setPoems(SEED_POEMS);
    setSleepLogs(SEED_SLEEP_LOGS);
    setSleepGoal(DEFAULT_SLEEP_GOAL);
    setTasks(SEED_TASKS);
    setNotes(SEED_NOTES);
    setActiveTab('overview');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-900" dir="rtl">
      <div className="fixed inset-0 pointer-events-none bg-[radial-gradient(circle_at_top_right,rgba(14,165,233,0.24),transparent_32%),radial-gradient(circle_at_bottom_left,rgba(15,23,42,0.75),transparent_30%)]" />

      <header className="relative z-20 border-b border-white/10 bg-slate-950/85 backdrop-blur-xl sticky top-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-sky-400 text-slate-950 flex items-center justify-center shadow-lg shadow-sky-500/20">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">Albasha Hwagees</h1>
                <p className="text-[11px] sm:text-xs text-slate-400 font-bold">لوحة دقيقة لتنظيم اليوم، النوم، الديوان، والخواطر</p>
              </div>
            </div>

            <nav className="flex flex-wrap items-center gap-2">
              <NavButton icon={<LayoutDashboard className="w-4 h-4" />} label="القيادة" active={activeTab === 'overview'} onClick={() => setActiveTab('overview')} />
              <NavButton icon={<BookOpen className="w-4 h-4" />} label="الديوان" active={activeTab === 'diwan'} onClick={() => setActiveTab('diwan')} />
              <NavButton icon={<Moon className="w-4 h-4" />} label="النوم" active={activeTab === 'sleep'} onClick={() => setActiveTab('sleep')} />
              <NavButton icon={<Calendar className="w-4 h-4" />} label="اليوم" active={activeTab === 'planner'} onClick={() => setActiveTab('planner')} />
              <NavButton icon={<Database className="w-4 h-4" />} label="النسخ" active={activeTab === 'backup'} onClick={() => setActiveTab('backup')} />
              <button onClick={resetData} title="استعادة البيانات النموذجية" className="h-10 w-10 rounded-xl border border-white/10 text-slate-300 hover:text-white hover:border-sky-400/60 transition grid place-items-center">
                <RefreshCw className="w-4 h-4" />
              </button>
            </nav>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div key={activeTab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.24 }}>
          {activeTab === 'overview' && (
            <Overview
              setActiveTab={setActiveTab}
              poems={poems}
              sleepGoal={sleepGoal}
              sleepLogs={sleepLogs}
              tasks={tasks}
              notes={notes}
              dashboard={dashboard}
            />
          )}

          {activeTab === 'diwan' && <Panel><PoemDiwan poems={poems} setPoems={setPoems} /></Panel>}
          {activeTab === 'sleep' && <Panel><SleepManager sleepLogs={sleepLogs} setSleepLogs={setSleepLogs} sleepGoal={sleepGoal} setSleepGoal={setSleepGoal} /></Panel>}
          {activeTab === 'planner' && <Panel><DayPlanner tasks={tasks} setTasks={setTasks} notes={notes} setNotes={setNotes} /></Panel>}
          {activeTab === 'backup' && (
            <Panel>
              <DataBackupAndImport
                poems={poems}
                setPoems={setPoems}
                sleepLogs={sleepLogs}
                setSleepLogs={setSleepLogs}
                sleepGoal={sleepGoal}
                setSleepGoal={setSleepGoal}
                tasks={tasks}
                setTasks={setTasks}
                notes={notes}
                setNotes={setNotes}
              />
            </Panel>
          )}
        </motion.div>
      </main>

      <footer className="relative z-10 border-t border-white/10 py-6 text-center text-xs text-slate-500">
        Albasha Hwagees © {new Date().getFullYear()} — تنظيم عملي، كتابة واعية، ونوم محسوب.
      </footer>
    </div>
  );
}

function loadStored<T>(key: string, fallback: T): T {
  const saved = localStorage.getItem(key);
  if (!saved) return fallback;
  try {
    return JSON.parse(saved) as T;
  } catch {
    return fallback;
  }
}

function NavButton({ icon, label, active, onClick }: { icon: React.ReactNode; label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`h-10 px-3 rounded-xl text-xs font-black transition flex items-center gap-2 border ${active ? 'bg-white text-slate-950 border-white shadow-sm' : 'bg-white/5 text-slate-300 border-white/10 hover:border-sky-400/60 hover:text-white'}`}
    >
      {icon}
      {label}
    </button>
  );
}

function Panel({ children }: { children: React.ReactNode }) {
  return <div className="rounded-[2rem] bg-slate-50 p-3 sm:p-5 shadow-2xl shadow-black/20 border border-white/10">{children}</div>;
}

function Overview({ setActiveTab, poems, sleepLogs, sleepGoal, tasks, notes, dashboard }: {
  setActiveTab: (tab: TabKey) => void;
  poems: Poem[];
  sleepLogs: SleepLog[];
  sleepGoal: SleepScheduleGoal;
  tasks: Task[];
  notes: Note[];
  dashboard: {
    completed: number;
    active: number;
    avgSleep: string;
    avgQuality: string;
    nextHighTask?: Task;
    lastNote?: Note;
    completionRate: number;
  };
}) {
  return (
    <div className="space-y-6">
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 rounded-[2rem] bg-white p-7 sm:p-9 shadow-2xl shadow-black/20 border border-white/20 overflow-hidden relative">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(14,165,233,0.18),transparent_35%)]" />
          <div className="relative z-10">
            <span className="inline-flex items-center gap-2 rounded-full bg-sky-50 text-sky-700 border border-sky-100 px-3 py-1 text-xs font-black">
              <Target className="w-4 h-4" /> مركز قيادة اليوم
            </span>
            <h2 className="text-3xl sm:text-5xl font-black text-slate-950 mt-5 leading-tight">يومك لا يُترك للمزاج؛ يُدار بدقة.</h2>
            <p className="text-sm sm:text-base text-slate-600 leading-8 mt-5 max-w-2xl">
              هذه الواجهة تجمع النوم، المهام، الخواطر، والديوان في لوحة واحدة. الهدف أن ترى وضعك بسرعة، ثم تدخل إلى القسم المطلوب بدون تشتيت.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-8">
              <StatCard label="مهام نشطة" value={dashboard.active.toString()} />
              <StatCard label="إنجاز" value={`${dashboard.completionRate}%`} />
              <StatCard label="متوسط النوم" value={`${dashboard.avgSleep}س`} />
              <StatCard label="قصائد" value={poems.length.toString()} />
            </div>
          </div>
        </div>

        <div className="xl:col-span-5 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 gap-4">
          <ActionCard icon={<CheckCircle2 className="w-5 h-5" />} title="المهمة الأهم" text={dashboard.nextHighTask?.title || 'لا توجد مهمة حرجة الآن.'} button="افتح منظم اليوم" onClick={() => setActiveTab('planner')} />
          <ActionCard icon={<Moon className="w-5 h-5" />} title="هدف النوم" text={`من ${sleepGoal.bedtimeGoal} إلى ${sleepGoal.wakeGoal} · جودة ${dashboard.avgQuality}/5`} button="افتح إدارة النوم" onClick={() => setActiveTab('sleep')} />
          <ActionCard icon={<PenLine className="w-5 h-5" />} title="آخر خاطرة" text={dashboard.lastNote?.title || 'اكتب أول خاطرة اليوم.'} button="افتح اليوميات" onClick={() => setActiveTab('planner')} />
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <DeepLink title="الديوان" description="تنسيق القصائد، الصدر والعجز، التصنيفات، وحفظ النصوص الشعرية." icon={<BookOpen className="w-6 h-6" />} onClick={() => setActiveTab('diwan')} />
        <DeepLink title="النوم" description="حاسبة REM، تسجيل الليالي، العوامل المؤثرة، وقراءة الجودة." icon={<Moon className="w-6 h-6" />} onClick={() => setActiveTab('sleep')} />
        <DeepLink title="تنظيم اليوم" description="مهام، ساعات، خواطر، وملاحظات عملية قابلة للحفظ والنسخ." icon={<Calendar className="w-6 h-6" />} onClick={() => setActiveTab('planner')} />
      </section>

      <section className="rounded-[2rem] bg-white/95 border border-white/20 shadow-xl shadow-black/10 p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-black text-slate-950">قراءة سريعة للحالة</h3>
            <p className="text-sm text-slate-600 leading-7 mt-2">
              لديك {tasks.length} مهام، منها {dashboard.completed} مكتملة. يوجد {sleepLogs.length} سجل نوم محفوظ، و{notes.length} خاطرة أو ملاحظة، و{poems.length} نص شعري داخل الديوان.
            </p>
          </div>
          <button onClick={() => setActiveTab('backup')} className="rounded-2xl bg-slate-950 text-white px-5 py-3 text-sm font-bold hover:bg-slate-800 transition">إدارة النسخ الاحتياطي</button>
        </div>
      </section>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-slate-950 text-white p-4 border border-slate-800">
      <p className="text-[11px] text-slate-400 font-bold">{label}</p>
      <p className="text-2xl font-black mt-1">{value}</p>
    </div>
  );
}

function ActionCard({ icon, title, text, button, onClick }: { icon: React.ReactNode; title: string; text: string; button: string; onClick: () => void }) {
  return (
    <article className="rounded-3xl bg-white p-5 border border-white/20 shadow-xl shadow-black/10">
      <div className="flex items-center gap-3 text-slate-950">
        <div className="w-10 h-10 rounded-2xl bg-sky-50 text-sky-600 grid place-items-center">{icon}</div>
        <h3 className="font-black">{title}</h3>
      </div>
      <p className="text-sm text-slate-600 leading-7 mt-3 line-clamp-2">{text}</p>
      <button onClick={onClick} className="mt-4 text-xs font-black text-sky-700 hover:text-sky-900">{button}</button>
    </article>
  );
}

function DeepLink({ icon, title, description, onClick }: { icon: React.ReactNode; title: string; description: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="text-right rounded-3xl bg-white/95 p-6 border border-white/20 shadow-xl shadow-black/10 hover:-translate-y-1 transition">
      <div className="w-12 h-12 rounded-2xl bg-slate-950 text-sky-300 grid place-items-center mb-4">{icon}</div>
      <h3 className="text-lg font-black text-slate-950">{title}</h3>
      <p className="text-sm text-slate-600 leading-7 mt-2">{description}</p>
    </button>
  );
}
