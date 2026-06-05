import React, { useState } from 'react';
import { Poem, Verse } from '../types';
import { Plus, Trash2, ArrowUpDown, ArrowUp, ArrowDown, Sparkles, BookOpen, Search, Eye, Edit3, Check, Settings, X, Share2, CornerDownLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface PoemDiwanProps {
  poems: Poem[];
  setPoems: React.Dispatch<React.SetStateAction<Poem[]>>;
}

const POETIC_METERS = [
  'الطويل', 'البسيط', 'الكامل', 'الوافر', 'الخفيف', 'الرجز', 
  'الرمل', 'السريع', 'المتقارب', 'المتدارك', 'المديد', 'الهزج', 
  'المنسرح', 'المضارع', 'المقتضب', 'المجتث', 'شعر حر / تفعيلة'
];

const POEM_CATEGORIES = [
  'غزل', 'فخر', 'مديح', 'رثاء', 'حكمة', 'وطني', 'فلسفي', 'وجداني', 'اجتماعي', 'آخر'
];

const ORNAMENTS = ['۞', '✦', '❦', '✿', '❊', '⚜', '❋', '◈', '×'];

export default function PoemDiwan({ poems, setPoems }: PoemDiwanProps) {
  const [activeTab, setActiveTab] = useState<'list' | 'create' | 'edit'>('list');
  const [selectedPoem, setSelectedPoem] = useState<Poem | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchVerseQuery, setSearchVerseQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showShareModal, setShowShareModal] = useState<boolean>(false);

  // Form State
  const [poemId, setPoemId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(POEM_CATEGORIES[0]);
  const [poet, setPoet] = useState('');
  const [meter, setMeter] = useState('');
  const [rhyme, setRhyme] = useState('');
  const [verses, setVerses] = useState<Verse[]>([
    { id: '1', sadr: '', ajuz: '', order: 1 }
  ]);
  const [alignmentStyle, setAlignmentStyle] = useState<'centered' | 'justified' | 'spread'>('centered');
  const [fontFamily, setFontFamily] = useState<'Amiri' | 'Cairo' | 'Tajawal'>('Amiri');
  const [fontSize, setFontSize] = useState<'sm' | 'md' | 'lg' | 'xl'>('lg');
  const [borderColor, setBorderColor] = useState('border-amber-700/30');
  const [selectedOrnament, setSelectedOrnament] = useState('۞');

  // Open Form for Create
  const handleOpenCreate = () => {
    setPoemId('');
    setTitle('');
    setDescription('');
    setCategory(POEM_CATEGORIES[0]);
    setPoet('الكاتب');
    setMeter('');
    setRhyme('');
    setVerses([{ id: '1', sadr: '', ajuz: '', order: 1 }]);
    setAlignmentStyle('centered');
    setFontFamily('Amiri');
    setFontSize('lg');
    setBorderColor('border-amber-700/30');
    setActiveTab('create');
  };

  // Open Form for Edit
  const handleOpenEdit = (poem: Poem) => {
    setPoemId(poem.id);
    setTitle(poem.title);
    setDescription(poem.description || '');
    setCategory(poem.category);
    setPoet(poem.poet || '');
    setMeter(poem.meter || '');
    setRhyme(poem.rhyme || '');
    setVerses([...poem.verses].sort((a,b) => a.order - b.order));
    setAlignmentStyle(poem.alignmentStyle);
    setFontFamily(poem.fontFamily);
    setFontSize(poem.fontSize);
    setBorderColor(poem.borderColor || 'border-amber-700/30');
    setActiveTab('edit');
  };

  // Add a new empty verse line
  const handleAddVerse = () => {
    const nextOrder = verses.length > 0 ? Math.max(...verses.map(v => v.order)) + 1 : 1;
    const newVerse: Verse = {
      id: Math.random().toString(36).substring(2, 9),
      sadr: '',
      ajuz: '',
      order: nextOrder
    };
    setVerses([...verses, newVerse]);
  };

  // Quick Keydown on second hemistich adds a new verse
  const handleAjuzKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      // Add verse if we are on the last verse
      if (index === verses.length - 1) {
        handleAddVerse();
        setTimeout(() => {
          const nextIndex = index + 1;
          const nextInput = document.getElementById(`sadr-${nextIndex}`);
          if (nextInput) nextInput.focus();
        }, 50);
      } else {
        const nextInput = document.getElementById(`sadr-${index + 1}`);
        if (nextInput) nextInput.focus();
      }
    }
  };

  // Update specific verse field
  const handleUpdateVerse = (id: string, field: 'sadr' | 'ajuz', value: string) => {
    setVerses(
      verses.map(v => (v.id === id ? { ...v, [field]: value } : v))
    );
  };

  // Delete Verse
  const handleDeleteVerse = (id: string) => {
    if (verses.length <= 1) return;
    const filteredVerses = verses.filter(v => v.id !== id);
    // Re-offset orders
    const updated = filteredVerses.map((v, i) => ({ ...v, order: i + 1 }));
    setVerses(updated);
  };

  // Shift Verse Order Up
  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    const newVerses = [...verses];
    const temp = newVerses[index];
    newVerses[index] = newVerses[index - 1];
    newVerses[index - 1] = temp;
    
    // Re-order
    const updated = newVerses.map((v, i) => ({ ...v, order: i + 1 }));
    setVerses(updated);
  };

  // Shift Verse Order Down
  const handleMoveDown = (index: number) => {
    if (index === verses.length - 1) return;
    const newVerses = [...verses];
    const temp = newVerses[index];
    newVerses[index] = newVerses[index + 1];
    newVerses[index + 1] = temp;

    // Re-order
    const updated = newVerses.map((v, i) => ({ ...v, order: i + 1 }));
    setVerses(updated);
  };

  // Save Poem
  const handleSavePoem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    // Filter out blank verses
    const validVerses = verses.filter(v => v.sadr.trim() || v.ajuz.trim());
    if (validVerses.length === 0) {
      validVerses.push({ id: '1', sadr: 'بيت مفرغ', ajuz: 'شطر مفرغ', order: 1 });
    }

    const poemData: Poem = {
      id: poemId || Math.random().toString(36).substring(2, 9),
      title,
      description,
      category,
      poet: poet || 'الكاتب',
      meter,
      rhyme,
      verses: validVerses,
      alignmentStyle,
      fontFamily,
      fontSize,
      borderColor,
      createdAt: new Date().toISOString()
    };

    if (activeTab === 'create') {
      setPoems([poemData, ...poems]);
    } else {
      setPoems(poems.map(p => (p.id === poemId ? poemData : p)));
    }

    setSelectedPoem(poemData);
    setActiveTab('list');
  };

  // Delete Entire Poem
  const handleDeletePoem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('هل أنت متأكد من رغبتك في حذف هذه القصيدة نهائياً؟')) {
      const updated = poems.filter(p => p.id !== id);
      setPoems(updated);
      if (selectedPoem?.id === id) {
        setSelectedPoem(updated[0] || null);
      }
    }
  };

  // Filter poems
  const filteredPoems = poems.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
      (p.description && p.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (p.poet && p.poet.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  // Global search through all verses of all poems
  const searchVersesResults = () => {
    if (!searchVerseQuery.trim()) return [];
    
    const results: { poemTitle: string; poemId: string; sadr: string; ajuz: string; order: number }[] = [];
    poems.forEach(p => {
      p.verses.forEach(v => {
        if (v.sadr.toLowerCase().includes(searchVerseQuery.toLowerCase()) || v.ajuz.toLowerCase().includes(searchVerseQuery.toLowerCase())) {
          results.push({
            poemTitle: p.title,
            poemId: p.id,
            sadr: v.sadr,
            ajuz: v.ajuz,
            order: v.order
          });
        }
      });
    });
    return results;
  };

  const getFontSizeClass = (sz: string) => {
    switch (sz) {
      case 'sm': return 'text-base md:text-lg';
      case 'md': return 'text-lg md:text-xl';
      case 'lg': return 'text-xl md:text-2xl';
      case 'xl': return 'text-2xl md:text-3xl';
      default: return 'text-xl';
    }
  };

  const getFontFamilyStyle = (font: string) => {
    switch (font) {
      case 'Amiri': return 'font-serif';
      case 'Cairo': return 'font-sans';
      case 'Tajawal': return 'font-sans';
      default: return 'font-serif';
    }
  };

  return (
    <div id="poem-diwan-root" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* 1. Sidebar - Poem Navigation & Verse Search (4 columns) */}
      <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl shadow-sm p-5 flex flex-col h-[750px]">
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-sky-600" />
            <h2 className="font-bold text-lg text-slate-800">ديوان القصائد</h2>
          </div>
          <button
            onClick={handleOpenCreate}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-sky-600 hover:bg-sky-700 text-white rounded-lg text-xs font-semibold shadow-sm transition-all focus:outline-none"
          >
            <Plus className="w-3.5 h-3.5" />
            جديدة
          </button>
        </div>

        {/* Categories Carousel */}
        <div className="flex items-center gap-1 overflow-x-auto pb-3 mb-3 shrink-0 scrollbar-none">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1 rounded-full text-xs font-medium shrink-0 transition-all border ${
              selectedCategory === 'all'
                ? 'bg-sky-50 text-sky-750 border-sky-200'
                : 'text-slate-500 border-transparent hover:bg-slate-100'
            }`}
          >
            الكل ({poems.length})
          </button>
          {POEM_CATEGORIES.map(cat => {
            const count = poems.filter(p => p.category === cat).length;
            if (count === 0) return null;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 rounded-full text-xs font-medium shrink-0 transition-all border ${
                  selectedCategory === cat
                    ? 'bg-sky-50 text-sky-750 border-sky-200'
                    : 'text-slate-500 border-transparent hover:bg-slate-100'
                }`}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>

        {/* Search */}
        <div className="relative mb-4 shrink-0">
          <input
            type="text"
            placeholder="بحث في اسم القصيدة أو الشاعر..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-sky-500 focus:bg-white transition-colors"
          />
          <Search className="w-4.5 h-4.5 text-slate-400 absolute left-3 top-2.5" />
        </div>

        {/* Poems list */}
        <div className="flex-1 overflow-y-auto space-y-2 pr-1 mb-4">
          {filteredPoems.length === 0 ? (
            <div className="text-center py-12 text-slate-405 text-sm">
              <BookOpen className="w-10 h-10 mx-auto opacity-30 mb-2" />
              لا توجد قصائد متطابقة
            </div>
          ) : (
            filteredPoems.map(poem => (
              <button
                key={poem.id}
                onClick={() => {
                  setSelectedPoem(poem);
                  setActiveTab('list');
                }}
                className={`w-full text-right p-3.5 rounded-xl border transition-all flex flex-col gap-1.5 ${
                  selectedPoem?.id === poem.id
                    ? 'bg-sky-50/20 border-sky-300 shadow-xs'
                    : 'bg-white border-slate-150 hover:bg-slate-50 hover:border-slate-250'
                }`}
              >
                <div className="flex justify-between items-start w-full">
                  <span className="font-bold text-slate-800 text-sm group-hover:text-sky-800 line-clamp-1">{poem.title}</span>
                  <span className="text-[10px] bg-slate-100 text-slate-605 px-2 py-0.5 rounded-full font-medium shrink-0">
                    {poem.category}
                  </span>
                </div>
                <div className="flex justify-between items-center w-full text-xs text-slate-400">
                  <span className="line-clamp-1">{poem.poet || 'مجهول القائل'}</span>
                  <span className="font-serif">{poem.verses.length} أبيات</span>
                </div>
                
                {/* Meter and Rhyme tags if any */}
                <div className="flex gap-1">
                  {poem.meter && (
                    <span className="text-[9px] bg-slate-100 text-slate-700 border border-slate-200/60 px-1.5 py-0.2 rounded">
                      بحر: {poem.meter}
                    </span>
                  )}
                  {poem.rhyme && (
                    <span className="text-[9px] bg-rose-50 text-rose-800 border border-rose-100 px-1.5 py-0.2 rounded">
                      الروي: {poem.rhyme}
                    </span>
                  )}
                </div>
              </button>
            ))
          )}
        </div>

        {/* Global Verse Search Tab - "إدارة البياتي" */}
        <div className="border-t border-slate-100 pt-4 mt-auto">
          <h3 className="font-bold text-xs text-slate-600 mb-2 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-sky-655" />
            البحث في الأبيات الشعرية (محرك البياتي)
          </h3>
          <div className="relative">
            <input
              type="text"
              placeholder="ابحث عن صدر أو عجز شاعر بكلمة..."
              value={searchVerseQuery}
              onChange={(e) => setSearchVerseQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-sky-500 focus:bg-white transition-colors"
            />
            <Search className="w-3.5 h-3.5 text-sky-500 absolute left-2.5 top-2" />
          </div>
          
          {searchVerseQuery.trim() !== '' && (
            <div className="mt-2 bg-slate-50 border border-slate-200 rounded-lg max-h-40 overflow-y-auto p-2 space-y-2 text-xs">
              {searchVersesResults().length === 0 ? (
                <div className="text-center text-slate-400 py-3">لا تطابق لـ "{searchVerseQuery}"</div>
              ) : (
                searchVersesResults().map((res, i) => (
                  <div key={i} className="border-b border-slate-100 pb-1.5 last:border-b-0">
                    <div className="flex justify-between items-center text-[10px] text-sky-850 font-bold mb-0.5">
                      <span>القصيدة: {res.poemTitle}</span>
                      <span>البيت: {res.order}</span>
                    </div>
                    <div className="text-slate-700 font-serif text-right pr-1 border-r border-slate-300">
                      <div>{res.sadr} ... {res.ajuz}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* 2. Workspace View (8 columns) */}
      <div className="lg:col-span-8 bg-slate-50 rounded-2xl border border-slate-200 p-2 md:p-6 shadow-sm overflow-hidden min-h-[750px] flex flex-col">
        {activeTab === 'list' && selectedPoem && (
          <div className="flex-1 flex flex-col h-full uppercase">
            {/* Control Bar */}
            <div className="flex items-center justify-between mb-4 bg-white p-3 rounded-xl border border-slate-200 shadow-xs shrink-0">
              <div className="flex gap-2">
                <button
                  onClick={() => handleOpenEdit(selectedPoem)}
                  className="flex items-center gap-1 px-3 py-1.5 border border-slate-200 bg-slate-50 hover:bg-slate-100 rounded-lg text-xs font-semibold text-slate-700 transition"
                  id={`edit-poem-${selectedPoem.id}`}
                >
                  <Edit3 className="w-3.5 h-3.5 text-sky-600" />
                  تعديل وتنسيق
                </button>
                <button
                  onClick={(e) => handleDeletePoem(selectedPoem.id, e)}
                  title="حذف القصيدة"
                  className="flex items-center gap-1 px-3 py-1.5 border border-red-105 bg-red-50 hover:bg-red-100 text-red-700 rounded-lg text-xs font-semibold transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  حذف القصيدة
                </button>
              </div>

              {/* Formatting Quick stats */}
              <div className="hidden sm:flex items-center gap-3 text-xs text-slate-500">
                <span>البحر: <strong className="text-sky-700">{selectedPoem.meter || 'غير مخصص'}</strong></span>
                <span>الرويّ: <strong className="text-sky-700">{selectedPoem.rhyme || 'غير مخصص'}</strong></span>
                <span>الخط: <strong className="text-sky-700">{selectedPoem.fontFamily}</strong></span>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setShowShareModal(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-slate-900 text-slate-100 hover:bg-slate-800 rounded-lg transition"
                >
                  <Share2 className="w-3.5 h-3.5 text-slate-300" />
                  تصدير كصورة / نسخ
                </button>
              </div>
            </div>

            {/* Magnificent Poetry Board */}
            <div className="flex-1 bg-white border border-slate-200 rounded-xl p-5 md:p-12 shadow-xs overflow-y-auto flex flex-col justify-between relative" style={{ backgroundImage: "radial-gradient(#E2E8F0 1.5px, transparent 1.5px)", backgroundSize: "24px 24px" }}>
              
              {/* Corner Ornaments */}
              <div className="absolute top-4 right-4 text-sky-500/10 text-3xl font-serif">⚜</div>
              <div className="absolute top-4 left-4 text-sky-500/10 text-3xl font-serif">⚜</div>
              <div className="absolute bottom-4 right-4 text-sky-500/10 text-3xl font-serif">⚜</div>
              <div className="absolute bottom-4 left-4 text-sky-500/10 text-3xl font-serif">⚜</div>

              {/* Title Section */}
              <div className="text-center py-6 border-b border-slate-200 mb-8 z-10 shrink-0">
                <h1 className="font-serif text-3xl md:text-4xl text-slate-850 font-bold leading-relaxed">{selectedPoem.title}</h1>
                <p className="text-sm text-slate-500 mt-2 font-medium">للشاعر: {selectedPoem.poet || 'مجهول القائل'}</p>
                {selectedPoem.description && (
                  <p className="text-xs text-slate-600 mt-2 italic max-w-md mx-auto">{selectedPoem.description}</p>
                )}
                
                {/* Visual Metadata Badge */}
                <div className="flex items-center justify-center gap-4 mt-4 text-xs font-semibold">
                  <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded">التبويب: {selectedPoem.category}</span>
                  {selectedPoem.meter && (
                    <span className="bg-sky-50 text-sky-850 border border-sky-200/50 px-2.5 py-0.5 rounded">بحر: {selectedPoem.meter}</span>
                  )}
                  {selectedPoem.rhyme && (
                    <span className="bg-red-50 text-red-900 border border-red-100 px-2.5 py-0.5 rounded">الروي: {selectedPoem.rhyme}</span>
                  )}
                </div>
              </div>

              {/* Stanzas Display */}
              <div className={`space-y-6 md:space-y-8 my-auto py-4 z-10 ${getFontFamilyStyle(selectedPoem.fontFamily)} ${getFontSizeClass(selectedPoem.fontSize)} select-text`}>
                {selectedPoem.verses.map((verse, index) => (
                  <div 
                    key={verse.id} 
                    className={`flex flex-col gap-3 md:gap-0 leading-relaxed text-slate-800 ${
                      selectedPoem.alignmentStyle === 'centered' 
                        ? 'md:flex-row md:justify-center md:items-center md:gap-8 text-center' 
                        : 'md:flex-row md:justify-between md:items-stretch'
                    }`}
                  >
                    {/* Sadr (الصدر) */}
                    <div className={`flex-1 text-right ${selectedPoem.alignmentStyle !== 'centered' ? 'pl-4' : ''}`}>
                      <span className="inline-block relative py-1 hover:bg-sky-50/20 transition">
                        {verse.sadr}
                      </span>
                    </div>

                    {/* Divider Ornament */}
                    <div className="flex items-center justify-center text-sky-500/80 font-serif select-none px-2 shrink-0">
                      <span className="text-slate-300 mx-2 hidden md:inline">------</span>
                      <span className="text-sky-600 font-bold">{selectedOrnament}</span>
                      <span className="text-slate-300 mx-2 hidden md:inline">------</span>
                    </div>

                    {/* Ajuz (العجز) */}
                    <div className={`flex-1 text-left ${selectedPoem.alignmentStyle !== 'centered' ? 'pr-4' : ''}`}>
                      <span className="inline-block relative py-1 hover:bg-sky-50/20 transition">
                        {verse.ajuz}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Aesthetic Footer decoration */}
              <div className="text-center pt-8 mt-8 shrink-0 border-t border-slate-100 z-10">
                <div className="arabesque-divider">
                  <span className="arabesque-flower">❦</span>
                </div>
                <div className="text-[10px] text-slate-400 tracking-wider font-mono mt-2">
                  دُوِّنَتْ فِي الدِّيوَانِ وَالْمَنَامِ - {new Date(selectedPoem.createdAt).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Form Tab - Write/Edit Poem */}
        {(activeTab === 'create' || activeTab === 'edit') && (
          <form onSubmit={handleSavePoem} className="flex-1 flex flex-col h-full bg-white border border-slate-200 rounded-xl p-5 md:p-6 shadow-sm overflow-y-auto">
            <div className="flex items-center justify-between mb-6 pb-3 border-b border-slate-100">
              <h2 className="font-bold text-slate-800 text-lg flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-sky-600" />
                {activeTab === 'create' ? 'كتابة قصيدة جديدة' : `تعديل قصيدة: ${title}`}
              </h2>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('list');
                    if (!selectedPoem && poems.length > 0) setSelectedPoem(poems[0]);
                  }}
                  className="px-3.5 py-1.5 border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-lg text-xs font-semibold transition"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-sky-600 hover:bg-sky-700 text-white rounded-lg text-xs font-semibold shadow-sm transition"
                  id="save-poem-button"
                >
                  <Check className="w-3.5 h-3.5 inline pl-0.5" />
                  حفظ في الديوان
                </button>
              </div>
            </div>

            {/* Metas Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">اسم القصيدة *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="مثال: لولاي أهيم بروض القريض"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-sky-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">الشاعر</label>
                <input
                  type="text"
                  value={poet}
                  onChange={(e) => setPoet(e.target.value)}
                  placeholder="دعها مجهولين أو اسمك"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-sky-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">تبويب القصيدة</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-sky-500 focus:bg-white"
                >
                  {POEM_CATEGORIES.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Extra Metas Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">البحر الشعري</label>
                <select
                  value={meter}
                  onChange={(e) => setMeter(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-sky-500 focus:bg-white"
                >
                  <option value="">غير مخصص (أو تفعيلة)</option>
                  {POETIC_METERS.map(m => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">حرف الروي (القافية)</label>
                <input
                  type="text"
                  value={rhyme}
                  onChange={(e) => setRhyme(e.target.value)}
                  maxLength={5}
                  placeholder="مثال: م، د، راء"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-sky-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">وصف أو مناسبة القصيدة</label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="اكتب مناسبة قولها أو مطلعها لتذكرها..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-sky-500 focus:bg-white"
                />
              </div>
            </div>

            {/* Live Layout Styling Panel */}
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 mb-6 font-sans">
              <h3 className="font-bold text-xs text-sky-850 mb-3 flex items-center gap-1.5">
                <Settings className="w-3.5 h-3.5" />
                خيارات التنسيق الجمالي والخط العربي
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">النمط الهيكلي للأبيات</label>
                  <select
                    value={alignmentStyle}
                    onChange={(e: any) => setAlignmentStyle(e.target.value)}
                    className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded text-slate-800"
                  >
                    <option value="centered">متوازن متقابل (تقليدي)</option>
                    <option value="justified">ممتد الأطراف مع تباعد</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">الخط العربي المستخدم</label>
                  <select
                    value={fontFamily}
                    onChange={(e: any) => setFontFamily(e.target.value)}
                    className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded text-slate-800"
                  >
                    <option value="Amiri">خط أميري (أصيل)</option>
                    <option value="Cairo">خط القاهرة (حديث)</option>
                    <option value="Tajawal">خط التجوال (أنيق)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">حجم الخط</label>
                  <select
                    value={fontSize}
                    onChange={(e: any) => setFontSize(e.target.value)}
                    className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded text-slate-800"
                  >
                    <option value="sm">صغير</option>
                    <option value="md">متوسط</option>
                    <option value="lg">كبير</option>
                    <option value="xl">كبير جداً</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">زخرفة الروابط البينية</label>
                  <select
                    value={selectedOrnament}
                    onChange={(e) => setSelectedOrnament(e.target.value)}
                    className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded font-serif text-slate-800"
                  >
                    {ORNAMENTS.map(orn => (
                      <option key={orn} value={orn}>{orn} (نموذج)</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Verses Editor "إدارة البياتي والشطور" */}
            <div className="flex-1 flex flex-col min-h-[300px]">
              <div className="flex items-center justify-between mb-3 shrink-0">
                <span className="font-bold text-slate-700 text-sm flex items-center gap-1">
                  <ArrowUpDown className="w-4 h-4 text-slate-500" />
                  أبيات القصيدة (إدارة الشطور وترتيبها)
                </span>
                <span className="text-xs text-slate-400">انقر زر Enter لإضافة بيت جديد تلقائياً</span>
              </div>

              {/* Header Titles */}
              <div className="grid grid-cols-12 gap-3 mb-2 px-1 text-xs font-bold text-slate-500 shrink-0 text-center">
                <div className="col-span-1">الرقم</div>
                <div className="col-span-12 md:col-span-5">الصدر (الشطر الأول)</div>
                <div className="col-span-12 md:col-span-5">العجز (الشطر الثاني)</div>
                <div className="col-span-12 md:col-span-1">إدارة</div>
              </div>

              {/* Verses Inputs list */}
              <div className="flex-1 overflow-y-auto space-y-2 pr-1 min-h-[220px] max-h-[350px]">
                {verses.map((verse, index) => (
                  <div key={verse.id} className="grid grid-cols-12 gap-3 items-center bg-slate-50 p-2 rounded-xl border border-slate-150 transition-all hover:bg-slate-100/50">
                    {/* Verse Index Number with movement quick keys */}
                    <div className="col-span-1 flex flex-col items-center justify-center gap-0.5">
                      <span className="text-xs font-mono font-bold text-slate-500">{index + 1}</span>
                      <div className="flex gap-1 mt-1">
                        <button
                          type="button"
                          disabled={index === 0}
                          onClick={() => handleMoveUp(index)}
                          className={`p-0.5 rounded text-slate-400 hover:text-slate-705 ${index === 0 ? 'opacity-20 cursor-not-allowed' : ''}`}
                          title="حرك لأعلى"
                        >
                          <ArrowUp className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          disabled={index === verses.length - 1}
                          onClick={() => handleMoveDown(index)}
                          className={`p-0.5 rounded text-slate-450 hover:text-slate-705 ${index === verses.length - 1 ? 'opacity-20 cursor-not-allowed' : ''}`}
                          title="حرك لأسفل"
                        >
                          <ArrowDown className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    {/* Sadr */}
                    <div className="col-span-12 md:col-span-5">
                      <input
                        type="text"
                        id={`sadr-${index}`}
                        value={verse.sadr}
                        onChange={(e) => handleUpdateVerse(verse.id, 'sadr', e.target.value)}
                        placeholder="اكتب صدر البيت..."
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-serif focus:outline-none focus:border-sky-505"
                      />
                    </div>

                    {/* Ajuz */}
                    <div className="col-span-12 md:col-span-5">
                      <input
                        type="text"
                        id={`ajuz-${index}`}
                        value={verse.ajuz}
                        onChange={(e) => handleUpdateVerse(verse.id, 'ajuz', e.target.value)}
                        onKeyDown={(e) => handleAjuzKeyDown(e, index)}
                        placeholder="اكتب عجز البيت..."
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-serif focus:outline-none focus:border-sky-505"
                      />
                    </div>

                    {/* Delete */}
                    <div className="col-span-12 md:col-span-1 flex justify-center">
                      <button
                        type="button"
                        disabled={verses.length <= 1}
                        onClick={() => handleDeleteVerse(verse.id)}
                        className={`p-1.5 text-red-550 hover:bg-red-50 rounded-lg transition-colors ${verses.length <= 1 ? 'opacity-30 cursor-not-allowed' : ''}`}
                        title="حذف هذا البيت"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Add Verse Button */}
              <button
                type="button"
                onClick={handleAddVerse}
                className="mt-4 flex items-center justify-center gap-1.5 w-full py-2.5 border-2 border-dashed border-slate-200 hover:border-sky-400 font-bold hover:bg-sky-50/10 text-slate-500 hover:text-sky-700 rounded-xl transition duration-200 text-xs text-center cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                إضافة بيت شعري جديد (صدر وعجز)
              </button>
            </div>
          </form>
        )}

        {!selectedPoem && activeTab === 'list' && (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-400 p-8">
            <BookOpen className="w-16 h-16 opacity-20 mb-4 text-sky-600" />
            <p className="font-bold text-slate-605 mb-1">الديوان فارغ حاليّاً</p>
            <p className="text-xs text-slate-400 text-center max-w-sm mb-4">
              يمكنك كتابة قصائدك وتنسيقها بأبهى القوافي، أو استيراد ملفاتك في الحال لبدء الترتيب.
            </p>
            <button
              onClick={handleOpenCreate}
              className="px-4 py-2 bg-sky-650 bg-sky-600 hover:bg-sky-700 text-white rounded-lg text-xs font-semibold shadow transition"
            >
              اكتب قصيدتك الأولى
            </button>
          </div>
        )}
      </div>

      {/* Share / Copy Modal */}
      <AnimatePresence>
        {showShareModal && selectedPoem && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-xl border border-stone-200 text-right"
              dir="rtl"
            >
              <div className="flex justify-between items-center mb-4 pb-2 border-b border-stone-100">
                <h3 className="font-bold text-stone-800 text-base">تصدير لوحة القصيدة المنسقة</h3>
                <button 
                  onClick={() => setShowShareModal(false)}
                  className="p-1 rounded-lg hover:bg-stone-100 text-stone-500"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <p className="text-xs text-stone-500 mb-3">
                يمكنك نسخ محتوى القصيدة المنسقة بالكامل ككارت نصي أنيق لمشاركته مع الآخرين.
              </p>

              {/* Text Area raw export */}
              <div className="bg-stone-50 border border-stone-200 rounded-xl p-4 font-mono text-xs max-h-[300px] overflow-y-auto mb-4 select-all">
                <pre className="whitespace-pre-wrap font-serif text-sm text-stone-800 text-center leading-relaxed">
{`*【 ${selectedPoem.title} 】*
للشاعر: ${selectedPoem.poet || 'مجهول القائل'}
${selectedPoem.meter ? `البحر: ${selectedPoem.meter} | ` : ''}${selectedPoem.rhyme ? `الروي: ${selectedPoem.rhyme}` : ''}
---------------------------------------------
` + selectedPoem.verses.map(v => `${v.sadr}  ${selectedOrnament}  ${v.ajuz}`).join('\n') + `
---------------------------------------------
* منصة الديوان والمنام *`}
                </pre>
              </div>

              <div className="flex justify-end gap-3 font-sans max-w-full">
                <button
                  type="button"
                  onClick={() => {
                    const text = `*【 ${selectedPoem.title} 】*\nللشاعر: ${selectedPoem.poet || 'مجهول القائل'}\n---------------------------------------------\n` + selectedPoem.verses.map(v => `${v.sadr}  ${selectedOrnament}  ${v.ajuz}`).join('\n') + `\n---------------------------------------------`;
                    navigator.clipboard.writeText(text);
                    alert('تم نسخ القصيدة كاملة إلى الحافظة بنجاح!');
                  }}
                  className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-lg text-xs font-semibold shadow-sm transition"
                >
                  نسخ النص كاملاً
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition"
                >
                  طباعة الكارت الشعري
                </button>
                <button
                  type="button"
                  onClick={() => setShowShareModal(false)}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-650 rounded-lg text-xs font-semibold"
                >
                  إغلاق
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
