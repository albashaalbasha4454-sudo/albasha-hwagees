import React, { useState } from 'react';
import { Task, Note } from '../types';
import { Plus, Trash2, CheckCircle2, Clock, Calendar, CheckSquare, Tag, Bookmark, Edit, Search, Palette, Note as NoteIcon, Check, Copy, Download, Star } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface DayPlannerProps {
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  notes: Note[];
  setNotes: React.Dispatch<React.SetStateAction<Note[]>>;
}

const NOTE_COLORS = [
  { name: 'رملي غامق 🌱', bg: 'bg-amber-50 border-amber-302', text: 'text-amber-900' },
  { name: 'نعناعي هادئ 🌿', bg: 'bg-emerald-50 border-emerald-302', text: 'text-emerald-900' },
  { name: 'وردي ناعم 🌸', bg: 'bg-rose-50 border-rose-302', text: 'text-rose-900' },
  { name: 'أرجواني دافئ 🍇', bg: 'bg-purple-50 border-purple-302', text: 'text-purple-900' },
  { name: 'بحري صافي 🌊', bg: 'bg-sky-50 border-sky-302', text: 'text-sky-900' },
];

const HOURLY_TEMPLATES = [
  { time: '05:00', label: 'الاستيقاظ وصلاة الفجر' },
  { time: '06:00', label: 'كتابة وأفكار الصباح (دندنة ديوانك)' },
  { time: '07:00', label: 'تجهيز الفطور وبدء اليوم' },
  { time: '08:00', label: 'مهام العمل الأساسية' },
  { time: '10:00', label: 'مراجعة الخطط والمطالعة' },
  { time: '12:00', label: 'راحة وتأمل وصلاة الظهر' },
  { time: '13:00', label: 'المرحلة الثانية للعمل والملفات' },
  { time: '15:00', label: 'صلاة العصر والرياضة/المشي' },
  { time: '17:00', label: 'قراءة وكتابة قصايد لتصفية الذهن' },
  { time: '19:00', label: 'صلاة المغرب وجلوس مع العائلة' },
  { time: '21:00', label: 'العشاء وتصفية مهام الغد' },
  { time: '22:30', label: 'الاستعداد للنوم وإطفاء الشاشات' },
];

export default function DayPlanner({ tasks, setTasks, notes, setNotes }: DayPlannerProps) {
  const [plannerTab, setPlannerTab] = useState<'tasks' | 'notes' | 'day-hours'>('tasks');

  // Local state for hourly activities (saved in LocalStorage dynamically as a component state)
  const [hourlyActivities, setHourlyActivities] = useState<{ [time: string]: { label: string; done: boolean } }>(() => {
    const saved = localStorage.getItem('diwan_hourly_activities_log');
    if (saved) {
      try { return JSON.parse(saved); } catch(e) { }
    }
    // Default fallback
    const init: { [time: string]: { label: string; done: boolean } } = {};
    HOURLY_TEMPLATES.forEach(t => {
      init[t.time] = { label: t.label, done: false };
    });
    return init;
  });

  const saveHourlyActivities = (updated: typeof hourlyActivities) => {
    setHourlyActivities(updated);
    localStorage.setItem('diwan_hourly_activities_log', JSON.stringify(updated));
  };

  // Task form state
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskPriority, setTaskPriority] = useState<'high' | 'medium' | 'low'>('medium');
  const [taskCategory, setTaskCategory] = useState<'personal' | 'work' | 'poems' | 'other'>('personal');
  const [taskDate, setTaskDate] = useState(new Date().toISOString().split('T')[0]);
  const [taskTime, setTaskTime] = useState('09:00');

  // Notes form state
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [noteCategory, setNoteCategory] = useState('خواطر عامة');
  const [noteColor, setNoteColor] = useState(NOTE_COLORS[0].bg);
  const [noteSearch, setNoteSearch] = useState('');

  // Add Task
  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;

    const newTask: Task = {
      id: Math.random().toString(36).substring(2, 9),
      title: taskTitle,
      description: taskDesc,
      priority: taskPriority,
      status: 'todo',
      category: taskCategory,
      dueDate: taskDate,
      dueTime: taskTime
    };

    setTasks([newTask, ...tasks]);
    setTaskTitle('');
    setTaskDesc('');
  };

  // Toggle Task Status
  const handleToggleTask = (id: string) => {
    setTasks(tasks.map(t => {
      if (t.id === id) {
        const nextStatus = t.status === 'completed' ? 'todo' : 'completed';
        return { ...t, status: nextStatus };
      }
      return t;
    }));
  };

  // Delete Task
  const handleDeleteTask = (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  // Add Note
  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() && !noteContent.trim()) return;

    const newNote: Note = {
      id: Math.random().toString(36).substring(2, 9),
      title: noteTitle || 'ملاحظة دون عنوان',
      content: noteContent,
      category: noteCategory,
      color: noteColor,
      updatedAt: new Date().toISOString()
    };

    setNotes([newNote, ...notes]);
    setNoteTitle('');
    setNoteContent('');
  };

  // Delete Note
  const handleDeleteNote = (id: string) => {
    if (confirm('هل ترغب في حذف هذه الملاحظة نهائياً؟')) {
      setNotes(notes.filter(n => n.id !== id));
    }
  };

  // Edit Hourly Activity Label
  const handleUpdateHourlyLabel = (time: string, text: string) => {
    const updated = { ...hourlyActivities, [time]: { ...hourlyActivities[time], label: text } };
    saveHourlyActivities(updated);
  };

  // Toggle Hourly Checked state
  const handleToggleHourlyDone = (time: string) => {
    const updated = { ...hourlyActivities, [time]: { ...hourlyActivities[time], done: !hourlyActivities[time].done } };
    saveHourlyActivities(updated);
  };

  // Clear hourly schedule
  const handleResetHourly = () => {
    if (confirm('هل ترغب في تصفير جدول المهام اليومية والبدء من جديد بالخطة النموذجية؟')) {
      const init: typeof hourlyActivities = {};
      HOURLY_TEMPLATES.forEach(t => {
        init[t.time] = { label: t.label, done: false };
      });
      saveHourlyActivities(init);
    }
  };

  // Filter notes
  const filteredNotes = notes.filter(n => 
    n.title.toLowerCase().includes(noteSearch.toLowerCase()) || 
    n.content.toLowerCase().includes(noteSearch.toLowerCase()) ||
    n.category.toLowerCase().includes(noteSearch.toLowerCase())
  );

  return (
    <div id="day-planner-root" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* Sidebar selection tabs (3 columns) */}
      <div className="lg:col-span-3 bg-white rounded-2xl border border-stone-200/85 p-4 flex flex-col gap-4 h-fit">
        <h3 className="font-bold text-stone-850 text-sm pb-2.5 border-b border-stone-100 flex items-center gap-2">
          <Clock className="w-5 h-5 text-amber-700" />
          البوصلة والمنظم اليومي
        </h3>

        <div className="flex flex-col gap-1 text-sm font-bold">
          <button
            onClick={() => setPlannerTab('tasks')}
            className={`w-full text-right px-3.5 py-2.5 rounded-xl transition flex justify-between items-center ${
              plannerTab === 'tasks' 
                ? 'bg-amber-700 text-white shadow-sm' 
                : 'text-stone-600 hover:bg-stone-50'
            }`}
          >
            <span>جدول المهام اليومية</span>
            <span className={`text-[10px] px-2 py-0.5 rounded-full ${plannerTab === 'tasks' ? 'bg-amber-800 text-white' : 'bg-stone-100 text-stone-500'}`}>
              {tasks.filter(t => t.status !== 'completed').length} نشطة
            </span>
          </button>

          <button
            onClick={() => setPlannerTab('day-hours')}
            className={`w-full text-right px-3.5 py-2.5 rounded-xl transition flex justify-between items-center ${
              plannerTab === 'day-hours' 
                ? 'bg-amber-700 text-white shadow-sm' 
                : 'text-stone-600 hover:bg-stone-50'
            }`}
          >
            <span>تنظيم اليوم بالساعات</span>
            <span className={`text-[10px] px-2 py-0.5 rounded-full ${plannerTab === 'day-hours' ? 'bg-amber-800 text-white' : 'bg-stone-100 text-stone-500'}`}>
              {Object.values(hourlyActivities).filter(v => v.done).length}/{Object.keys(hourlyActivities).length} منجز
            </span>
          </button>

          <button
            onClick={() => setPlannerTab('notes')}
            className={`w-full text-right px-3.5 py-2.5 rounded-xl transition flex justify-between items-center ${
              plannerTab === 'notes' 
                ? 'bg-amber-700 text-white shadow-sm' 
                : 'text-stone-600 hover:bg-stone-50'
            }`}
          >
            <span>مفكرة الخواطر واليوميات</span>
            <span className={`text-[10px] px-2 py-0.5 rounded-full ${plannerTab === 'notes' ? 'bg-amber-800 text-white' : 'bg-stone-100 text-stone-500'}`}>
              {notes.length}
            </span>
          </button>
        </div>

        <div className="p-3.5 bg-amber-50/50 border border-amber-200/50 rounded-xl mt-4">
          <h4 className="text-xs font-bold text-amber-900 mb-1 flex items-center gap-1">
            <Star className="w-3.5 h-3.5 text-amber-600 fill-amber-600" />
            حكمة الترتيب واليوم الحكيم
          </h4>
          <p className="text-[10.5px] text-stone-600 leading-relaxed font-serif">
            "من مأثور الحكماء أن تنظيم الوقت يطلق العنان للبيان، وبقدر تدبيرك ليومك ينبسط ديوانك للخواطر والقوافي العذبة."
          </p>
        </div>
      </div>

      {/* Main Workspace (9 columns) */}
      <div className="lg:col-span-9">
        
        {/* 1. Tasks Management tab */}
        {plannerTab === 'tasks' && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            
            {/* Form Column */}
            <div className="md:col-span-5 bg-white border border-stone-200 rounded-2xl shadow-sm p-5 self-start">
              <h4 className="font-bold text-stone-800 text-sm mb-3 pb-2 border-b border-stone-100">إضافة مهمة جديدة</h4>
              <form onSubmit={handleAddTask} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-stone-500 mb-1">عنوان المهمة *</label>
                  <input
                    type="text"
                    required
                    value={taskTitle}
                    onChange={(e) => setTaskTitle(e.target.value)}
                    placeholder="مثال: مراجعة دندنة أبيات المعلقة"
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-lg text-xs focus:outline-none focus:border-amber-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-500 mb-1">وصف أو تفاصيل إضافية</label>
                  <textarea
                    value={taskDesc}
                    onChange={(e) => setTaskDesc(e.target.value)}
                    placeholder="تفاصيل تساعد على الإنجاز السريع..."
                    rows={2}
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-lg text-xs focus:outline-none focus:border-amber-500 focus:bg-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-stone-500 mb-1">المستوى والأهمية</label>
                    <select
                      value={taskPriority}
                      onChange={(e: any) => setTaskPriority(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-stone-50 border border-stone-200 rounded-lg text-xs focus:outline-none focus:border-amber-500 focus:bg-white font-bold text-stone-700"
                    >
                      <option value="high">عاجلة / قصوى 🔴</option>
                      <option value="medium">متوسطة الأهمية 🟡</option>
                      <option value="low">عادية / لاحقاً 🟢</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-500 mb-1">تصنيف المهمة</label>
                    <select
                      value={taskCategory}
                      onChange={(e: any) => setTaskCategory(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-stone-50 border border-stone-200 rounded-lg text-xs focus:outline-none focus:border-amber-500 focus:bg-white"
                    >
                      <option value="personal">خاص وشخصي</option>
                      <option value="work">العمل والمسؤوليات</option>
                      <option value="poems">ديوان الشعر والأبيات</option>
                      <option value="other">أعمال أخرى</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-stone-500 mb-1">تاريخ الاستحقاق</label>
                    <input
                      type="date"
                      value={taskDate}
                      onChange={(e) => setTaskDate(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-stone-50 border border-stone-200 rounded-lg text-xs focus:outline-none focus:border-amber-500 focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-500 mb-1">وقت التنفيذ</label>
                    <input
                      type="time"
                      value={taskTime}
                      onChange={(e) => setTaskTime(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-stone-50 border border-stone-200 rounded-lg text-xs focus:outline-none focus:border-amber-500 focus:bg-white"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2 bg-amber-700 hover:bg-amber-800 text-white rounded-lg text-xs font-bold shadow-sm transition cursor-pointer"
                >
                  حفظ المهمة في الجدول
                </button>
              </form>
            </div>

            {/* List Column */}
            <div className="md:col-span-7 bg-white border border-stone-200 rounded-2xl shadow-sm p-5 flex flex-col justify-between min-h-[480px]">
              <div>
                <h4 className="font-bold text-stone-850 text-sm mb-3 pb-2 border-b border-stone-100 flex items-center justify-between">
                  <span>قائمة المهام وحالتها</span>
                  <span className="text-xs text-stone-400 font-medium">مرتبة حسب الأهمية القصوى</span>
                </h4>

                <div className="space-y-2.5 max-h-[400px] overflow-y-auto pr-1">
                  {tasks.length === 0 ? (
                    <div className="text-center py-16 text-stone-400 text-xs">
                      <CheckSquare className="w-10 h-10 mx-auto opacity-20 mb-2" />
                      لا توجد مهام مسجلة حتى الآن.
                    </div>
                  ) : (
                    // Sort tasks: high first, then medium, then low. Active tasks first, then completed.
                    [...tasks]
                      .sort((a,b) => {
                        const score = { high: 3, medium: 2, low: 1 };
                        return score[b.priority] - score[a.priority];
                      })
                      .sort((a, b) => (a.status === 'completed' ? 1 : -1))
                      .map(task => (
                        <div 
                          key={task.id} 
                          className={`p-3 rounded-xl border flex items-start gap-3 transition-colors ${
                            task.status === 'completed' 
                              ? 'bg-stone-50/70 border-stone-150 opacity-60' 
                              : 'bg-white border-stone-200 hover:border-amber-300'
                          }`}
                        >
                          <button
                            onClick={() => handleToggleTask(task.id)}
                            className="p-0.5 rounded-full text-stone-400 hover:text-amber-700 transition-colors mt-0.5"
                          >
                            <CheckCircle2 className={`w-5 h-5 ${task.status === 'completed' ? 'text-emerald-600 fill-emerald-50' : 'text-stone-300'}`} />
                          </button>

                          <div className="flex-1 text-right">
                            <h5 className={`text-xs font-bold text-stone-800 ${task.status === 'completed' ? 'line-through text-stone-450' : ''}`}>
                              {task.title}
                            </h5>
                            {task.description && (
                              <p className="text-[11px] text-stone-450 mt-1">{task.description}</p>
                            )}

                            {/* Tags meta info */}
                            <div className="flex flex-wrap gap-1.5 mt-2 text-[10px] font-bold">
                              {task.priority === 'high' && (
                                <span className="bg-red-50 text-red-700 border border-red-200 px-2 py-0.2 rounded-md">عاجل جداً 🔥</span>
                              )}
                              {task.priority === 'medium' && (
                                <span className="bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.2 rounded-md">أهمية متوسطة</span>
                              )}
                              {task.priority === 'low' && (
                                <span className="bg-emerald-50 text-emerald-800 border border-emerald-100 px-2 py-0.2 rounded-md">عادية / لاحقاً</span>
                              )}

                              <span className="bg-stone-100 text-stone-605 px-2 py-0.2 rounded-md">
                                {task.category === 'poems' ? '📖 ديوان الشعر' : task.category === 'work' ? '💼 العمل' : '👥 شخصي'}
                              </span>

                              {(task.dueDate || task.dueTime) && (
                                <span className="text-stone-400 flex items-center gap-0.5 ml-auto font-mono">
                                  <Clock className="w-3 h-3" />
                                  {task.dueDate} {task.dueTime ? `@ ${task.dueTime}` : ''}
                                </span>
                              )}
                            </div>
                          </div>

                          <button
                            onClick={() => handleDeleteTask(task.id)}
                            className="p-1 text-stone-400 hover:text-red-500 rounded hover:bg-stone-50 transition"
                            title="حذف هذه المهمة"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))
                  )}
                </div>
              </div>

              {/* Progress counter */}
              <div className="mt-4 pt-3 border-t border-stone-100 text-xs text-stone-500 flex justify-between items-center bg-stone-50 px-3 py-2 rounded-xl">
                <span>تكتمل المهام وتصفى القلوب!</span>
                <span className="font-bold text-stone-800">
                  تم إنجاز {tasks.filter(t => t.status === 'completed').length} من أصل {tasks.length} مهام مضافة
                </span>
              </div>
            </div>

          </div>
        )}

        {/* 2. Daily Hourly Timeline scheduler tab */}
        {plannerTab === 'day-hours' && (
          <div className="bg-white border border-stone-200 rounded-2xl shadow-sm p-5 md:p-6">
            <div className="flex justify-between items-center mb-4 pb-2 border-b border-stone-100">
              <div>
                <h4 className="font-bold text-stone-800 text-sm">مخطط الساعات والتدبير الميقاتي لليوم</h4>
                <p className="text-xs text-stone-400 mt-0.5">اكتب ودير خطتك لليوم ساعة بساعة بمرونة تامة للوصول إلى أعلى إنتاجية.</p>
              </div>
              <button
                type="button"
                onClick={handleResetHourly}
                className="px-3 py-1.5 border border-stone-200 hover:bg-stone-50 hover:border-amber-400 text-stone-700 text-xs font-bold rounded-lg transition"
              >
                إعادة ضبط الخطة الافتراضية
              </button>
            </div>

            <div className="divide-y divide-stone-100 max-h-[550px] overflow-y-auto pr-2">
              {Object.entries(hourlyActivities)
                .sort((a,b) => a[0].localeCompare(b[0]))
                .map(([time, val]) => (
                  <div key={time} className={`py-4 flex gap-4 items-center transition ${val.done ? 'bg-stone-50/40 opacity-70' : ''}`}>
                    
                    {/* Time badge */}
                    <div className="w-16 md:w-20 font-mono text-center shrink-0">
                      <span className="text-xs font-black bg-stone-100 text-stone-700 px-2.5 py-1 rounded-lg border border-stone-200/50 shadow-xs tracking-wider">
                        {time}
                      </span>
                    </div>

                    {/* Accomplish checkbox toggle */}
                    <button
                      onClick={() => handleToggleHourlyDone(time)}
                      className={`p-1 rounded-md transition ${val.done ? 'text-emerald-700 hover:text-emerald-800' : 'text-stone-300 hover:text-stone-500'}`}
                      title={val.done ? "تراجع" : "اكتمل"}
                    >
                      <CheckCircle2 className={`w-5.5 h-5.5 ${val.done ? 'fill-emerald-50 text-emerald-600' : ''}`} />
                    </button>

                    {/* Inline Content Edit input value */}
                    <div className="flex-1">
                      <input
                        type="text"
                        value={val.label}
                        onChange={(e) => handleUpdateHourlyLabel(time, e.target.value)}
                        placeholder="ماذا يشتمل هذا الوقت من مهام؟"
                        className={`w-full py-1 px-2.5 bg-transparent border-b border-transparent hover:border-stone-200 focus:border-amber-400 focus:bg-amber-50/20 text-xs font-sans text-stone-850 focus:outline-none transition ${val.done ? 'line-through text-stone-450' : 'font-semibold'}`}
                      />
                    </div>

                    {/* Quick suggestion hint picker */}
                    <div className="hidden md:block">
                      <select
                        onChange={(e) => handleUpdateHourlyLabel(time, e.target.value)}
                        value=""
                        className="text-[10px] bg-stone-50 border border-stone-200 rounded px-1.5 py-0.5 text-stone-550 focus:outline-none hover:bg-stone-100 transition"
                      >
                        <option value="" disabled>اقتراحات 💡</option>
                        <option value="قراءة ومطالعة ومكث على الكتب والمخطوطات 📖">مطالعة شعرية</option>
                        <option value="استحضار فكرة لقصيدة جديدة والتدوين في الديوان 🖊️">دندنة جديدة</option>
                        <option value="جلسة هادئة لتأمل النفس وصياغة أفكار الأمس 🕯️">تأمل هادئ</option>
                        <option value="إدارة واستيراد ملفات العمل ومتابعة الرسائل 💻">فرز ملفات</option>
                        <option value="نوم عميق ومريح واستعداد للمنام السلس 🌒">الذهاب للنوم</option>
                      </select>
                    </div>

                  </div>
                ))}
            </div>
            
            <div className="mt-5 text-[11px] text-stone-400 border-t border-stone-100 pt-3 flex justify-between items-center">
              <span>جميع إدخالات خطتك بالساعات يتم حفظها تلقائيّاً في متصفحك بشكل فوري وآمن.</span>
              <span className="font-bold underline text-stone-500">منظم موازنة اليوميات</span>
            </div>
          </div>
        )}

        {/* 3. Color coded Notes and Diaries tab */}
        {plannerTab === 'notes' && (
          <div className="space-y-6">
            
            {/* Form */}
            <div className="bg-white border border-stone-200 rounded-2xl shadow-sm p-5 md:p-6">
              <h4 className="font-bold text-stone-800 text-sm mb-3">تدوين خاطرة أو تدوينة رشيقة</h4>
              <form onSubmit={handleAddNote} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-500 mb-1">عنوان الملاحظة/الخاطرة</label>
                    <input
                      type="text"
                      value={noteTitle}
                      onChange={(e) => setNoteTitle(e.target.value)}
                      placeholder="عنوان يعبر عن مضمون الفكرة..."
                      className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-lg text-xs focus:outline-none focus:border-amber-500 focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-500 mb-1">التبويب</label>
                    <input
                      type="text"
                      value={noteCategory}
                      onChange={(e) => setNoteCategory(e.target.value)}
                      placeholder="مثال: مسودة قصيدة، يوميات، أفكار الصباح"
                      className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-lg text-xs focus:outline-none focus:border-amber-500 focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-500 mb-1">محتوى تفاصيل الخاطرة / التدوين المسود *</label>
                  <textarea
                    required
                    value={noteContent}
                    onChange={(e) => setNoteContent(e.target.value)}
                    placeholder="ابدأ بالكتابة هنا بطلاقة تامة، يمكنك صياغة أبيات كمسودة، أو حفظ أفكار ليلتك..."
                    rows={4}
                    className="w-full px-3 py-2.5 bg-stone-50 border border-stone-200 rounded-lg text-xs focus:outline-none focus:border-amber-500 focus:bg-white leading-relaxed font-serif"
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                  {/* Select Theme Color */}
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-stone-500 font-bold">لون خلفية كارت الخاطرة:</span>
                    <div className="flex gap-1.5">
                      {NOTE_COLORS.map(col => (
                        <button
                          type="button"
                          key={col.bg}
                          onClick={() => setNoteColor(col.bg)}
                          className={`w-6 h-6 rounded-full border transition-transform ${col.bg} ${noteColor === col.bg ? 'scale-125 border-amber-550 ring-2 ring-amber-200' : 'border-stone-300'}`}
                          title={col.name}
                        />
                      ))}
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="px-4 py-2 bg-amber-700 hover:bg-amber-800 text-white text-xs font-bold rounded-lg transition shadow-sm cursor-pointer"
                  >
                    حفظ الخاطرة لليوميات
                  </button>
                </div>
              </form>
            </div>

            {/* List and Search */}
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <h4 className="font-bold text-stone-800 text-sm">مستودع الملاحظات واليوميات السابقة</h4>
                
                {/* Search notes */}
                <div className="relative w-full sm:w-64">
                  <input
                    type="text"
                    placeholder="ابحث في فكر أو يومية..."
                    value={noteSearch}
                    onChange={(e) => setNoteSearch(e.target.value)}
                    className="w-full pl-8 pr-3 py-1.5 bg-white border border-stone-200 rounded-lg text-xs focus:outline-none focus:border-amber-500 focus:bg-white"
                  />
                  <Search className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-2.25" />
                </div>
              </div>

              {filteredNotes.length === 0 ? (
                <div className="bg-white border border-stone-200 rounded-2xl py-12 text-center text-stone-400 text-xs shadow-sm">
                  لا توجد خواطر مطابقة للبحث أو الملاحظة مضافة بعد.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredNotes.map(note => (
                    <div key={note.id} className={`p-5 rounded-2xl border flex flex-col justify-between shadow-xs transition-transform hover:scale-[1.01] ${note.color}`}>
                      <div>
                        {/* Note header metadata */}
                        <div className="flex justify-between items-start mb-2.5">
                          <span className="text-[10px] bg-stone-900/5 text-stone-700 px-2 py-0.5 rounded-full font-bold">
                            #{note.category}
                          </span>
                          <span className="text-[10px] text-stone-500 font-mono">
                            {new Date(note.updatedAt).toLocaleDateString('ar-EG')}
                          </span>
                        </div>

                        <h5 className="font-bold text-sm text-stone-900 pb-1.5 border-b border-black/5 mb-3 leading-relaxed">
                          {note.title}
                        </h5>

                        <p className="text-xs text-stone-800 whitespace-pre-wrap leading-relaxed font-serif">
                          {note.content}
                        </p>
                      </div>

                      {/* Footer Actions */}
                      <div className="mt-5 pt-3 border-t border-black/5 flex justify-end gap-2 text-xs font-bold text-stone-600">
                        {/* Copy button */}
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(`${note.title}\n----------------\n${note.content}`);
                            alert('تم نسخ محتوى الخاطرة إلى الحافظة بنجاح!');
                          }}
                          className="p-1 hover:bg-black/5 rounded text-stone-600"
                          title="نسخ النص"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>

                        {/* Download button */}
                        <button
                          onClick={() => {
                            const blob = new Blob([`${note.title}\n\n${note.content}`], { type: 'text/plain;charset=utf-8' });
                            const url = URL.createObjectURL(blob);
                            const link = document.createElement('a');
                            link.href = url;
                            link.download = `${note.title || 'khatera'}.txt`;
                            link.click();
                            URL.revokeObjectURL(url);
                          }}
                          className="p-1 hover:bg-black/5 rounded text-stone-600"
                          title="تحميل كملف نصي"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => handleDeleteNote(note.id)}
                          className="p-1 hover:bg-red-50 text-red-650 rounded"
                          title="حذف الخاطرة"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        )}

      </div>

    </div>
  );
}
