import React, { useState, useEffect } from 'react';
import { Clock, Calendar, Gift, Check, Trash2, Copy, Share2, Loader2, Plus, Bell, ArrowLeft } from 'lucide-react';
import { GeminiService } from '../services/geminiService';
import { Reminder } from '../types';

export default function ReminderScreen({ onBack }: { onBack?: () => void }) {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [mode, setMode] = useState<'task' | 'greeting'>('task');
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('');
  const [date, setDate] = useState('');
  const [recipient, setRecipient] = useState('');
  const [occasion, setOccasion] = useState('');
  const [tone, setTone] = useState('Friendly');
  const [senderName, setSenderName] = useState('');
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('swathi_reminders');
      if (saved) setReminders(JSON.parse(saved));
      const user = localStorage.getItem('swathi_user');
      if (user) setSenderName(JSON.parse(user).name || '');
      setDate(new Date().toISOString().split('T')[0]);
    } catch(e) { console.error(e) }
  }, []);

  const addReminder = async () => {
    if (!time || !date) return;
    let newRem: Reminder;
    
    if (mode === 'task') {
        if (!title.trim()) return;
        newRem = { 
            id: Date.now().toString(), 
            title: title.trim(), 
            time, 
            date, 
            repeat: 'daily', 
            active: true, 
            type: 'task' 
        };
        saveReminder(newRem);
        setTitle('');
        setShowForm(false);
    } else {
        if (!recipient || !occasion || !senderName) return;
        setLoading(true);
        try {
            const msgs = await GeminiService.generateGreetings(occasion, recipient, senderName, tone);
            newRem = { 
                id: Date.now().toString(), 
                title: `${occasion} for ${recipient}`, 
                time, 
                date, 
                repeat: 'yearly', 
                active: true, 
                type: 'greeting', 
                recipient, 
                occasion, 
                tone, 
                sender: senderName, 
                generatedMessages: msgs 
            };
            saveReminder(newRem);
            setRecipient(''); 
            setOccasion('');
            setShowForm(false);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    }
  };

  const saveReminder = (rem: Reminder) => {
    const updated = [...reminders, rem];
    setReminders(updated);
    localStorage.setItem('swathi_reminders', JSON.stringify(updated));
  };

  const deleteReminder = (id: string) => {
    const updated = reminders.filter(r => r.id !== id);
    setReminders(updated);
    localStorage.setItem('swathi_reminders', JSON.stringify(updated));
  };

  const toggleActive = (id: string) => {
      const updated = reminders.map(r => r.id === id ? { ...r, active: !r.active } : r);
      setReminders(updated);
      localStorage.setItem('swathi_reminders', JSON.stringify(updated));
  };

  const shareToWhatsApp = (text: string) => { window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank"); };
  const copyToClipboard = (text: string) => { navigator.clipboard.writeText(text); alert("Message copied!"); };

  return (
    <div className="flex flex-col h-full bg-indigo-50/50">
      {/* Header */}
      <div className="bg-white p-4 shadow-sm border-b border-gray-100 flex justify-between items-center sticky top-0 z-10">
         <div className="flex items-center gap-2">
             {onBack && <button onClick={onBack} className="p-1 -ml-2"><ArrowLeft className="w-6 h-6 text-gray-600" /></button>}
             <div>
                <h1 className="text-xl font-black text-gray-800 flex items-center gap-2">
                    <Bell className="w-5 h-5 text-indigo-500 fill-indigo-500" /> Reminders
                </h1>
                <p className="text-xs text-gray-500 font-bold">Never miss a moment</p>
             </div>
         </div>
         <button onClick={() => setShowForm(!showForm)} className={`p-2 rounded-full transition-all ${showForm ? 'bg-red-50 text-red-500 rotate-45' : 'bg-indigo-50 text-indigo-600'}`}>
             <Plus className="w-6 h-6" />
         </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        
        {/* Creation Form */}
        {showForm && (
            <div className="bg-white p-5 rounded-3xl shadow-lg border border-indigo-100 animate-fade-in-up">
                <div className="flex bg-gray-50 p-1 rounded-xl mb-4">
                    <button onClick={() => setMode('task')} className={`flex-1 py-2.5 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${mode === 'task' ? 'bg-white text-indigo-600 shadow-sm ring-1 ring-black/5' : 'text-gray-400'}`}>
                        <Check className="w-3 h-3" /> Simple Task
                    </button>
                    <button onClick={() => setMode('greeting')} className={`flex-1 py-2.5 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${mode === 'greeting' ? 'bg-white text-pink-600 shadow-sm ring-1 ring-black/5' : 'text-gray-400'}`}>
                        <Gift className="w-3 h-3" /> Occasion & Wish
                    </button>
                </div>

                <div className="space-y-4">
                    {mode === 'task' ? (
                        <div>
                            <label className="text-xs font-bold text-gray-400 uppercase ml-1 mb-1 block">Task Name</label>
                            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Drink Water, Call Mom" className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 transition-all font-semibold text-gray-700" />
                        </div>
                    ) : (
                        <div className="space-y-3">
                            <div>
                                <label className="text-xs font-bold text-gray-400 uppercase ml-1 mb-1 block">Occasion</label>
                                <input value={occasion} onChange={(e) => setOccasion(e.target.value)} placeholder="e.g. Birthday, Anniversary" className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-pink-100 font-semibold" />
                            </div>
                            <div className="flex gap-3">
                                <div className="flex-1">
                                    <label className="text-xs font-bold text-gray-400 uppercase ml-1 mb-1 block">Recipient</label>
                                    <input value={recipient} onChange={(e) => setRecipient(e.target.value)} placeholder="Name" className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-pink-100 font-semibold" />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-gray-400 uppercase ml-1 mb-1 block">Tone</label>
                                    <select value={tone} onChange={(e) => setTone(e.target.value)} className="bg-gray-50 border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-pink-100 font-semibold h-[46px]">
                                        <option>Friendly</option>
                                        <option>Funny</option>
                                        <option>Romantic</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="flex gap-3">
                        <div className="flex-1">
                            <label className="text-xs font-bold text-gray-400 uppercase ml-1 mb-1 block">Date</label>
                            <div className="relative">
                                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-10 pr-3 py-3 text-sm font-semibold text-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-200" />
                            </div>
                        </div>
                        <div className="flex-1">
                            <label className="text-xs font-bold text-gray-400 uppercase ml-1 mb-1 block">Time</label>
                            <div className="relative">
                                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-10 pr-3 py-3 text-sm font-semibold text-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-200" />
                            </div>
                        </div>
                    </div>

                    <button 
                        onClick={addReminder} 
                        disabled={loading || (mode === 'task' ? !title : (!recipient || !occasion))} 
                        className={`w-full py-4 rounded-xl font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 mt-2 ${mode === 'task' ? 'bg-indigo-600 hover:bg-indigo-700 text-white' : 'bg-gradient-to-r from-pink-500 to-rose-500 text-white'} disabled:opacity-50 disabled:shadow-none`}
                    >
                        {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (mode === 'task' ? "Save Task" : "Generate Wish & Save")}
                    </button>
                </div>
            </div>
        )}

        {/* List */}
        <div className="space-y-4">
            {reminders.length === 0 && !showForm && (
                <div className="text-center py-10 opacity-50">
                    <Bell className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                    <p className="font-bold text-gray-400">No reminders yet</p>
                    <p className="text-xs text-gray-400">Tap + to add one</p>
                </div>
            )}

            {reminders.map((r) => (
                <div key={r.id} className={`bg-white rounded-2xl shadow-sm border transition-all ${r.active ? 'border-gray-100 opacity-100' : 'border-gray-100 opacity-60 grayscale'}`}>
                    <div className="p-4 flex items-start gap-4">
                        <div className={`p-3 rounded-xl shrink-0 ${r.type === 'greeting' ? 'bg-pink-100 text-pink-500' : 'bg-indigo-100 text-indigo-500'}`}>
                            {r.type === 'greeting' ? <Gift className="w-5 h-5" /> : <Check className="w-5 h-5" />}
                        </div>
                        <div className="flex-1 min-w-0">
                            <h3 className={`font-bold text-gray-800 text-base truncate ${!r.active && 'line-through decoration-gray-400'}`}>{r.title}</h3>
                            <div className="flex items-center gap-3 text-xs font-semibold text-gray-400 mt-1">
                                <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {r.date}</span>
                                <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {r.time}</span>
                            </div>
                        </div>
                        <div className="flex flex-col gap-1">
                             <input type="checkbox" checked={r.active} onChange={() => toggleActive(r.id)} className="w-5 h-5 accent-indigo-500 rounded cursor-pointer" />
                        </div>
                    </div>
                    
                    {/* Greeting Actions */}
                    {r.type === 'greeting' && r.generatedMessages && r.active && (
                        <div className="px-4 pb-4 animate-fade-in">
                            <div className="bg-pink-50 p-3 rounded-xl border border-pink-100">
                                <p className="text-sm text-gray-700 italic mb-2 leading-relaxed">"{r.generatedMessages[0]}"</p>
                                <div className="flex justify-end gap-2">
                                    <button onClick={() => copyToClipboard(r.generatedMessages![0])} className="text-xs font-bold text-gray-400 hover:text-pink-600 flex items-center gap-1 bg-white px-2 py-1 rounded border border-gray-100 shadow-sm"><Copy className="w-3 h-3" /> Copy</button>
                                    <button onClick={() => shareToWhatsApp(r.generatedMessages![0])} className="text-xs font-bold text-green-600 hover:text-green-700 flex items-center gap-1 bg-white px-2 py-1 rounded border border-green-100 shadow-sm"><Share2 className="w-3 h-3" /> Send</button>
                                </div>
                            </div>
                        </div>
                    )}
                    
                    {/* Footer Actions */}
                    <div className="border-t border-gray-50 p-2 flex justify-end">
                        <button onClick={() => deleteReminder(r.id)} className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                            <Trash2 className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            ))}
        </div>
    </div>
  );
}