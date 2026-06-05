import React, { useState, useEffect } from 'react';
import { Poem, SleepLog, SleepScheduleGoal, Task, Note } from './types';
import PoemDiwan from './components/PoemDiwan';
import SleepManager from './components/SleepManager';
import DayPlanner from './components/DayPlanner';
import DataBackupAndImport from './components/DataBackupAndImport';
import { BookOpen, Moon, Calendar, HardDrive, Sparkles, RefreshCw } from 'lucide-react';
import { motion } from 'motion/react';

// Seeding standard classical data for premium user experience on first load
const SEED_POEMS: Poem[] = [
  {
    id: 'seed-poem-1',
    title: 'على قدر أهل العزم تأتي العزائمُ',
    description: 'من عيون الشعر العربي لأبي الطيب المتنبي يمدح فيها سيف الدولة البطل الحربي التاريخي.',
    category: 'فخر',
    poet: 'أبو الطيب المتنبي',
    meter: 'الطويل',
    rhyme: 'م',
    alignmentStyle: 'centered',
    fontFamily: 'Amiri',
    fontSize: 'xl',
    borderColor: 'border-amber-700/30',
    verses: [
      { id: 'v1', sadr: 'على قَدْرِ أهْلِ العَزْم تأتي العَزائِمُ', ajuz: 'وتأتي علَى قَدْرِ الكِرامِ المَكارِمُ', order: 1 },
      { id: 'v2', sadr: 'وتَعْظُمُ في عَينِ الصّغيرِ صغارُها', ajuz: 'وتَصْغُرُ في عَينِ العَظيمِ العَظائِمُ', order: 2 },
      { id: 'v3', sadr: 'يُكلّفُ سيفُ الدّوْلَةِ الجيشَ هَمّهُ', ajuz: 'وقَدْ عَجِزَتْ عنهُ الجُيوشُ الخَضارِمُ', order: 3 },
      { id: 'v4', sadr: 'هَلِ الحَدَثُ الحَمْراءُ تَعْرِفُ لَوْنَها', ajuz: 'وتَعْلَمُ أيُّ السَّاقِيَيْنِ الغَمائِمُ', order: 4 }
    ],
    createdAt: new Date().toISOString()
  }
];

const SEED_SLEEP_LOGS: SleepLog[] = [
  {
    id: 'seed-sleep-1',
    date: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0], // yesterday
    sleepTime: '22:30',
    wakeTime: '06:00',
    duration: 7.5,
    quality: 5,
    factors: ['reading', 'dark_room', 'exercise'],
    notes: 'استيقظت بنشاط وتأمل قل نظيره، وكتبت مطلع قصيدتي الجديدة.'
  },
  {
    id: 'seed-sleep-2',
    date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 2 days ago
    sleepTime: '23:15',
    wakeTime: '06:45',
    duration: 7.5,
    quality: 4,
    factors: ['caffeine', 'reading'],
    notes: 'أثر الكافيين المتأخر على سرعة استغراقي بالنوم، لكن الساعات كافية.'
  }
];

const DEFAULT_SLEEP_GOAL: SleepScheduleGoal = {
  bedtimeGoal: '22:30',
  wakeGoal: '06:00',
  remCyclesGoal: 5
};

const SEED_TASKS: Task[] = [
  {
    id: 'seed-task-1',
    title: 'تنظيم ديوان قصائد هذا الأسبوع وتنسيقها وتصدير النص',
    description: 'قراءة وتنظيم الهيكل التعبيري وصياغة صدر وعجز الأبيات المضافة حديثاً.',
    priority: 'high',
    status: 'todo',
    category: 'poems',
    dueDate: new Date().toISOString().split('T')[0],
    dueTime: '17:00'
  },
  {
    id: 'seed-task-2',
    title: 'تهيئة بيئة النوم وتجربة حاسبة دورات النوم (الـ REM)',
    description: 'إغلاق الشاشة قبل 14 دقيقة من موعد النوم المستهدف لاختبار مؤشر الاسترخاء.',
    priority: 'medium',
    status: 'completed',
    category: 'personal',
    dueDate: new Date().toISOString().split('T')[0],
    dueTime: '22:15'
  }
];

const SEED_NOTES: Note[] = [
  {
    id: 'seed-note-1',
    title: 'موازنة دورات المنام والخط الرشيق للقصيدة',
    content: 'يقول الشاعر الجاهلي أن صفاء النوم يفسح منابع البديهة. عندما حسبت مواقيت نومي بـ 5 دورات كاملة (7.5 ساعة) لاحظت ثبات دندنة الأوزان من بحور الشعر صباح اليوم التالي. ينبغي الاستمرار برياضة المشي وصياغة الأبيات عصراً.',
    category: 'تأملات',
    color: 'bg-amber-50 border-amber-305',
    updatedAt: new Date().toISOString()
  }
];

export default function App() {
  const [activeTab, setActiveTab] = useState<'diwan' | 'sleep' | 'planner' | 'backup'>('diwan');

  // Core Application Data states
  const [poems, setPoems] = useState<Poem[]>([]);
  const [sleepLogs, setSleepLogs] = useState<SleepLog[]>([]);
  const [sleepGoal, setSleepGoal] = useState<SleepScheduleGoal>(DEFAULT_SLEEP_GOAL);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);

  // Load state from localStorage on init
  useEffect(() => {
    const savedPoems = localStorage.getItem('diwan_and_sleep_poems');
    const savedSleepLogs = localStorage.getItem('diwan_and_sleep_logs');
    const savedSleepGoal = localStorage.getItem('diwan_and_sleep_goal');
    const savedTasks = localStorage.getItem('diwan_and_sleep_tasks');
    const savedNotes = localStorage.getItem('diwan_and_sleep_notes');

    if (savedPoems) {
      try { setPoems(JSON.parse(savedPoems)); } catch (e) { setPoems(SEED_POEMS); }
    } else {
      setPoems(SEED_POEMS);
    }

    if (savedSleepLogs) {
      try { setSleepLogs(JSON.parse(savedSleepLogs)); } catch (e) { setSleepLogs(SEED_SLEEP_LOGS); }
    } else {
      setSleepLogs(SEED_SLEEP_LOGS);
    }

    if (savedSleepGoal) {
      try { setSleepGoal(JSON.parse(savedSleepGoal)); } catch (e) { setSleepGoal(DEFAULT_SLEEP_GOAL); }
    } else {
      setSleepGoal(DEFAULT_SLEEP_GOAL);
    }

    if (savedTasks) {
      try { setTasks(JSON.parse(savedTasks)); } catch (e) { setTasks(SEED_TASKS); }
    } else {
      setTasks(SEED_TASKS);
    }

    if (savedNotes) {
      try { setNotes(JSON.parse(savedNotes)); } catch (e) { setNotes(SEED_NOTES); }
    } else {
      setNotes(SEED_NOTES);
    }
  }, []);

  // Save changes to localStorage
  useEffect(() => {
    if (poems.length > 0) {
      localStorage.setItem('diwan_and_sleep_poems', JSON.stringify(poems));
    }
  }, [poems]);

  useEffect(() => {
    if (sleepLogs.length > 0) {
      localStorage.setItem('diwan_and_sleep_logs', JSON.stringify(sleepLogs));
    }
  }, [sleepLogs]);

  useEffect(() => {
    localStorage.setItem('diwan_and_sleep_goal', JSON.stringify(sleepGoal));
  }, [sleepGoal]);

  useEffect(() => {
    if (tasks.length > 0) {
      localStorage.setItem('diwan_and_sleep_tasks', JSON.stringify(tasks));
    }
  }, [tasks]);

  useEffect(() => {
    if (notes.length > 0) {
      localStorage.setItem('diwan_and_sleep_notes', JSON.stringify(notes));
    }
  }, [notes]);

  const handleResetData = () => {
    if (confirm('تنبيه: هل ترغب حقاً في استعادة بذور البيانات النموذجية والتراجع عن جميع التغييرات الحالية؟ سيتم تفريغ التخزين المحلي كليّاً.')) {
      localStorage.clear();
      setPoems(SEED_POEMS);
      setSleepLogs(SEED_SLEEP_LOGS);
      setSleepGoal(DEFAULT_SLEEP_GOAL);
      setTasks(SEED_TASKS);
      setNotes(SEED_NOTES);
      window.location.reload();
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between" dir="rtl">
      
      {/* Dynamic Upper Crown Accent Border */}
      <div className="h-1.5 w-full bg-gradient-to-r from-slate-900 via-sky-400 to-slate-800" />

      {/* Primary Header Section */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            
            {/* Elegant Arabian Logo and Title line */}
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-sky-500/10 border border-sky-400/35 flex items-center justify-center text-sky-500 shadow-xs font-serif text-2xl font-black">
                ۞
              </div>
              <div>
                <h1 className="font-serif text-xl sm:text-2xl text-slate-800 font-bold tracking-tight">الدِّيوانُ والمَنَامُ</h1>
                <p className="text-[10px] text-slate-500 font-medium">مَقرُّكَ اليَوْمِيُّ لِنَظْمِ الشِّعْرِ وَالدِّرَاسَةِ وَتَنْسِيقِ الْيَوْمِ</p>
              </div>
            </div>

            {/* Premium Center Arabic Tabs Switcher */}
            <nav className="hidden md:flex gap-1.5 p-1 bg-slate-100 rounded-xl" id="nav-tabs-desktop">
              <button
                onClick={() => setActiveTab('diwan')}
                className={`flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'diwan' 
                    ? 'bg-slate-900 text-white shadow-sm' 
                    : 'text-slate-650 hover:bg-slate-50 hover:text-slate-850'
                }`}
              >
                <BookOpen className="w-4 h-4 text-sky-500" />
                ديوان القصائد
              </button>

              <button
                onClick={() => setActiveTab('sleep')}
                className={`flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'sleep' 
                    ? 'bg-slate-900 text-white shadow-sm' 
                    : 'text-slate-650 hover:bg-slate-50 hover:text-slate-850'
                }`}
              >
                <Moon className="w-4 h-4 text-sky-500" />
                تنسيق المنام
              </button>

              <button
                onClick={() => setActiveTab('planner')}
                className={`flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'planner' 
                    ? 'bg-slate-900 text-white shadow-sm' 
                    : 'text-slate-650 hover:bg-slate-50 hover:text-slate-850'
                }`}
              >
                <Calendar className="w-4 h-4 text-sky-500" />
                المفكرة وتنظيم اليوم
              </button>

              <button
                onClick={() => setActiveTab('backup')}
                className={`flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'backup' 
                    ? 'bg-slate-900 text-white shadow-sm' 
                    : 'text-slate-650 hover:bg-slate-50 hover:text-slate-850'
                }`}
              >
                <HardDrive className="w-4 h-4 text-sky-500" />
                استيراد وملفات الاحتياط
              </button>
            </nav>

            {/* Quick Actions / Reset system state */}
            <div className="flex items-center gap-2">
              <button
                onClick={handleResetData}
                title="استعادة البثور الافتراضية للديوان"
                className="p-2 border border-slate-200 hover:border-sky-400 bg-white hover:bg-sky-50/10 text-slate-500 hover:text-slate-850 rounded-xl transition shadow-xs"
              >
                <RefreshCw className="w-4.5 h-4.5" />
              </button>
              
              <div className="hidden sm:flex flex-col items-end text-left">
                <span className="text-[10px] text-slate-400 font-mono">التقويم الحالي</span>
                <span className="text-xs font-serif text-sky-600 font-bold">19 ذو الحجة 1447هـ</span>
              </div>
            </div>

          </div>
        </div>
      </header>

      {/* Mobile Sticky Tab Navigation bar */}
      <nav className="md:hidden grid grid-cols-4 gap-1 p-1.5 bg-white border-b border-slate-150 sticky top-20 z-20 shadow-xs" id="nav-tabs-mobile">
        <button
          onClick={() => setActiveTab('diwan')}
          className={`flex flex-col items-center justify-center py-2 rounded-lg text-[10px] font-bold transition ${
            activeTab === 'diwan' ? 'text-sky-600 bg-sky-50/80' : 'text-slate-500'
          }`}
        >
          <BookOpen className="w-4 h-4 mb-1 text-sky-500" />
          الديوان
        </button>

        <button
          onClick={() => setActiveTab('sleep')}
          className={`flex flex-col items-center justify-center py-2 rounded-lg text-[10px] font-bold transition ${
            activeTab === 'sleep' ? 'text-sky-600 bg-sky-50/80' : 'text-slate-500'
          }`}
        >
          <Moon className="w-4 h-4 mb-1 text-sky-500" />
          المنام
        </button>

        <button
          onClick={() => setActiveTab('planner')}
          className={`flex flex-col items-center justify-center py-2 rounded-lg text-[10px] font-bold transition ${
            activeTab === 'planner' ? 'text-sky-600 bg-sky-50/80' : 'text-slate-500'
          }`}
        >
          <Calendar className="w-4 h-4 mb-1 text-sky-500" />
          اليوميات
        </button>

        <button
          onClick={() => setActiveTab('backup')}
          className={`flex flex-col items-center justify-center py-2 rounded-lg text-[10px] font-bold transition ${
            activeTab === 'backup' ? 'text-sky-600 bg-sky-50/80' : 'text-slate-500'
          }`}
        >
          <HardDrive className="w-4 h-4 mb-1 text-sky-500" />
          الملفات
        </button>
      </nav>

      {/* Main Core Layout Body content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 z-10" id="main-content-area">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          className="h-full"
        >
          {activeTab === 'diwan' && (
            <PoemDiwan poems={poems} setPoems={setPoems} />
          )}

          {activeTab === 'sleep' && (
            <SleepManager
              sleepLogs={sleepLogs}
              setSleepLogs={setSleepLogs}
              sleepGoal={sleepGoal}
              setSleepGoal={setSleepGoal}
            />
          )}

          {activeTab === 'planner' && (
            <DayPlanner
              tasks={tasks}
              setTasks={setTasks}
              notes={notes}
              setNotes={setNotes}
            />
          )}

          {activeTab === 'backup' && (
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
          )}
        </motion.div>
      </main>

      {/* Traditional Ornate Footer block */}
      <footer className="bg-white border-t border-slate-200 py-6 mt-12 shrink-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="arabesque-divider mb-4">
            <span className="arabesque-flower">⚜  ۞  ⚜</span>
          </div>
          <p className="font-serif text-sm text-slate-700 leading-relaxed font-bold">
            "نَظْمُ الْيَوْمِ يُنِيرُ الْفِكْرَ، وَتَنْسِيقُ الْمَنَامِ يُجَلِّي الْبَيَانَ"
          </p>
          <p className="text-[10px] text-slate-400 mt-2 font-mono">
            الديوان والمنام © {new Date().getFullYear()} - منصة تدوين القصائد وإدارة الملفات واليوميات المتكاملة
          </p>
        </div>
      </footer>

    </div>
  );
}
