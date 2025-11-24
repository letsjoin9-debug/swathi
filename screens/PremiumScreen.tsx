import React from 'react';
import { Crown, Check, ArrowLeft } from 'lucide-react';

export default function PremiumScreen({ onBack }: { onBack: () => void }) {
  return (
    <div className="h-full flex flex-col bg-gradient-to-br from-yellow-50 to-amber-50 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse"></div>
      
      <div className="p-4 z-10">
        <button onClick={onBack} className="p-2 bg-white/50 rounded-full hover:bg-white transition-colors">
          <ArrowLeft className="w-6 h-6 text-gray-700" />
        </button>
      </div>

      <div className="flex-1 flex flex-col items-center p-6 text-center z-10 overflow-y-auto">
        <div className="w-20 h-20 bg-gradient-to-br from-yellow-300 to-amber-500 rounded-full flex items-center justify-center shadow-lg mb-6 animate-bounce">
          <Crown className="w-10 h-10 text-white" />
        </div>
        
        <h2 className="text-3xl font-black text-amber-900 mb-2">Swathi Premium</h2>
        <p className="text-amber-700 mb-8 font-medium">Unlock the full power of your AI friend.</p>

        <div className="w-full max-w-sm bg-white/80 backdrop-blur-md rounded-2xl p-6 shadow-xl border border-white mb-8">
          <ul className="space-y-4 text-left">
             {[
               "Unlimited Chat Messages",
               "Advanced Language Tutor",
               "Unlimited Nutri Scans",
               "Ad-free Experience",
               "Priority Support"
             ].map((feature, i) => (
               <li key={i} className="flex items-center gap-3">
                 <div className="bg-green-100 p-1 rounded-full text-green-600">
                   <Check className="w-4 h-4" />
                 </div>
                 <span className="font-bold text-gray-700">{feature}</span>
               </li>
             ))}
          </ul>
        </div>

        <button className="w-full max-w-sm bg-gradient-to-r from-amber-400 to-orange-500 text-white font-bold text-lg py-4 rounded-xl shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all">
          Upgrade Now - ₹199/mo
        </button>
        <p className="text-xs text-amber-600/60 mt-4">Cancel anytime. Terms apply.</p>
      </div>
    </div>
  );
}