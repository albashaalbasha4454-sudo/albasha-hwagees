import React, { useMemo, useState } from 'react';
import { SleepLog, SleepScheduleGoal } from '../types';
import { AlertCircle, CheckCircle2, Clock, Moon, Plus, ShieldCheck, Sparkles, Trash2, TrendingUp } from 'lucide-react';

interface SleepManagerProps {
  sleepLogs: SleepLog[];
  setSleepLogs: React.Dispatch<React.SetStateAction<SleepLog[]>>;
  sleepGoal: SleepScheduleGoal;
  setSleepGoal: (goal: SleepScheduleGoal) => void;
}

const FACTORS = [
  { id: 'caffeine', label: 'كافيين متأخر', negative: true },
  { id: 'screens', label: 'شاشات قبل النوم', negative: true },
  { id: 'overthinking', label: 'تفكير زائد', negative: true },
  { id: 'heavy_meal', label: 'عشاء ثقيل', negative: true },
  { id: 'reading', label: 'قراءة هادئة', negative: false },
  { id: 'exercise', label: 'مشي أو رياضة', negative: false },
  { id: 'dark_room', label: 'غرفة مظلمة وهادئة', negative: false },
];

const toMinutes = (time: string) => {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

const toTime = (total: number) => {
  const normalized = ((total % 1440) + 1440) % 1440;
  const h = Math.floor(normalized / 60).toString().padStart(2, '0');
  const m = (normalized % 60).toString().padStart(2, '0');
  return `${h}:${m}`;
};

const durationHours = (sleepTime: string, wakeTime: string) => {
  let diff = toMinutes(wakeTime) - toMinutes(sleepTime);
  if (diff <= 0) diff += 1440;
  return Number((diff / 60).toFixed(1));
};

export default function SleepManager({ sleepLogs, setSleepLogs, sleepGoal, setSleepGoal }: SleepManagerProps) {
  const [mode, setMode] = useState<'wake' | 'sleep'>('wake');
  const [targetWake, setTargetWake] = useState(sleepGoal.wakeGoal || '06:00');
  const [targetSleep, setTargetSleep] = useState(sleepGoal.bedtimeGoal || '22:30');
  const [logDate, setLogDate] = useState(new Date().toISOString().split('T')[0]);
  const [logSleepTime, setLogSleepTime] = useState(sleepGoal.bedtimeGoal || '22:30');
  const [logWakeTime, setLogWakeTime] = useState(sleepGoal.wakeGoal || '06:00');
  const [logQuality, setLogQuality] = useState(4);
  const [logFactors, setLogFactors] = useState<string[]>([]);
  const [logNotes, setLogNotes] = useState('');

  const stats = useMemo(() => {
    const total = sleepLogs.length;
    const avgDuration = total ? sleepLogs.reduce((sum, log) => sum + log.duration, 0) / total : 0;
    const avgQuality = total ? sleepLogs.reduce((sum, log) => sum + log.quality, 0) / total : 0;
    const goodFactors = sleepLogs.flatMap((log) => log.factors).filter((id) => FACTORS.find((f) => f.id === id && !f.negative)).length;
    const badFactors = sleepLogs.flatMap((log) => log.factors).filter((id) => FACTORS.find((f) => f.id === id && f.negative)).length;
    return {
      total,
      avgDuration: avgDuration.toFixed(1),
      avgQuality: avgQuality.toFixed(1),
      goodFactors,
      badFactors,
    };
  }, [sleepLogs]);

  const recommendations = useMemo(() => {
    const fallAsleep = 14;
    const cycles = [6, 5, 4, 3];
    if (mode === 'wake') {
      const wake = toMinutes(targetWake);
      return cycles.map((cycle) => ({
        time: toTime(wake - cycle * 90 - fallAsleep),
        cycle,
        label: cycle >= 5 ? 'ممتاز لصفاء الذهن' : 'مقبول عند ضغط اليوم',
      }));
    }
    const sleep = toMinutes(targetSleep) + fallAsleep;
    return cycles.reverse().map((cycle) => ({
      time: toTime(sleep + cycle * 90),
      cycle,
      label: cycle >= 5 ? 'استيقاظ متوازن' : 'خيار قصير',
    }));
  }, [mode, targetSleep, targetWake]);

  const toggleFactor = (id: string) => {
    setLogFactors((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  };

  const addLog = (event: React.FormEvent) => {
    event.preventDefault();
    const newLog: SleepLog = {
      id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2),
      date: logDate,
      sleepTime: logSleepTime,
      wakeTime: logWakeTime,
      duration: durationHours(logSleepTime, logWakeTime),
      quality: logQuality,
      factors: logFactors,
      notes: logNotes.trim(),
    };
    setSleepLogs([newLog, ...sleepLogs]);
    setLogNotes('');
    setLogFactors([]);
  };

  const deleteLog = (id: string) => {
    if (confirm('هل تريد حذف سجل هذه الليلة؟')) {
      setSleepLogs(sleepLogs.filter((log) => log.id !== id));
    }
  };

  const applyGoal = () => {
    setSleepGoal({ bedtimeGoal: targetSleep, wakeGoal: targetWake, remCyclesGoal: 5 });
    setLogSleepTime(targetSleep);
    setLogWakeTime(targetWake);
  };

  return (
    <section className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <div className="lg:col-span-2 rounded-3xl bg-slate-950 text-white p-6 border border-white/10 shadow-xl overflow-hidden relative">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(56,189,248,0.25),transparent_35%)]" />
          <div className="relative z-10">
            <p className="text-xs font-bold text-sky-300">منظومة المنام الدقيقة</p>
            <h2 className="text-2xl md:text-3xl font-black mt-2">نوم محسوب لا نوم عشوائي</h2>
            <p className="text-sm text-slate-300 leading-7 mt-3 max-w-2xl">
              الهدف هنا ليس تسجيل وقت النوم فقط، بل بناء قراءة واضحة لجودة الليلة، العوامل المؤثرة، وأفضل وقت للنوم أو الاستيقاظ حسب دورات REM.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
              <Metric label="سجل الليالي" value={stats.total.toString()} />
              <Metric label="متوسط النوم" value={`${stats.avgDuration} س`} />
              <Metric label="جودة النوم" value={`${stats.avgQuality}/5`} />
              <Metric label="الدورات" value={`${sleepGoal.remCyclesGoal}`} />
            </div>
          </div>
        </div>

        <div className="rounded-3xl bg-white p-5 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500 font-bold">العوامل المساعدة</p>
              <h3 className="text-3xl font-black text-emerald-600 mt-1">{stats.goodFactors}</h3>
            </div>
            <ShieldCheck className="w-8 h-8 text-emerald-500" />
          </div>
          <p className="text-xs text-slate-500 leading-6 mt-4">قراءة، رياضة، غرفة هادئة، أو عادات تساعد على نوم أعمق.</p>
        </div>

        <div className="rounded-3xl bg-white p-5 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500 font-bold">عوامل الإرباك</p>
              <h3 className="text-3xl font-black text-rose-600 mt-1">{stats.badFactors}</h3>
            </div>
            <AlertCircle className="w-8 h-8 text-rose-500" />
          </div>
          <p className="text-xs text-slate-500 leading-6 mt-4">كافيين، شاشات، تفكير زائد، أو عشاء ثقيل قبل النوم.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 rounded-3xl bg-white border border-slate-200 shadow-sm p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4 mb-5">
            <div>
              <h3 className="text-lg font-black text-slate-900 flex items-center gap-2"><Moon className="w-5 h-5 text-sky-500" /> حاسبة دورة النوم</h3>
              <p className="text-xs text-slate-500 mt-1">تضيف الحاسبة 14 دقيقة كزمن تقريبي للدخول في النوم.</p>
            </div>
            <div className="flex bg-slate-100 p-1 rounded-2xl text-xs font-bold">
              <button onClick={() => setMode('wake')} className={`px-4 py-2 rounded-xl ${mode === 'wake' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'}`}>أريد الاستيقاظ</button>
              <button onClick={() => setMode('sleep')} className={`px-4 py-2 rounded-xl ${mode === 'sleep' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'}`}>سأنام في وقت</button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
            <label className="block">
              <span className="text-xs font-bold text-slate-500">وقت النوم المستهدف</span>
              <input type="time" value={targetSleep} onChange={(e) => setTargetSleep(e.target.value)} className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 font-mono text-slate-900 outline-none focus:border-sky-400" />
            </label>
            <label className="block">
              <span className="text-xs font-bold text-slate-500">وقت الاستيقاظ المستهدف</span>
              <input type="time" value={targetWake} onChange={(e) => setTargetWake(e.target.value)} className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 font-mono text-slate-900 outline-none focus:border-sky-400" />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {recommendations.map((item) => (
              <button
                type="button"
                key={`${item.time}-${item.cycle}`}
                onClick={() => {
                  if (mode === 'wake') {
                    setLogSleepTime(item.time);
                    setLogWakeTime(targetWake);
                  } else {
                    setLogSleepTime(targetSleep);
                    setLogWakeTime(item.time);
                  }
                }}
                className="text-right rounded-2xl border border-slate-200 bg-slate-50 hover:bg-sky-50 hover:border-sky-300 p-4 transition"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="text-2xl font-black font-mono text-slate-900">{item.time}</span>
                  <span className="text-[11px] font-bold text-sky-700 bg-sky-100 px-2 py-1 rounded-full">{item.cycle} دورات</span>
                </div>
                <p className="text-xs text-slate-500 mt-2">{item.label}</p>
              </button>
            ))}
          </div>

          <button onClick={applyGoal} className="mt-5 w-full rounded-2xl bg-slate-950 text-white py-3 text-sm font-bold hover:bg-slate-800 transition">اعتماد هذه الخطة كهدف يومي</button>
        </div>

        <div className="xl:col-span-5 rounded-3xl bg-white border border-slate-200 shadow-sm p-6">
          <h3 className="text-lg font-black text-slate-900 flex items-center gap-2"><Plus className="w-5 h-5 text-sky-500" /> تسجيل ليلة جديدة</h3>
          <form onSubmit={addLog} className="space-y-4 mt-5">
            <div className="grid grid-cols-2 gap-3">
              <label><span className="text-xs font-bold text-slate-500">التاريخ</span><input type="date" value={logDate} onChange={(e) => setLogDate(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-sky-400" /></label>
              <label><span className="text-xs font-bold text-slate-500">الجودة</span><select value={logQuality} onChange={(e) => setLogQuality(Number(e.target.value))} className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-sky-400"><option value={5}>5 ممتاز</option><option value={4}>4 جيد</option><option value={3}>3 متوسط</option><option value={2}>2 ضعيف</option><option value={1}>1 سيئ</option></select></label>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label><span className="text-xs font-bold text-slate-500">وقت النوم</span><input type="time" value={logSleepTime} onChange={(e) => setLogSleepTime(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-mono outline-none focus:border-sky-400" /></label>
              <label><span className="text-xs font-bold text-slate-500">وقت الاستيقاظ</span><input type="time" value={logWakeTime} onChange={(e) => setLogWakeTime(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-mono outline-none focus:border-sky-400" /></label>
            </div>
            <div>
              <span className="text-xs font-bold text-slate-500">العوامل المؤثرة</span>
              <div className="flex flex-wrap gap-2 mt-2">
                {FACTORS.map((factor) => {
                  const selected = logFactors.includes(factor.id);
                  return <button type="button" key={factor.id} onClick={() => toggleFactor(factor.id)} className={`rounded-full border px-3 py-1 text-[11px] font-bold transition ${selected ? factor.negative ? 'bg-rose-50 border-rose-300 text-rose-700' : 'bg-emerald-50 border-emerald-300 text-emerald-700' : 'bg-slate-50 border-slate-200 text-slate-500'}`}>{factor.label}</button>;
                })}
              </div>
            </div>
            <label className="block"><span className="text-xs font-bold text-slate-500">ملاحظة الاستيقاظ</span><textarea value={logNotes} onChange={(e) => setLogNotes(e.target.value)} rows={3} placeholder="ما الذي أثر على نومك؟" className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-sky-400" /></label>
            <button type="submit" className="w-full rounded-2xl bg-sky-600 text-white py-3 text-sm font-bold hover:bg-sky-700 transition">حفظ السجل</button>
          </form>
        </div>
      </div>

      <div className="rounded-3xl bg-white border border-slate-200 shadow-sm p-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
          <h3 className="text-lg font-black text-slate-900 flex items-center gap-2"><Clock className="w-5 h-5 text-sky-500" /> سجل الليالي</h3>
          <span className="text-xs font-bold text-slate-400">{stats.total} ليلة محفوظة</span>
        </div>
        {sleepLogs.length === 0 ? (
          <div className="text-center py-12 text-sm text-slate-400">لا توجد سجلات نوم بعد.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {sleepLogs.map((log) => (
              <article key={log.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-black text-slate-900">{log.date}</p>
                    <p className="text-xs text-slate-500 mt-1">{log.sleepTime} → {log.wakeTime} · {log.duration} ساعة</p>
                  </div>
                  <button onClick={() => deleteLog(log.id)} className="text-rose-500 hover:text-rose-700"><Trash2 className="w-4 h-4" /></button>
                </div>
                <div className="flex items-center gap-1 mt-3 text-amber-500 text-xs">{Array.from({ length: 5 }).map((_, i) => <span key={i} className={i < log.quality ? 'opacity-100' : 'opacity-20'}>★</span>)}</div>
                {log.factors.length > 0 && <div className="flex flex-wrap gap-1.5 mt-3">{log.factors.map((id) => <span key={id} className="rounded-full bg-white border border-slate-200 px-2 py-1 text-[10px] font-bold text-slate-500">{FACTORS.find((f) => f.id === id)?.label || id}</span>)}</div>}
                {log.notes && <p className="text-xs leading-6 text-slate-600 mt-3 border-t border-slate-200 pt-3">{log.notes}</p>}
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
      <p className="text-[10px] text-slate-400 font-bold">{label}</p>
      <p className="text-xl font-black text-white mt-1">{value}</p>
    </div>
  );
}
