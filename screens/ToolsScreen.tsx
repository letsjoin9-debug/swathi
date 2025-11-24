import React, { useState, useEffect } from 'react';
import { Camera, ShoppingCart, Loader2, Utensils, MessageSquareHeart, Copy, Check, Share2, Search, AlertCircle, Zap, Activity, Heart, Info, Book, Upload } from 'lucide-react';
import { GeminiService } from '../services/geminiService';
import { Recipe, ProductPrice, FoodNutrition } from '../types';

export default function ToolsScreen({ initialTool }: { initialTool?: string | null }) {
  const [activeTool, setActiveTool] = useState<'photo' | 'price' | 'nutri' | 'wishes'>('nutri');
  useEffect(() => { if (initialTool && initialTool !== 'reminders') setActiveTool(initialTool as any); }, [initialTool]);
  
  return (
    <div className="p-4 h-full flex flex-col">
       <div className="grid grid-cols-4 gap-2 mb-4 shrink-0">
         {[
           { id: 'nutri', icon: Utensils, label: 'Nutri Scan' },
           { id: 'wishes', icon: MessageSquareHeart, label: 'Greetings' },
           { id: 'photo', icon: Camera, label: 'Dish AI' },
           { id: 'price', icon: ShoppingCart, label: 'Prices' },
         ].map((tool) => (
           <button key={tool.id} onClick={() => setActiveTool(tool.id as any)} className={`flex flex-col items-center justify-center p-2 rounded-xl transition-all border shadow-sm ${activeTool === tool.id ? 'bg-pink-50 border-pink-200 text-pink-700 ring-1 ring-pink-200' : 'bg-white border-gray-100 text-gray-500 hover:bg-gray-50'}`}>
             <div className={`p-1.5 rounded-full mb-1 ${activeTool === tool.id ? 'bg-white shadow-sm' : 'bg-gray-100'}`}><tool.icon className={`w-5 h-5 ${activeTool === tool.id ? 'text-pink-500' : 'text-gray-400'}`} /></div>
             <span className="text-[10px] font-bold uppercase tracking-wide">{tool.label}</span>
           </button>
         ))}
       </div>
       <div className="flex-1 overflow-y-auto pb-10">
         {activeTool === 'photo' && <PhotoDishTool />}
         {activeTool === 'price' && <PriceFinderTool />}
         {activeTool === 'nutri' && <NutriScanTool />}
         {activeTool === 'wishes' && <GreetingGeneratorTool />}
       </div>
    </div>
  );
}

const GreetingGeneratorTool = () => {
  const [occasion, setOccasion] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [senderName, setSenderName] = useState('');
  const [tone, setTone] = useState('Friendly');
  const [results, setResults] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('swathi_user');
      if (saved) {
        const u = JSON.parse(saved);
        if (u.name) setSenderName(u.name);
      }
    } catch (e) {}
  }, []);

  const generate = async () => {
    if (!occasion || !recipientName || !senderName) return;
    setLoading(true);
    setResults([]);
    const messages = await GeminiService.generateGreetings(occasion, recipientName, senderName, tone);
    setResults(messages);
    setLoading(false);
  };

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const shareToWhatsApp = (text: string) => {
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank");
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
        <h3 className="font-bold text-gray-700 mb-1 flex items-center gap-2"><MessageSquareHeart className="w-5 h-5 text-pink-500" /> Send a Greeting Card</h3>
        <p className="text-xs text-pink-400 font-bold mb-4 ml-7">Make your dear one happy!</p>
        
        <div className="space-y-3">
          <div><label className="text-xs font-bold text-gray-400 uppercase ml-1">Occasion</label><input value={occasion} onChange={(e) => setOccasion(e.target.value)} placeholder="e.g. Birthday" className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-200" /></div>
          <div className="flex gap-3"><div className="flex-1"><label className="text-xs font-bold text-gray-400 uppercase ml-1">To</label><input value={recipientName} onChange={(e) => setRecipientName(e.target.value)} placeholder="Name" className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-200" /></div><div className="flex-1"><label className="text-xs font-bold text-gray-400 uppercase ml-1">From</label><input value={senderName} onChange={(e) => setSenderName(e.target.value)} placeholder="You" className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-200" /></div></div>
          <div><label className="text-xs font-bold text-gray-400 uppercase ml-1">Tone</label><select value={tone} onChange={(e) => setTone(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-200"><option>Friendly</option><option>Funny</option><option>Romantic</option><option>Formal</option></select></div>
          <button onClick={generate} disabled={!occasion || !recipientName || !senderName || loading} className="w-full bg-gradient-to-r from-pink-500 to-rose-500 text-white py-3 rounded-xl font-bold shadow-md hover:opacity-90 transition disabled:opacity-50 flex justify-center items-center gap-2">{loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Create Card"}</button>
        </div>
      </div>
      {results.length > 0 && (
        <div className="space-y-4">
          <h4 className="font-bold text-gray-600 ml-2 text-sm">Your Cards</h4>
          {results.map((msg, idx) => (
            <div key={idx} className="bg-gradient-to-b from-pink-50 to-white p-6 rounded-xl border border-pink-200 relative group shadow-sm text-center">
              <div className="text-3xl mb-3">💌</div>
              <p className="text-gray-800 text-base leading-relaxed whitespace-pre-wrap font-medium italic mb-4">"{msg}"</p>
              <div className="text-sm text-pink-500 font-bold">~ {senderName}</div>
              
              <div className="flex gap-2 justify-center mt-4 pt-3 border-t border-pink-100">
                <button onClick={() => copyToClipboard(msg, idx)} className="flex items-center gap-1.5 bg-white px-4 py-2 rounded-full text-xs font-bold text-gray-500 shadow-sm hover:text-pink-500 border border-gray-100 transition">{copiedIndex === idx ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />} Copy</button>
                <button onClick={() => shareToWhatsApp(msg)} className="flex items-center gap-1.5 bg-green-500 px-4 py-2 rounded-full text-xs font-bold text-white shadow-sm hover:bg-green-600 transition"><Share2 className="w-3.5 h-3.5" /> WhatsApp</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const NutriScanTool = () => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<FoodNutrition | null>(null);
  const [loadingMsg, setLoadingMsg] = useState("Analyzing...");

  useEffect(() => {
    if (!loading) return;
    const msgs = ["Checking vitamins...", "Counting calories...", "Consulting nutritionist...", "Finding benefits..."];
    let i = 0;
    const interval = setInterval(() => {
        setLoadingMsg(msgs[i % msgs.length]);
        i++;
    }, 800);
    return () => clearInterval(interval);
  }, [loading]);

  const handleScan = async () => {
    if (!input) return;
    setLoading(true);
    setResult(null);
    const res = await GeminiService.analyzeFoodNutrition({ type: 'text', value: input });
    setResult(res);
    setLoading(false);
  };

  return (
    <div className="space-y-4 animate-fade-in">
       <div className="bg-white p-5 rounded-3xl shadow-lg border border-gray-100">
          <div className="flex items-center gap-2 mb-3">
             <div className="bg-green-100 p-2 rounded-full text-green-600"><Utensils className="w-5 h-5" /></div>
             <h3 className="font-bold text-gray-800">Your Nutrition Buddy</h3>
          </div>
          <textarea value={input} onChange={(e) => setInput(e.target.value)} placeholder="Search a food (e.g. Carrot) or health goal (e.g. Improve Blood)..." className="w-full bg-gray-50 border border-gray-200 rounded-xl p-4 text-base focus:outline-none focus:ring-2 focus:ring-green-300 transition-all resize-none font-medium text-gray-700" rows={2} />
          <button onClick={handleScan} disabled={loading || !input} className="w-full mt-3 bg-gradient-to-r from-green-500 to-teal-500 text-white py-3.5 rounded-xl font-bold hover:shadow-lg disabled:opacity-50 transition-all flex justify-center items-center gap-2">
            {loading ? <><Loader2 className="w-5 h-5 animate-spin" /> {loadingMsg}</> : 'Ask Buddy'}
          </button>
       </div>

       {result && (
         <div className="space-y-4 animate-fade-in-up">
            <div className="bg-white p-5 rounded-3xl shadow-sm border border-green-50 relative overflow-hidden">
               <div className="absolute top-0 right-0 w-32 h-32 bg-green-50 rounded-full -mr-10 -mt-10 opacity-50 blur-xl"></div>
               <h4 className="font-bold text-xl text-green-900 mb-4 relative z-10 flex items-center gap-2">
                 {result.type === 'condition' ? 'Suggestions for' : 'About'} <span className="underline decoration-green-300">{input}</span>
               </h4>

               {/* Add Recommended Foods Section */}
               {result.recommendedFoods && result.recommendedFoods.length > 0 && (
                 <div className="bg-yellow-50 p-4 rounded-2xl border border-yellow-100 mb-4 shadow-sm">
                    <div className="flex items-center gap-2 mb-3">
                       <Zap className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                       <span className="font-bold text-yellow-800 uppercase tracking-wide text-sm">Best Foods For You</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {result.recommendedFoods.map((f, i) => (
                        <div key={i} className="bg-white px-3 py-1.5 rounded-lg border border-yellow-200 text-yellow-800 font-bold text-sm shadow-sm flex items-center gap-1">
                          <Check className="w-3 h-3 text-yellow-500" /> {f}
                        </div>
                      ))}
                    </div>
                 </div>
               )}

               <div className="grid grid-cols-2 gap-3 mb-4">
                  {result.calories && (
                    <div className="bg-orange-50 p-4 rounded-2xl border border-orange-100 flex flex-col items-center text-center">
                       <Zap className="w-6 h-6 text-orange-500 mb-1" />
                       <span className="text-xs font-bold text-orange-400 uppercase tracking-wide">Energy</span>
                       <span className="font-black text-orange-700 text-lg">{result.calories}</span>
                    </div>
                  )}
                   {(result.vitamins?.length > 0 || result.minerals?.length > 0) && (
                    <div className="bg-teal-50 p-4 rounded-2xl border border-teal-100 flex flex-col items-center text-center col-span-1">
                       <Activity className="w-6 h-6 text-teal-500 mb-1" />
                       <span className="text-xs font-bold text-teal-400 uppercase tracking-wide">Nutrients</span>
                       <div className="font-bold text-teal-700 text-sm leading-tight mt-1 line-clamp-2">
                          {[...(result.vitamins||[]), ...(result.minerals||[])].join(', ')}
                       </div>
                    </div>
                  )}
               </div>

               {/* Highlighted Uses Section */}
               {result.uses && (
                 <div className="bg-indigo-50 p-4 rounded-2xl border border-indigo-100 mb-4 shadow-sm">
                    <div className="flex items-center gap-2 mb-2">
                       <Book className="w-5 h-5 text-indigo-500" />
                       <span className="font-bold text-indigo-800 uppercase tracking-wide text-sm">Main Uses</span>
                    </div>
                    <p className="text-indigo-900 text-sm leading-relaxed font-semibold">
                       {result.uses}
                    </p>
                 </div>
               )}

               {result.benefits && (
                 <div className="bg-pink-50 p-4 rounded-2xl border border-pink-100 mb-4">
                    <div className="flex items-center gap-2 mb-2">
                       <Heart className="w-5 h-5 text-pink-500" />
                       <span className="font-bold text-pink-800">Benefits</span>
                    </div>
                    <p className="text-pink-900/80 text-sm leading-relaxed font-medium">
                       {result.benefits}
                    </p>
                 </div>
               )}

               {/* Health Tips - Enhanced */}
               {(result.healthTips || result.suggestions) && (
                 <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100 shadow-sm mb-4">
                    <div className="flex items-center gap-2 mb-2">
                       <Info className="w-5 h-5 text-blue-600" />
                       <span className="font-bold text-blue-800">Health Tip</span>
                    </div>
                     <p className="text-blue-900 text-sm leading-relaxed font-medium">
                       {result.healthTips}
                       {result.healthTips && result.suggestions && <br/>}
                       {result.healthTips && result.suggestions && <br/>}
                       {result.suggestions}
                     </p>
                 </div>
               )}

               {/* Warnings */}
               {result.warnings && (
                 <div className="bg-red-50 p-4 rounded-2xl border border-red-100 shadow-sm">
                    <div className="flex items-center gap-2 mb-2">
                       <AlertCircle className="w-5 h-5 text-red-500" />
                       <span className="font-bold text-red-800">Note</span>
                    </div>
                    <p className="text-red-900/80 text-sm leading-relaxed font-medium">
                       {result.warnings}
                    </p>
                 </div>
               )}
               
               {result.teluguScript && (
                  <div className="mt-4 text-center">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">In Telugu</span>
                    <p className="text-gray-600 font-medium">{result.teluguScript}</p>
                  </div>
               )}
            </div>
         </div>
       )}
    </div>
  );
};

const PhotoDishTool = () => {
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [recipes, setRecipes] = useState<Recipe[]>([]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const analyze = async () => {
    if (!image) return;
    setLoading(true);
    const base64 = image.split(',')[1];
    const res = await GeminiService.analyzeFoodImage(base64);
    setRecipes(res);
    setLoading(false);
  };

  return (
    <div className="space-y-4 animate-fade-in">
       <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 text-center">
          {image ? <img src={image} className="w-full h-48 object-cover rounded-lg mb-3" /> : <div className="h-48 bg-gray-50 rounded-lg flex items-center justify-center text-gray-400 mb-3"><Camera className="w-8 h-8" /></div>}
          <label className="block w-full bg-pink-50 text-pink-600 py-2 rounded-lg cursor-pointer font-bold text-sm mb-2"><Upload className="w-4 h-4 inline mr-2"/> Upload Photo <input type="file" className="hidden" accept="image/*" onChange={handleFileChange}/></label>
          <button onClick={analyze} disabled={!image || loading} className="w-full bg-pink-500 text-white py-2 rounded-lg font-bold disabled:opacity-50">{loading ? 'Analyzing...' : 'Identify Dish'}</button>
       </div>
       <div className="space-y-3">
         {recipes.map((r, i) => (
           <div key={i} className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm">
             <h4 className="font-bold text-gray-800">{r.name}</h4>
             <div className="flex gap-2 text-xs text-gray-500 mt-1 mb-2"><span>⏱ {r.time}</span><span>🔥 {r.calories}</span></div>
             <p className="text-xs text-gray-600 line-clamp-2">{Array.isArray(r.steps) ? r.steps.join(', ') : r.steps}</p>
           </div>
         ))}
       </div>
    </div>
  );
};

const PriceFinderTool = () => {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<ProductPrice | null>(null);
  const [loading, setLoading] = useState(false);

  const search = async () => {
    if(!query) return;
    setLoading(true);
    const res = await GeminiService.comparePrices(query);
    setResult(res);
    setLoading(false);
  }

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex gap-2">
         <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Product name..." className="flex-1 bg-gray-50 rounded-lg px-3 py-2 text-sm focus:outline-none" />
         <button onClick={search} disabled={loading || !query} className="bg-blue-500 text-white p-2 rounded-lg disabled:opacity-50"><Search className="w-5 h-5" /></button>
      </div>
      {result && (
        <div className="bg-white p-4 rounded-2xl border border-blue-100 shadow-sm space-y-3">
           <div className="flex justify-between items-center"><span className="text-sm text-gray-500">Best Price</span><span className="text-xl font-bold text-green-600">{result.bestPrice}</span></div>
           <div className="flex justify-between items-center"><span className="text-sm text-gray-500">Local Estimate</span><span className="text-sm font-bold text-gray-700">{result.localEstimate}</span></div>
           <div className="bg-blue-50 p-3 rounded-lg text-sm text-blue-800">{result.recommendation}</div>
        </div>
      )}
    </div>
  );
};