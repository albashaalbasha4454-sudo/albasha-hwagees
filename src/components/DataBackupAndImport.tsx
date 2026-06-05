import React, { useState, useRef } from 'react';
import { Poem, SleepLog, SleepScheduleGoal, Task, Note, BackupData, Verse } from '../types';
import { Download, Upload, FileText, AlertCircle, RefreshCw, FolderOpen, ShieldCheck, Check, Info } from 'lucide-react';

interface DataBackupAndImportProps {
  poems: Poem[];
  setPoems: React.Dispatch<React.SetStateAction<Poem[]>>;
  sleepLogs: SleepLog[];
  setSleepLogs: React.Dispatch<React.SetStateAction<SleepLog[]>>;
  sleepGoal: SleepScheduleGoal;
  setSleepGoal: (goal: SleepScheduleGoal) => void;
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  notes: Note[];
  setNotes: React.Dispatch<React.SetStateAction<Note[]>>;
}

export default function DataBackupAndImport({
  poems, setPoems,
  sleepLogs, setSleepLogs,
  sleepGoal, setSleepGoal,
  tasks, setTasks,
  notes, setNotes
}: DataBackupAndImportProps) {
  const [dragActive, setDragActive] = useState(false);
  const [importReport, setImportReport] = useState<string | null>(null);
  const [importStatus, setImportStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Download entire state as backup.json
  const handleExportBackup = () => {
    const backupObj: BackupData = {
      poems,
      sleepLogs,
      sleepGoal,
      tasks,
      notes
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backupObj, null, 2));
    const downloadAnchor = document.createElement('a');
    
    // File name with readable date
    const dateStr = new Date().toISOString().split('T')[0];
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `نسخة_احتياطية_الديوان_والمنام_${dateStr}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();

    setImportStatus('success');
    setImportReport('تم تصدير ملف النسخة الاحتياطية الشاملة لجميع بياناتك بنجاح! يمكنك الاحتفاظ به على جهازك لاسترجاعه لاحقاً.');
  };

  // Process uploaded/dropped file
  const processFile = (file: File) => {
    const reader = new FileReader();
    const isJson = file.name.endsWith('.json');
    const isTxt = file.name.endsWith('.txt');

    if (!isJson && !isTxt) {
      setImportStatus('error');
      setImportReport('صيغة الملف غير مدعومة! يرجى رفع ملف بصيغة .json للنسخ الاحتياطي، أو ملف .txt للقصائد النصية.');
      return;
    }

    reader.onload = (e) => {
      const content = e.target?.result as string;
      if (!content) return;

      if (isJson) {
        // Parse and restore comprehensive JSON data state
        try {
          const parsed: Partial<BackupData> = JSON.parse(content);
          
          let poemsAdded = 0;
          let sleepAdded = 0;
          let tasksAdded = 0;
          let notesAdded = 0;

          if (parsed.poems && Array.isArray(parsed.poems)) {
            setPoems(prev => {
              // Merging avoiding duplicates by ID
              const existingIds = new Set(prev.map(p => p.id));
              const newItems = parsed.poems!.filter(p => !existingIds.has(p.id));
              poemsAdded = newItems.length;
              return [...newItems, ...prev];
            });
          }

          if (parsed.sleepLogs && Array.isArray(parsed.sleepLogs)) {
            setSleepLogs(prev => {
              const existingIds = new Set(prev.map(l => l.id));
              const newItems = parsed.sleepLogs!.filter(l => !existingIds.has(l.id));
              sleepAdded = newItems.length;
              return [...newItems, ...prev];
            });
          }

          if (parsed.sleepGoal) {
            setSleepGoal(parsed.sleepGoal);
          }

          if (parsed.tasks && Array.isArray(parsed.tasks)) {
            setTasks(prev => {
              const existingIds = new Set(prev.map(t => t.id));
              const newItems = parsed.tasks!.filter(t => !existingIds.has(t.id));
              tasksAdded = newItems.length;
              return [...newItems, ...prev];
            });
          }

          if (parsed.notes && Array.isArray(parsed.notes)) {
            setNotes(prev => {
              const existingIds = new Set(prev.map(n => n.id));
              const newItems = parsed.notes!.filter(n => !existingIds.has(n.id));
              notesAdded = newItems.length;
              return [...newItems, ...prev];
            });
          }

          setImportStatus('success');
          setImportReport(`تم بنجاح استعادة البيانات من النسخة الاحتياطية المستوردة! تم دمج:
          - ${poemsAdded} قصيدة شعريّة جديدة.
          - ${sleepAdded} سجل منام إضافي.
          - ${tasksAdded} مهمة جديدة بجدولك اليومي.
          - ${notesAdded} خاطرة مدونة في المفكرة المعنونة.`);

        } catch (error) {
          setImportStatus('error');
          setImportReport('فشل في معالجة ملف النسخ الاحتياطي! تأكد من أن الملف بصيغة JSON صحيحة وغير تالفة.');
        }
      } else if (isTxt) {
        // Convert TXT poems automatically (صدر وعجز)
        try {
          const lines = content.split('\n').map(l => l.trim()).filter(l => l.length > 0);
          const parsedVerses: Verse[] = [];
          
          let titleCandidate = file.name.replace('.txt', '');
          let poemDescription = 'مستوردة من ملف خارجي كملف نصوص مستقل.';

          lines.forEach((line, i) => {
            // Split options: tab, double space, triple dots "...", or asterisks "*"
            let sadr = '';
            let ajuz = '';

            if (line.includes('...')) {
              const parts = line.split('...');
              sadr = parts[0]?.trim() || '';
              ajuz = parts[1]?.trim() || '';
            } else if (line.includes('\t')) {
              const parts = line.split('\t');
              sadr = parts[0]?.trim() || '';
              ajuz = parts[1]?.trim() || '';
            } else if (line.includes('   ')) {
              const parts = line.split('   ');
              sadr = parts[0]?.trim() || '';
              ajuz = parts[1]?.trim() || '';
            } else if (line.includes('*')) {
              const parts = line.split('*');
              sadr = parts[0]?.trim() || '';
              ajuz = parts[1]?.trim() || '';
            } else {
              // No separator: import as whole line sadr and empty ajuz
              sadr = line;
              ajuz = '(أكمل العجز)';
            }

            parsedVerses.push({
              id: Math.random().toString(36).substring(2, 9) + '-' + i,
              sadr,
              ajuz,
              order: i + 1
            });
          });

          if (parsedVerses.length === 0) {
            setImportStatus('error');
            setImportReport('الملف النصي المرفوع فارغ! يرجى التأكد من احتوائه على أبيات أو أسطر مكتوبة.');
            return;
          }

          const newlyImportedPoem: Poem = {
            id: Math.random().toString(36).substring(2, 9),
            title: titleCandidate,
            description: poemDescription,
            category: 'عام',
            poet: 'مجهول (مُستورد)',
            verses: parsedVerses,
            alignmentStyle: 'centered',
            fontFamily: 'Amiri',
            fontSize: 'lg',
            borderColor: 'border-amber-700/30',
            createdAt: new Date().toISOString()
          };

          setPoems([newlyImportedPoem, ...poems]);
          setImportStatus('success');
          setImportReport(`تم بنجاح استيراد الملف النصي وتحويله لقصيدة منسقة بنظام (الصدر والعجز) في الديوان!
          - اسم القصيدة المستوردة: "${titleCandidate}"
          - عدد الأبيات المنشأة: ${parsedVerses.length} بيت شعري.`);

        } catch (err) {
          setImportStatus('error');
          setImportReport('حدث خطأ أثناء قراءة وترتيب محتويات الملف النصي! يرجى مراجعة تنسيق أسطره.');
        }
      }
    };

    reader.readAsText(file);
  };

  // Drag handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  return (
    <div id="backup-and-import-root" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* 1. Downloader / Backup package Panel (5 columns) */}
      <div className="lg:col-span-5 bg-white border border-stone-200 rounded-2xl shadow-sm p-6 flex flex-col justify-between">
        <div>
          <h3 className="font-bold text-stone-800 text-base mb-1.5 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-700" />
            حفظ النسخ الاحتياطية الشاملة
          </h3>
          <p className="text-xs text-stone-500 mb-4 leading-relaxed font-sans">
            من الجيد دائماً ترحيل وحفظ بياناتك بشكل منتظم. يتيح لك الزر بالأسفل تنزيل ملف شامل بامتداد `.json` يجمع كل قصائد ديوانك، ويوميات نومك وسجل جودتها، بالإضافة لجدول أعمالك ومفكرة المهام وخاطراتك.
          </p>

          {/* Quick status information metrics of data to package */}
          <div className="bg-stone-50/50 border border-stone-150 rounded-xl p-4 mb-6 space-y-2.5 text-xs font-bold text-stone-700">
            <span className="block text-stone-400 text-[10px] pb-1.5 border-b border-stone-100 font-sans">محتويات النسخة المحزّمة حاليّاً:</span>
            <div className="flex justify-between">
              <span>أشعار وقصائد ديوانك:</span>
              <span className="text-amber-800 font-mono">{poems.length} قصيدة</span>
            </div>
            <div className="flex justify-between">
              <span>سجلات ليالي النوم المفصّلة:</span>
              <span className="text-emerald-800 font-mono">{sleepLogs.length} ليلة</span>
            </div>
            <div className="flex justify-between">
              <span>قائمة المهام والواجبات:</span>
              <span className="text-rose-800 font-mono">{tasks.length} مهمة مضافة</span>
            </div>
            <div className="flex justify-between">
              <span>الملاحظات والخوّاطر المحفوظة:</span>
              <span className="text-indigo-800 font-mono">{notes.length} مسودة وخاطرة</span>
            </div>
          </div>
        </div>

        <button
          onClick={handleExportBackup}
          className="w-full flex items-center justify-center gap-2 py-3 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold shadow-sm transition duration-200 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          تحميل وتصدير النسخة الاحتياطية (.json)
        </button>
      </div>

      {/* 2. Drag & Drop File Importer (7 columns) */}
      <div className="lg:col-span-7 bg-white border border-stone-200 rounded-2xl shadow-sm p-6 flex flex-col h-[400px] lg:h-auto justify-between">
        <div>
          <h3 className="font-bold text-stone-800 text-base mb-1.5 flex items-center gap-2">
            <Upload className="w-5 h-5 text-amber-700" />
            منصة استيراد ملفاتك المهمة
          </h3>
          <p className="text-xs text-stone-500 mb-4 leading-relaxed font-sans">
            اسحب وأفلت الملفات هنا أو انقر لتحديد نوع الملف. يمكنك رفع ملف `.json` تالف تم حذفه سابقاً لاستعادة البيانات بالكامل، أو رفع ملف نصوص `.txt` عادي يمثّل قصيدة وسيقوم نظامنا بتحليلها تلقائيّاً!
          </p>

          {/* Hidden File input */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".json,.txt"
            className="hidden"
          />

          {/* Upload Drop Zone area */}
          <div
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={triggerFileSelect}
            className={`flex-1 border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all h-48 ${
              dragActive 
                ? 'border-amber-500 bg-amber-50/30' 
                : 'border-stone-250 hover:border-amber-400 bg-stone-50/50 hover:bg-amber-50/10'
            }`}
          >
            <FolderOpen className={`w-10 h-10 mb-3 ${dragActive ? 'text-amber-600 animate-bounce' : 'text-stone-400'}`} />
            <p className="text-xs font-bold text-stone-800 mb-1">
              اسحب وأفلت ملف السجلات أو القصائد هنا
            </p>
            <p className="text-[10px] text-stone-400">
              يقبل ملفات النسخ الاحتياطي (.json) وملفات القصائد النصية (.txt)
            </p>
          </div>
        </div>

        {/* Report logs */}
        {importReport && (
          <div className={`mt-4 p-4 border rounded-xl flex items-start gap-2.5 text-xs ${
            importStatus === 'success' 
              ? 'bg-emerald-50 text-emerald-950 border-emerald-250' 
              : 'bg-red-50 text-red-950 border-red-200'
          }`}>
            {importStatus === 'success' ? (
              <Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
            )}
            <div className="whitespace-pre-wrap leading-relaxed font-semibold">
              {importReport}
            </div>
          </div>
        )}

      </div>

      {/* Guide details bottom banner */}
      <div className="lg:col-span-12 bg-amber-50/40 border border-amber-250 rounded-2xl p-5 flex items-start gap-3.5">
        <div className="p-2 bg-amber-100 rounded-xl text-amber-700 shrink-0">
          <Info className="w-5 h-5" />
        </div>
        <div className="text-right">
          <h4 className="font-bold text-stone-850 text-xs mb-1.5 font-sans">دليل صياغة ملفات القصائد (.txt) للاستيراد البرمجي التلقائي:</h4>
          <ul className="list-disc list-inside text-[11px] text-stone-605 space-y-1 pr-1 font-serif">
            <li>يفصل البرنامج تلقائيّاً شطري البيت الواحد بمرونة متناهية.</li>
            <li>للحصول على أفضل استيراد لقصائدك من الملف النصي، يرجى كتابة صدر البيت وعجزه في نفس السطر ووضع علامة فصل واضحة بينهما مثل: ثلاث نقاط متتالية (صدر البيت <strong className="text-amber-800">...</strong> عجز البيت)، أو علامة النجمة (صدر البيت <strong className="text-amber-800">*</strong> عجز البيت)، أو من خلال المسافات البعيدة (3 مسافات على الأقل).</li>
            <li>سيتم استيراد اسم الملف النصي كعنوان رسمي للقصيدة في ديوانك المحفوظ!</li>
          </ul>
        </div>
      </div>

    </div>
  );
}
