import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Heart, Star, Sun, Moon, CheckCircle, Zap, CloudRain, Wind, Lightbulb, Droplets, Play, Pause, RotateCcw, Gift, Sparkles } from 'lucide-react';
import { GeminiService } from '../services/geminiService';
import { MoodType, MoodLog, Task } from '../types';

interface WrapperProps {
  children?: React.ReactNode;
  className?: string;
}

const Card: React.FC<WrapperProps> = ({ children, className = '' }) => (
  <div className={`bg-white p-4 rounded-xl shadow-lg border border-pink-50 ${className}`}>{children}</div>
);
const SectionTitle: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <h2 className="text-xl font-bold text-gray-800 mb-4 border-b pb-2 border-pink-100 flex items-center gap-2">{children}</h2>
);

export default function WellnessScreen() {
  const [activeTab, setActiveTab] = useState<'vibe' | 'relax' | 'habits'>('vibe');
  
  return (
    <div className="p-4 h-full flex flex-col bg-gray-50/50 font-sans">
      {/* New Header */}
      <div className="flex items-center justify-between mb-5 px-2">
         <div>
            <h1 className="text-2xl font-black text-gray-800 tracking-tight">Wellness Hub</h1>
            <p className="text-gray-500 text-xs font-bold">Balance your mind & body</p>
         </div>
         <div className="bg-white px-3 py-1 rounded-full shadow-sm border border-gray-100 flex items-center gap-1">
            <Zap className="w-4 h-4 text-yellow-500 fill-yellow-500" />
            <span className="text-xs font-bold text-gray-700">Streak: 3</span>
         </div>
      </div>

      <div className="flex bg-white p-1 rounded-2xl mb-6 shadow-sm border border-gray-100">
        {[
            { id: 'vibe', label: 'My Vibe', icon: '✨' },
            { id: 'relax', label: 'Relax', icon: '🧘‍♀️' },
            { id: 'habits', label: 'Habits', icon: '✅' }
        ].map((tab) => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id as any)} className={`flex-1 py-3 text-xs font-bold capitalize rounded-xl transition-all flex items-center justify-center gap-1 ${activeTab === tab.id ? 'bg-gradient-to-r from-pink-400 to-pink-500 text-white shadow-md' : 'text-gray-400 hover:bg-gray-50'}`}>
             <span>{tab.icon}</span> {tab.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto pb-20 no-scrollbar">
        {activeTab === 'vibe' && <MoodTracker />}
        {activeTab === 'relax' && <RelaxZone />}
        {activeTab === 'habits' && <DailyTasks />}
      </div>

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        @keyframes pulse-slow {
          0%, 100% { opacity: 0.6; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.1); }
        }
      `}</style>
    </div>
  );
}

const MoodTracker = () => {
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [moodLogs, setMoodLogs] = useState<MoodLog[]>([]);
  const [motivation, setMotivation] = useState<string>("");
  const [dailyFact, setDailyFact] = useState<string>("");

  const moods = [
    { name: 'Happy', emoji: '😊', color: 'bg-yellow-100 text-yellow-600 border-yellow-200', vibeColor: 'bg-yellow-400' },
    { name: 'Calm', emoji: '😌', color: 'bg-teal-100 text-teal-600 border-teal-200', vibeColor: 'bg-teal-400' },
    { name: 'Stressed', emoji: '😥', color: 'bg-purple-100 text-purple-600 border-purple-200', vibeColor: 'bg-purple-500' },
    { name: 'Sad', emoji: '😔', color: 'bg-blue-100 text-blue-600 border-blue-200', vibeColor: 'bg-blue-400' },
    { name: 'Angry', emoji: '😠', color: 'bg-red-100 text-red-600 border-red-200', vibeColor: 'bg-red-500' },
  ];

  useEffect(() => {
    try {
      const saved = localStorage.getItem('swathi_moods');
      if (saved) {
        const logs = JSON.parse(saved);
        setMoodLogs(logs);
        const today = new Date().toISOString().split('T')[0];
        const todayLog = logs.find((l: MoodLog) => l.date === today);
        if (todayLog) setSelectedMood(todayLog.mood);
      }
      fetchContent();
    } catch (e) {}
  }, []);

  const fetchContent = async () => {
      const quote = await GeminiService.getDailyMotivation();
      setMotivation(quote);
      const fact = await GeminiService.getWellnessFact();
      setDailyFact(fact);
  };

  const handleLogMood = async (mood: string) => {
    const today = new Date().toISOString().split('T')[0];
    const newLog = { id: Date.now().toString(), mood: mood as MoodType, date: today };
    const updatedLogs = [...moodLogs.filter(l => l.date !== today), newLog];
    setMoodLogs(updatedLogs);
    localStorage.setItem('swathi_moods', JSON.stringify(updatedLogs));
    setSelectedMood(mood);
  };

  const activeVibeColor = moods.find(m => m.name === selectedMood)?.vibeColor || 'bg-gray-200';

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Vibe Visualizer */}
      <div className="bg-white p-6 rounded-[2rem] shadow-md border border-gray-100 flex flex-col items-center relative overflow-hidden">
          <h3 className="font-bold text-gray-800 mb-2 z-10 text-lg">Your Bio-Rhythm</h3>
          <p className="text-gray-400 text-xs mb-8 z-10">Select a mood to visualize your energy</p>
          
          <div className="relative w-40 h-40 flex items-center justify-center mb-4">
              {/* Inner pulsing orb */}
              <div className={`absolute w-32 h-32 rounded-full blur-2xl opacity-60 transition-colors duration-700 animate-[pulse-slow_3s_infinite] ${activeVibeColor}`}></div>
              {/* Core */}
              <div className={`relative w-24 h-24 rounded-full bg-white/30 backdrop-blur-md shadow-inner border border-white/50 flex items-center justify-center`}>
                  <span className="text-4xl filter drop-shadow-md transition-all duration-500 transform scale-110">
                    {moods.find(m => m.name === selectedMood)?.emoji || '😶'}
                  </span>
              </div>
          </div>
      </div>

      {/* Mood Buttons */}
      <div className="grid grid-cols-5 gap-2 px-1">
        {moods.map((m) => (
            <button key={m.name} onClick={() => handleLogMood(m.name)} className={`flex flex-col items-center justify-center py-4 rounded-2xl transition-all border ${selectedMood === m.name ? `${m.color} ring-2 ring-offset-2 ring-gray-200 scale-105 shadow-md` : 'bg-white border-gray-100 text-gray-400 hover:bg-gray-50'}`}>
                <span className="text-2xl mb-1 filter drop-shadow-sm">{m.emoji}</span>
                <span className="text-[10px] font-bold">{m.name}</span>
            </button>
        ))}
      </div>

      {/* Daily Wisdom Card */}
      <div className="relative overflow-hidden bg-gradient-to-br from-indigo-500 to-purple-600 rounded-[2rem] p-8 shadow-xl text-white">
          <div className="absolute top-0 right-0 w-40 h-40 bg-white opacity-10 rounded-full -mr-10 -mt-10"></div>
          <div className="relative z-10">
             <div className="flex items-center gap-3 mb-4 opacity-90">
                <Lightbulb className="w-6 h-6" />
                <span className="text-sm font-bold uppercase tracking-widest">Daily Wisdom</span>
             </div>
             <p className="text-xl font-bold leading-relaxed">"{dailyFact}"</p>
          </div>
      </div>

       <div className="bg-yellow-50 border border-yellow-100 p-8 rounded-[2rem] shadow-sm">
          <h3 className="font-bold text-yellow-800 mb-3 flex items-center gap-3 text-base uppercase tracking-wide"><Zap className="w-5 h-5" /> Motivation</h3>
          <p className="text-yellow-900 font-bold text-lg italic leading-relaxed">"{motivation}"</p>
       </div>
    </div>
  );
};

const RelaxZone = () => {
    const [tip, setTip] = useState<string | null>(null);
    const [meditating, setMeditating] = useState(false);
    const [timeLeft, setTimeLeft] = useState(60);
    const [instruction, setInstruction] = useState("Get comfortable...");
    const timerRef = useRef<any>(null);

    const getQuickRelief = async (type: string) => {
        setTip("Finding the best tip for you...");
        const res = await GeminiService.getQuickReliefTip(type);
        setTip(res);
    };

    const toggleMeditation = () => {
        if (meditating) {
            if (timerRef.current) clearInterval(timerRef.current);
            setMeditating(false);
            setInstruction("Paused");
        } else {
            setMeditating(true);
            if (timeLeft === 0) setTimeLeft(60);
            timerRef.current = setInterval(() => {
                setTimeLeft((prev) => {
                    if (prev <= 1) {
                        if (timerRef.current) clearInterval(timerRef.current);
                        setMeditating(false);
                        setInstruction("Session Complete");
                        return 0;
                    }
                    // Simple dynamic instructions
                    if (prev === 55) setInstruction("Take a deep breath in...");
                    if (prev === 50) setInstruction("Hold for a moment...");
                    if (prev === 45) setInstruction("Exhale slowly...");
                    if (prev === 30) setInstruction("Release tension in shoulders...");
                    if (prev === 15) setInstruction("Focus on the present...");
                    return prev - 1;
                });
            }, 1000);
        }
    };

    const resetMeditation = () => {
        if (timerRef.current) clearInterval(timerRef.current);
        setMeditating(false);
        setTimeLeft(60);
        setInstruction("Get comfortable...");
    };

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Guided Meditation Studio */}
            <div className="bg-[#1e293b] p-6 rounded-3xl shadow-xl text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500 rounded-full mix-blend-overlay filter blur-3xl opacity-20"></div>
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500 rounded-full mix-blend-overlay filter blur-3xl opacity-20"></div>
                
                <h3 className="font-bold text-gray-200 mb-6 flex items-center gap-2"><Wind className="w-5 h-5" /> Meditation Studio</h3>
                
                <div className="flex flex-col items-center justify-center mb-8">
                    <div className="relative w-48 h-48 flex items-center justify-center">
                         {/* Progress Ring Background */}
                        <svg className="absolute w-full h-full transform -rotate-90">
                            <circle cx="96" cy="96" r="88" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-gray-700" />
                            <circle cx="96" cy="96" r="88" stroke="currentColor" strokeWidth="8" fill="transparent" strokeDasharray={2 * Math.PI * 88} strokeDashoffset={2 * Math.PI * 88 * (1 - timeLeft/60)} className="text-blue-400 transition-all duration-1000 ease-linear" strokeLinecap="round" />
                        </svg>
                        
                        <div className="text-center z-10">
                            <span className="text-4xl font-black block">{Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}</span>
                            <span className="text-xs text-blue-300 font-bold uppercase tracking-wider">Session</span>
                        </div>
                    </div>
                    <p className={`mt-6 text-lg font-medium text-center h-8 transition-opacity duration-500 ${meditating ? 'opacity-100' : 'opacity-70'}`}>{instruction}</p>
                </div>
                
                <div className="flex justify-center gap-4">
                    <button onClick={toggleMeditation} className="w-14 h-14 bg-blue-500 hover:bg-blue-400 rounded-full flex items-center justify-center shadow-lg transition-all active:scale-95">
                        {meditating ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current ml-1" />}
                    </button>
                    <button onClick={resetMeditation} className="w-14 h-14 bg-gray-700 hover:bg-gray-600 rounded-full flex items-center justify-center shadow-lg transition-all active:scale-95">
                        <RotateCcw className="w-6 h-6" />
                    </button>
                </div>
            </div>

            {/* Quick Relief */}
            <div className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100">
                <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2"><Heart className="w-5 h-5 text-pink-500" /> Quick Relief</h3>
                <p className="text-sm text-gray-500 mb-4">Tap what you're feeling for instant help.</p>
                <div className="grid grid-cols-3 gap-3 mb-4">
                    <button onClick={() => getQuickRelief('Stress')} className="bg-red-50 hover:bg-red-100 text-red-600 py-3 rounded-xl text-xs font-bold transition-colors border border-red-100">Stressed</button>
                    <button onClick={() => getQuickRelief('Anxiety')} className="bg-orange-50 hover:bg-orange-100 text-orange-600 py-3 rounded-xl text-xs font-bold transition-colors border border-orange-100">Anxious</button>
                    <button onClick={() => getQuickRelief('Sleepless')} className="bg-indigo-50 hover:bg-indigo-100 text-indigo-600 py-3 rounded-xl text-xs font-bold transition-colors border border-indigo-100">Can't Sleep</button>
                </div>
                {tip && (
                    <div className="bg-gray-50 p-4 rounded-xl border-l-4 border-pink-400 animate-fade-in-up">
                        <p className="text-gray-700 text-sm font-medium">{tip}</p>
                    </div>
                )}
            </div>

            {/* Ambient Sounds */}
            <div className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100">
                 <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2"><CloudRain className="w-5 h-5 text-blue-400" /> Soundscapes</h3>
                 <div className="grid grid-cols-2 gap-3">
                    <button className="p-3 rounded-xl bg-blue-50 text-blue-700 font-bold text-xs flex items-center gap-2 justify-center hover:bg-blue-100"><Droplets className="w-4 h-4"/> Rain</button>
                    <button className="p-3 rounded-xl bg-green-50 text-green-700 font-bold text-xs flex items-center gap-2 justify-center hover:bg-green-100"><Wind className="w-4 h-4"/> Forest</button>
                 </div>
            </div>
        </div>
    );
};

const DailyTasks = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [challenge, setChallenge] = useState<string | null>(null);
  const [loadingChallenge, setLoadingChallenge] = useState(false);
  
  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    const saved = localStorage.getItem('swathi_tasks');
    let loaded: Task[] = saved ? JSON.parse(saved) : [];
    const todayTasks = loaded.filter(t => t.date === today);
    if (todayTasks.length === 0) {
      const defaults: Task[] = [
          { id: '1', text: 'Drink water (glass 1)', type: 'habit', completed: false, date: today }, 
          { id: '2', text: '5 min Meditation', type: 'wellness', completed: false, date: today },
          { id: '3', text: 'Walk for 10 mins', type: 'habit', completed: false, date: today }
      ];
      setTasks(defaults);
      localStorage.setItem('swathi_tasks', JSON.stringify([...loaded, ...defaults]));
    } else { setTasks(todayTasks); }
    
    // Check for saved challenge
    const savedChallenge = localStorage.getItem(`swathi_challenge_${today}`);
    if (savedChallenge) setChallenge(savedChallenge);
  }, []);

  const revealChallenge = async () => {
      if (challenge) return;
      setLoadingChallenge(true);
      const newChallenge = await GeminiService.getDailyChallenge();
      setChallenge(newChallenge);
      const today = new Date().toISOString().split('T')[0];
      localStorage.setItem(`swathi_challenge_${today}`, newChallenge);
      setLoadingChallenge(false);
  };

  const toggle = (id: string) => {
    const updated = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
    setTasks(updated);
    const saved = localStorage.getItem('swathi_tasks');
    const all = saved ? JSON.parse(saved) : [];
    const others = all.filter((t: Task) => t.date !== updated[0].date);
    localStorage.setItem('swathi_tasks', JSON.stringify([...others, ...updated]));
  };

  const completedCount = tasks.filter(t => t.completed).length;
  const progress = tasks.length > 0 ? (completedCount / tasks.length) * 100 : 0;

  return (
    <div className="space-y-6 animate-fade-in">
       {/* Mystery Challenge */}
       <div onClick={revealChallenge} className={`relative overflow-hidden rounded-[2rem] p-6 shadow-md transition-all cursor-pointer group ${challenge ? 'bg-gradient-to-r from-violet-500 to-fuchsia-500' : 'bg-gradient-to-r from-gray-100 to-gray-200'}`}>
          <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-10 rounded-full -mr-8 -mt-8"></div>
          
          <div className="flex items-center gap-4 relative z-10">
              <div className={`p-4 rounded-full shadow-sm transition-all ${challenge ? 'bg-white/20' : 'bg-white'}`}>
                  {challenge ? <Sparkles className="w-8 h-8 text-white animate-pulse" /> : <Gift className="w-8 h-8 text-gray-400 group-hover:scale-110 transition-transform" />}
              </div>
              <div className="flex-1">
                  <h3 className={`font-bold text-sm uppercase tracking-wider mb-1 ${challenge ? 'text-white/80' : 'text-gray-500'}`}>Mystery Challenge</h3>
                  {loadingChallenge ? (
                      <div className="h-6 w-32 bg-white/20 rounded animate-pulse"></div>
                  ) : (
                       <p className={`font-bold text-lg leading-tight ${challenge ? 'text-white' : 'text-gray-400'}`}>
                         {challenge || "Tap to reveal today's quest"}
                       </p>
                  )}
              </div>
          </div>
       </div>

       {/* Progress Card */}
       <div className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100">
           <div className="flex justify-between items-end mb-2">
               <h3 className="font-bold text-gray-800">Daily Progress</h3>
               <span className="text-sm font-bold text-pink-500">{Math.round(progress)}%</span>
           </div>
           <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
               <div className="bg-gradient-to-r from-pink-400 to-purple-500 h-full rounded-full transition-all duration-1000" style={{ width: `${progress}%` }}></div>
           </div>
           <p className="text-xs text-gray-400 mt-2 font-medium">{completedCount} of {tasks.length} completed</p>
       </div>

       <div className="grid gap-3">
        {tasks.map((t) => (
            <button key={t.id} onClick={() => toggle(t.id)} className={`flex items-center p-4 rounded-2xl border transition-all shadow-sm text-left group ${t.completed ? 'bg-green-50 border-green-200' : 'bg-white border-gray-100 hover:border-pink-200 hover:shadow-md'}`}>
                <div className={`w-6 h-6 rounded-full border-2 mr-4 flex items-center justify-center transition-all ${t.completed ? 'bg-green-500 border-green-500 scale-110' : 'border-gray-300 group-hover:border-pink-300'}`}>
                    {t.completed && <CheckCircle className="w-4 h-4 text-white" />}
                </div>
                <div>
                    <p className={`font-bold text-sm transition-colors ${t.completed ? 'text-green-800 line-through decoration-green-500/50' : 'text-gray-700'}`}>{t.text}</p>
                    <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider bg-gray-50 px-2 py-0.5 rounded mt-1 inline-block">{t.type}</span>
                </div>
            </button>
        ))}
       </div>
       
       <button className="w-full py-3 border-2 border-dashed border-gray-200 rounded-2xl text-gray-400 font-bold text-sm hover:bg-gray-50 hover:border-gray-300 transition-all">
          + Add New Habit
       </button>
    </div>
  );
};