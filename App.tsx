import React, { useState, useEffect } from 'react';
import { Home, MessageCircle, Heart, Grid, User, Crown, Menu, Sparkles, Calendar, Smartphone } from 'lucide-react';
import { Screen, UserProfile } from './types';
import ChatScreen from './screens/ChatScreen';
import WellnessScreen from './screens/WellnessScreen';
import ToolsScreen from './screens/ToolsScreen';
import ProfileScreen from './screens/ProfileScreen';
import LanguageScreen from './screens/LanguageScreen';
import PremiumScreen from './screens/PremiumScreen';
import ReminderScreen from './screens/ReminderScreen';

const StartPage = ({ onLogin }: { onLogin: (data: {name: string, age: string, mobile: string}) => void }) => {
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [mobile, setMobile] = useState('');
  const [focusedField, setFocusedField] = useState<string | null>(null);

  return (
    <div className="fixed inset-0 w-full h-full bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-100 overflow-y-auto overflow-x-hidden font-sans selection:bg-pink-200 selection:text-pink-900">
      
      {/* Animated Background Shapes - Fixed to stay in background */}
      <div className="fixed top-[-10%] left-[-10%] w-96 h-96 bg-purple-300/30 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob pointer-events-none"></div>
      <div className="fixed top-[-10%] right-[-10%] w-96 h-96 bg-yellow-200/30 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-2000 pointer-events-none"></div>
      <div className="fixed bottom-[-20%] left-[20%] w-96 h-96 bg-pink-300/30 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-4000 pointer-events-none"></div>

      {/* Main Scrollable Content Container */}
      <div className="min-h-full w-full flex flex-col items-center justify-between p-4 relative z-10">
         
         <div className="w-full flex-1 flex flex-col items-center justify-center animate-fade-in-up py-8 md:py-12">
            
            {/* Logo / Mascot Area */}
            <div className="relative mb-6 group shrink-0">
               <div className="absolute -inset-1 bg-gradient-to-r from-pink-600 to-purple-600 rounded-full blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
               <div className="relative w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-xl">
                  <span className="text-4xl animate-bounce-slow">👩🏻‍🦰</span>
               </div>
            </div>

            <div className="text-center mb-8 shrink-0">
               <h1 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600 mb-2 drop-shadow-sm tracking-tighter">
                 Swathi
               </h1>
               <p className="text-gray-500 font-bold text-lg tracking-wide uppercase text-[10px] letter-spacing-[0.2em]">
                 Your AI Companion
               </p>
            </div>

            {/* Card */}
            <div className="w-full max-w-sm bg-white/40 backdrop-blur-2xl p-6 rounded-[2rem] shadow-2xl border border-white/50 space-y-4 relative overflow-hidden shrink-0">
               {/* Glossy overlay */}
               <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/40 to-transparent pointer-events-none"></div>

               <div className={`relative transition-all duration-300 ${focusedField === 'name' ? 'scale-105' : 'scale-100'}`}>
                   <User className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors ${focusedField === 'name' ? 'text-pink-500' : 'text-gray-400'}`} />
                   <input 
                     type="text" 
                     value={name} 
                     onChange={(e) => setName(e.target.value)} 
                     onFocus={() => setFocusedField('name')}
                     onBlur={() => setFocusedField(null)}
                     placeholder="What's your name?" 
                     className="w-full bg-white/70 border border-white/50 rounded-2xl pl-12 pr-4 py-3 text-gray-800 font-bold placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-400/50 shadow-sm transition-all"
                   />
               </div>

               <div className={`relative transition-all duration-300 ${focusedField === 'age' ? 'scale-105' : 'scale-100'}`}>
                   <Calendar className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors ${focusedField === 'age' ? 'text-purple-500' : 'text-gray-400'}`} />
                   <input 
                     type="number" 
                     value={age} 
                     onChange={(e) => setAge(e.target.value)} 
                     onFocus={() => setFocusedField('age')}
                     onBlur={() => setFocusedField(null)}
                     placeholder="Age" 
                     className="w-full bg-white/70 border border-white/50 rounded-2xl pl-12 pr-4 py-3 text-gray-800 font-bold placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-400/50 shadow-sm transition-all"
                   />
               </div>

               <div className={`relative transition-all duration-300 ${focusedField === 'mobile' ? 'scale-105' : 'scale-100'}`}>
                   <Smartphone className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors ${focusedField === 'mobile' ? 'text-teal-500' : 'text-gray-400'}`} />
                   <input 
                     type="tel" 
                     value={mobile} 
                     onChange={(e) => setMobile(e.target.value)} 
                     onFocus={() => setFocusedField('mobile')}
                     onBlur={() => setFocusedField(null)}
                     placeholder="Mobile Number" 
                     className="w-full bg-white/70 border border-white/50 rounded-2xl pl-12 pr-4 py-3 text-gray-800 font-bold placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-400/50 shadow-sm transition-all"
                   />
               </div>

               <button 
                 onClick={() => onLogin({name, age, mobile})} 
                 disabled={!name || !age || mobile.length < 10} 
                 className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white font-black text-lg py-3.5 rounded-2xl shadow-lg shadow-pink-500/30 hover:shadow-pink-500/50 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 disabled:scale-100 disabled:shadow-none mt-2 group relative overflow-hidden"
               >
                 <span className="relative z-10 flex items-center justify-center gap-2">
                   Start Journey <Sparkles className="w-5 h-5 animate-pulse" />
                 </span>
                 <div className="absolute inset-0 bg-gradient-to-r from-pink-600 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
               </button>
            </div>
         </div>
         
         {/* Footer */}
         <div className="pt-4 pb-6 text-center animate-fade-in delay-500 shrink-0 w-full z-20">
            <div className="inline-block relative transform hover:scale-105 transition-transform duration-500 cursor-default">
               <div className="absolute -inset-1 bg-gradient-to-r from-teal-400 to-purple-400 rounded-xl blur opacity-30"></div>
               <div className="relative bg-white/60 backdrop-blur-md px-8 py-3 rounded-2xl border border-white/60 shadow-lg">
                  <p className="text-[10px] font-bold tracking-[0.3em] uppercase text-gray-500 mb-0.5">Developed by</p>
                  <h3 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-600 via-purple-600 to-pink-600 drop-shadow-sm tracking-tighter leading-none pb-1" style={{fontFamily: 'system-ui, -apple-system, sans-serif'}}>
                    NAVEEN
                  </h3>
               </div>
            </div>
         </div>
      </div>

      <style>{`
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
        .animate-bounce-slow {
           animation: bounce 3s infinite;
        }
      `}</style>
    </div>
  );
};

export default function App() {
  const [loading, setLoading] = useState(true);
  const [currentScreen, setCurrentScreen] = useState<Screen>(Screen.HOME);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [initialTool, setInitialTool] = useState<string | null>(null);

  useEffect(() => {
    try {
      const savedUser = localStorage.getItem('swathi_user');
      let userObj: UserProfile | null = null;
      if (savedUser) { userObj = JSON.parse(savedUser); }
      if (userObj && userObj.isLoggedIn) { setIsLoggedIn(true); } 
    } catch (e) {} finally { setTimeout(() => setLoading(false), 1000); }
  }, []);

  const handleLogin = (data: {name: string, age: string, mobile: string}) => {
    const user: UserProfile = { name: data.name, age: parseInt(data.age), mobile: data.mobile, isLoggedIn: true, targetLanguage: 'English', isPremium: false };
    localStorage.setItem('swathi_user', JSON.stringify(user));
    setIsLoggedIn(true);
  };

  const navigateToTool = (toolId: string) => { setInitialTool(toolId); setCurrentScreen(Screen.TOOLS); };

  if (loading) return <div className="h-screen w-full flex items-center justify-center"><Heart className="w-12 h-12 text-pink-400 animate-bounce" fill="currentColor" /></div>;
  if (!isLoggedIn) return <StartPage onLogin={handleLogin} />;

  const renderScreen = () => {
    switch (currentScreen) {
      case Screen.CHAT: return <ChatScreen />;
      case Screen.WELLNESS: return <WellnessScreen />;
      case Screen.TOOLS: return <ToolsScreen initialTool={initialTool} />;
      case Screen.PROFILE: return <ProfileScreen />;
      case Screen.LANGUAGE: return <LanguageScreen />;
      case Screen.PREMIUM: return <PremiumScreen onBack={() => setCurrentScreen(Screen.HOME)} />;
      case Screen.REMINDERS: return <ReminderScreen onBack={() => setCurrentScreen(Screen.HOME)} />;
      default: return <HomeScreen onNavigate={setCurrentScreen} onNavigateTool={navigateToTool} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 max-w-md mx-auto shadow-2xl overflow-hidden flex flex-col relative">
      <header className="bg-white/80 backdrop-blur-md px-4 py-3 flex items-center justify-between sticky top-0 z-10 border-b border-pink-100">
        <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-pink-500 to-teal-500">Swathi</h1>
        {currentScreen !== Screen.PREMIUM && <button onClick={() => setCurrentScreen(Screen.PREMIUM)} className="text-xs bg-gradient-to-r from-amber-200 to-yellow-400 text-yellow-900 px-3 py-1 rounded-full font-bold shadow-sm flex items-center gap-1"><Crown className="w-3 h-3" /> Premium</button>}
      </header>
      <main className="flex-1 overflow-y-auto pb-20 scroll-smooth">{renderScreen()}</main>
      <nav className="absolute bottom-0 w-full bg-white border-t border-gray-100 flex justify-between px-2 pb-safe z-20">
        {[
            {s: Screen.HOME, i: Home, l: 'Home'}, {s: Screen.CHAT, i: MessageCircle, l: 'Chat'}, 
            {s: Screen.WELLNESS, i: Heart, l: 'Wellness'}, {s: Screen.TOOLS, i: Grid, l: 'Tools'}, 
            {s: Screen.PROFILE, i: User, l: 'Profile'}
        ].map(b => (
            <button key={b.l} onClick={() => setCurrentScreen(b.s)} className={`flex flex-col items-center justify-center w-full py-2 transition-colors ${currentScreen === b.s ? 'text-pink-500' : 'text-gray-400'}`}>
                <b.i className={`w-6 h-6 mb-1 ${currentScreen === b.s ? 'fill-current' : ''}`} />
                <span className="text-[10px] font-medium">{b.l}</span>
            </button>
        ))}
      </nav>
    </div>
  );
}

const HomeScreen = ({ onNavigate, onNavigateTool }: { onNavigate: (s: Screen) => void, onNavigateTool: (t: string) => void }) => {
    const hours = new Date().getHours();
    const greeting = hours < 12 ? "Good Morning" : hours < 18 ? "Good Afternoon" : "Good Evening";
    const [name, setName] = useState('Friend');

    useEffect(() => {
        try {
            const saved = localStorage.getItem('swathi_user');
            if (saved) {
                const u = JSON.parse(saved);
                if (u.name) setName(u.name);
            }
        } catch(e) {}
    }, []);

    return (
        <div className="p-4 space-y-5">
            <div className="bg-gradient-to-r from-pink-200 to-rose-100 rounded-3xl p-6 shadow-sm">
                <h2 className="text-2xl font-bold text-pink-900">{greeting}, {name}!</h2>
                <p className="text-pink-700 mt-1">Ready to improve your day?</p>
                <button onClick={() => onNavigate(Screen.CHAT)} className="mt-4 bg-white text-pink-600 px-6 py-2 rounded-full font-semibold shadow-sm hover:bg-pink-50 transition">Talk to Swathi</button>
            </div>
            
            <button onClick={() => onNavigate(Screen.LANGUAGE)} className="w-full bg-teal-50 p-5 rounded-2xl border border-teal-100 flex items-center gap-4 shadow-sm hover:shadow-md transition group">
                <div className="w-12 h-12 bg-teal-100 rounded-full flex items-center justify-center text-2xl">🗣️</div>
                <div className="text-left"><h3 className="font-bold text-teal-900 text-lg">Learn Language</h3><p className="text-teal-600 text-xs">Grammar, Vocabulary & Practice</p></div>
            </button>
            
            <button onClick={() => onNavigateTool('nutri')} className="w-full bg-green-50 p-5 rounded-2xl border border-green-100 flex items-center gap-4 shadow-sm hover:shadow-md transition group">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center text-2xl">🥗</div>
                <div className="text-left"><h3 className="font-bold text-green-900 text-lg">Nutri Scan</h3><p className="text-green-600 text-xs">Check Calories & Vitamins</p></div>
            </button>

            <button onClick={() => onNavigate(Screen.REMINDERS)} className="w-full bg-indigo-50 p-5 rounded-2xl border border-indigo-100 flex items-center gap-4 shadow-sm hover:shadow-md transition group">
                <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center text-2xl">🔔</div>
                <div className="text-left"><h3 className="font-bold text-indigo-900 text-lg">Reminders</h3><p className="text-indigo-600 text-xs">Tasks, Wishes & Occasions</p></div>
            </button>

            <div className="grid grid-cols-2 gap-4">
                <button onClick={() => onNavigateTool('wishes')} className="bg-pink-50 p-4 rounded-2xl border border-pink-100 flex flex-col items-center gap-2 shadow-sm hover:bg-pink-100 transition"><span className="text-2xl">💌</span><span className="font-bold text-pink-800 text-sm">Greeting Card</span></button>
                <button onClick={() => onNavigateTool('price')} className="bg-blue-50 p-4 rounded-2xl border border-blue-100 flex flex-col items-center gap-2 shadow-sm hover:bg-blue-100 transition"><span className="text-2xl">🏷️</span><span className="font-bold text-blue-800 text-sm">Price Check</span></button>
            </div>
        </div>
    );
}