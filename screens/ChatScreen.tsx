import React, { useState, useRef, useEffect } from 'react';
import { Send, Volume2, Sparkles, MessageSquare } from 'lucide-react';
import { GeminiService } from '../services/geminiService';
import { ChatMessage } from '../types';

export default function ChatScreen() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [learningLang, setLearningLang] = useState<string | null>(null);
  const [userName, setUserName] = useState<string>('Friend');
  const [quickReplies, setQuickReplies] = useState<string[]>(["Motivate me", "Wellness Check", "Fun Fact"]);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContextClass) audioContextRef.current = new AudioContextClass();
    const savedMsgs = localStorage.getItem('swathi_chat_history');
    if (savedMsgs) setMessages(JSON.parse(savedMsgs));
    const savedUser = localStorage.getItem('swathi_user');
    if (savedUser) {
        const u = JSON.parse(savedUser);
        setLearningLang(u.learningLanguage || null);
        if(u.name) setUserName(u.name);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('swathi_chat_history', JSON.stringify(messages));
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const playAudio = async (base64Audio: string) => {
    if (!audioContextRef.current) return;
    if (audioContextRef.current.state === 'suspended') await audioContextRef.current.resume();
    GeminiService.playAudio(base64Audio);
  };

  const handleSend = async (text: string = input) => {
    if (!text.trim()) return;
    const userMsg: ChatMessage = { id: Date.now().toString(), sender: 'user', text: text, timestamp: Date.now() };
    const aiMsgId = (Date.now() + 1).toString();
    const history = [...messages];
    setMessages(prev => [...prev, userMsg, { id: aiMsgId, sender: 'ai', text: '', timestamp: Date.now() }]);
    setInput('');
    setLoading(true);

    let accumulatedRaw = "";
    let separatorFound = false;

    try {
      const stream = GeminiService.streamChatResponse(history, text, { learningLanguage: learningLang, userName });
      for await (const chunk of stream) {
        accumulatedRaw += chunk;
        if (!separatorFound && accumulatedRaw.includes("|||")) {
            separatorFound = true;
            const parts = accumulatedRaw.split("|||");
            GeminiService.generateTeluguSpeech(parts[0]).then(audio => {
                if(audio) setMessages(prev => prev.map(m => m.id === aiMsgId ? { ...m, audio } : m));
            });
            setMessages(prev => prev.map(m => m.id === aiMsgId ? { ...m, text: parts[1] } : m));
        } else if (separatorFound) {
            const parts = accumulatedRaw.split("|||");
            setMessages(prev => prev.map(m => m.id === aiMsgId ? { ...m, text: parts[1] } : m));
        }
        setLoading(false);
      }
      if(!separatorFound) setMessages(prev => prev.map(m => m.id === aiMsgId ? { ...m, text: accumulatedRaw } : m));
    } catch (e) {
      setMessages(prev => prev.map(m => m.id === aiMsgId ? { ...m, text: "Error." } : m));
    } finally { setLoading(false); }
  };

  const suggestions = [
      { icon: "🥗", text: "Healthy diet plan" },
      { icon: "🧘‍♀️", text: "Stress relief tips" },
      { icon: "🥘", text: "Quick dinner recipe" },
      { icon: "🗣️", text: "Learn Telugu basics" }
  ];

  return (
    <div className="flex flex-col h-full bg-gray-50 relative">
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {messages.length === 0 ? (
           <div className="flex flex-col h-full justify-center items-center opacity-80 space-y-8 animate-fade-in-up">
              <div className="text-center space-y-2">
                 <div className="w-20 h-20 bg-gradient-to-tr from-pink-200 to-purple-200 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce shadow-lg shadow-pink-100">
                    <Sparkles className="w-10 h-10 text-purple-600" />
                 </div>
                 <h3 className="text-2xl font-black text-gray-800">Hello, {userName}!</h3>
                 <p className="text-gray-500 font-medium">What's on your mind today?</p>
              </div>
              <div className="grid grid-cols-2 gap-3 w-full max-w-sm">
                 {suggestions.map((s, i) => (
                    <button key={i} onClick={() => handleSend(s.text)} className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:border-pink-300 hover:scale-105 transition-all text-left group">
                       <span className="text-2xl mb-2 block group-hover:scale-110 transition-transform">{s.icon}</span>
                       <span className="text-xs font-bold text-gray-600 group-hover:text-pink-600 uppercase tracking-wide">{s.text}</span>
                    </button>
                 ))}
              </div>
           </div>
        ) : (
           <>
            {messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[90%] rounded-2xl p-5 shadow-sm ${msg.sender === 'user' ? 'bg-pink-500 text-white rounded-tr-none' : 'bg-white text-gray-800 rounded-tl-none border border-gray-100'}`}>
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                  {msg.audio && msg.sender === 'ai' && (
                    <button onClick={() => playAudio(msg.audio!)} className="mt-2 text-xs bg-pink-50 text-pink-600 px-2 py-1 rounded flex items-center gap-1">
                      <Volume2 className="w-3 h-3" /> Listen
                    </button>
                  )}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
           </>
        )}
      </div>
      
      {messages.length > 0 && (
         <div className="bg-gray-50 px-4 py-3 flex gap-3 overflow-x-auto no-scrollbar border-t border-gray-100/50">
           {quickReplies.map((btn, i) => <button key={i} onClick={() => handleSend(btn)} className="bg-white border border-pink-200 text-pink-700 px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap shadow-sm hover:bg-pink-50">{btn}</button>)}
         </div>
      )}

      <div className="p-4 bg-white border-t border-gray-100 flex gap-3 items-center shadow-lg">
        <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSend()} placeholder="Type..." className="flex-1 bg-gray-50 border border-gray-200 rounded-full px-6 py-4 text-lg focus:outline-none focus:ring-2 focus:ring-pink-200" />
        <button onClick={() => handleSend()} className="p-4 bg-pink-500 text-white rounded-full shadow-md"><Send className="w-6 h-6" /></button>
      </div>
    </div>
  );
}