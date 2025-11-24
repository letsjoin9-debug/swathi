import React, { useEffect, useState } from 'react';
import { User, Settings, Award, BookOpen, XCircle } from 'lucide-react';
import { UserProfile } from '../types';

export default function ProfileScreen() {
  const [profile, setProfile] = useState<UserProfile>({
    name: 'Friend',
    age: 24,
    targetLanguage: 'English',
    learningLanguage: null,
    isPremium: false
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem('swathi_user');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') setProfile(parsed);
      }
    } catch(e) { console.error(e) }
  }, []);

  const saveProfile = (updates: Partial<UserProfile>) => {
    const updated = { ...profile, ...updates };
    setProfile(updated);
    localStorage.setItem('swathi_user', JSON.stringify(updated));
  };

  const clearLearning = () => {
    saveProfile({ learningLanguage: null });
  };

  return (
    <div className="p-4 space-y-6">
      <div className="flex flex-col items-center">
        <div className="w-24 h-24 bg-pink-100 rounded-full flex items-center justify-center text-4xl mb-4 border-4 border-white shadow-lg">
          👩🏻
        </div>
        <input 
          value={profile.name}
          onChange={(e) => saveProfile({ name: e.target.value })}
          className="text-2xl font-bold text-center bg-transparent border-b border-transparent focus:border-pink-300 focus:outline-none max-w-[200px]"
        />
        <p className="text-gray-500 text-sm">Target: {profile.targetLanguage}</p>
      </div>

      {profile.learningLanguage && (
         <div className="bg-teal-50 border border-teal-100 p-4 rounded-xl flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-3">
               <div className="w-10 h-10 bg-teal-100 rounded-full flex items-center justify-center text-teal-600">
                  <BookOpen className="w-5 h-5" />
               </div>
               <div>
                 <p className="text-xs text-teal-600 font-bold uppercase">Currently Learning</p>
                 <p className="text-lg font-bold text-teal-800">{profile.learningLanguage}</p>
               </div>
            </div>
            <button 
              onClick={clearLearning}
              className="text-gray-400 hover:text-red-500 transition"
              title="Stop Learning"
            >
              <XCircle className="w-6 h-6" />
            </button>
         </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white p-4 rounded-xl shadow-sm text-center border border-gray-100">
          <h4 className="text-2xl font-bold text-pink-500">7</h4>
          <p className="text-xs text-gray-400">Day Streak</p>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm text-center border border-gray-100">
           <h4 className="text-2xl font-bold text-teal-500">12</h4>
           <p className="text-xs text-gray-400">Tasks Done</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex items-center justify-between">
          <span className="flex items-center gap-3 text-gray-700">
            <Settings className="w-5 h-5 text-gray-400" /> Settings
          </span>
        </div>
        <div className="p-4 border-b border-gray-100 flex items-center justify-between">
           <span className="flex items-center gap-3 text-gray-700">
            <Award className="w-5 h-5 text-gray-400" /> Achievements
          </span>
        </div>
        <div className="p-4 bg-gray-50 text-center">
           <button className="text-red-400 text-sm font-medium">Log Out</button>
        </div>
      </div>
    </div>
  );
}