import React, { useState, useEffect } from "react";
import { GeminiService } from "../services/geminiService";

const languages = [
  "English", "Hindi", "Telugu", "Tamil", "Kannada", "Malayalam", 
  "Bengali", "Gujarati", "Marathi", "Punjabi", "Urdu",
  "Spanish", "French", "German", "Italian", "Portuguese", 
  "Japanese", "Korean", "Mandarin", "Arabic", "Russian"
];

interface TranslationResult {
  translated: string;
  pronunciation: string;
  sourceLanguage: string;
  wordBreakdown: { word: string; meaning: string }[];
  audio?: string;
}

interface BasicVocab {
  phrase: string;
  meaning: string;
  pronunciation: string;
}

export default function LanguageScreen() {
  const [targetLang, setTargetLang] = useState("Hindi");
  const [input, setInput] = useState("");
  const [result, setResult] = useState<TranslationResult | null>(null);
  const [correction, setCorrection] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  
  const [vocabList, setVocabList] = useState<BasicVocab[]>([]);
  const [vocabLoading, setVocabLoading] = useState(false);
  const [playingVocab, setPlayingVocab] = useState<string | null>(null);

  // Load basic vocab when language changes
  useEffect(() => {
    const loadVocab = async () => {
      setVocabLoading(true);
      setVocabList([]); // Clear old list
      const vocab = await GeminiService.getBasicVocabulary(targetLang);
      setVocabList(vocab);
      setVocabLoading(false);
    };
    loadVocab();
  }, [targetLang]);

  const handleTranslate = async () => {
    if (!input.trim()) return;
    setLoading(true);
    setCorrection(null);
    const data = await GeminiService.translateAndLearn(input, targetLang);
    setResult(data);
    setLoading(false);
    if (data.audio) {
      GeminiService.playAudio(data.audio);
    }
  };

  const handleGrammarCheck = async () => {
    if (!input.trim()) return;
    setLoading(true);
    setResult(null);
    const correctedText = await GeminiService.correctGrammar(input);
    setCorrection(correctedText);
    setLoading(false);
  };

  const playMainAudio = () => {
    if (result?.audio) {
      GeminiService.playAudio(result.audio);
    }
  };

  const handlePlayVocab = async (phrase: string) => {
    setPlayingVocab(phrase);
    await GeminiService.speakText(phrase);
    setPlayingVocab(null);
  };

  const clearInput = () => {
    setInput("");
    setResult(null);
    setCorrection(null);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="h-full flex flex-col p-4 overflow-y-auto pb-6 bg-indigo-50">
      
      {/* Header & Language Selector */}
      <div className="bg-white rounded-2xl shadow-sm p-5 mb-4">
        <label className="text-xs font-bold text-gray-400 uppercase tracking-wide block mb-2">I want to learn</label>
        <div className="relative">
          <select 
            value={targetLang}
            onChange={(e) => { setTargetLang(e.target.value); setResult(null); setCorrection(null); setInput(""); }}
            className="w-full appearance-none bg-indigo-50 border border-indigo-100 text-indigo-900 text-lg font-bold rounded-xl py-3 px-4 leading-tight focus:outline-none focus:bg-white focus:border-indigo-500 transition-colors"
          >
            {languages.map(lang => (
              <option key={lang} value={lang}>{lang}</option>
            ))}
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-indigo-600">
            <svg className="fill-current h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
          </div>
        </div>
      </div>

      {/* Translation & Tutor Section */}
      <div className="bg-white rounded-2xl shadow-sm p-5 mb-6">
        <h2 className="text-lg font-bold text-gray-800 mb-3">AI Tutor</h2>
        
        <div className="relative mb-3">
          <textarea
            className="w-full p-3 pr-10 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 outline-none transition-all resize-none"
            rows={2}
            placeholder="Type a sentence in any language..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          {input && (
            <button 
              onClick={clearInput}
              className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-200 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          )}
        </div>
        
        <div className="flex gap-2">
          <button 
            onClick={handleTranslate}
            disabled={loading || !input.trim()}
            className="flex-1 bg-indigo-600 text-white font-bold py-3 rounded-xl shadow-md hover:bg-indigo-700 active:scale-95 transition-all disabled:opacity-50 disabled:scale-100 flex justify-center items-center gap-2"
          >
            {loading ? "Processing..." : `Translate`}
          </button>
          <button 
            onClick={handleGrammarCheck}
            disabled={loading || !input.trim()}
            className="flex-1 bg-emerald-500 text-white font-bold py-3 rounded-xl shadow-md hover:bg-emerald-600 active:scale-95 transition-all disabled:opacity-50 disabled:scale-100 flex justify-center items-center gap-2"
          >
            Fix Grammar
          </button>
        </div>

        {/* Translation Result */}
        {result && (
          <div className="mt-6 animate-fade-in-up">
            <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100 mb-4 relative group">
              <div className="flex justify-between items-start mb-2">
                <span className="text-xs font-bold text-indigo-400 uppercase">Translation ({result.sourceLanguage} → {targetLang})</span>
                <div className="flex gap-1">
                  <button onClick={() => copyToClipboard(result.translated)} className="text-indigo-400 hover:text-indigo-600 p-1.5 rounded-full hover:bg-indigo-100 transition-colors" title="Copy">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M8 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z" />
                      <path d="M6 3a2 2 0 00-2 2v11a2 2 0 002 2h8a2 2 0 002-2V5a2 2 0 00-2-2 3 3 0 01-3 3H9a3 3 0 01-3-3z" />
                    </svg>
                  </button>
                  {result.audio && (
                    <button onClick={playMainAudio} className="text-indigo-600 hover:text-indigo-800 bg-white p-2 rounded-full shadow-sm hover:shadow-md transition-shadow">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                      </svg>
                    </button>
                  )}
                </div>
              </div>
              <p className="text-xl font-bold text-indigo-900 mb-1">{result.translated}</p>
              <p className="text-sm text-indigo-600 italic">{result.pronunciation}</p>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-2">Word Breakdown</h3>
              <div className="flex flex-wrap gap-2">
                {result.wordBreakdown.map((wb, idx) => (
                  <div key={idx} className="bg-white border border-gray-100 px-3 py-2 rounded-lg shadow-sm">
                    <span className="font-bold text-gray-800">{wb.word}</span>
                    <span className="text-gray-400 mx-1">•</span>
                    <span className="text-gray-600 text-sm">{wb.meaning}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Grammar Correction Result */}
        {correction && (
          <div className="mt-6 animate-fade-in-up">
            <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100 mb-4">
              <div className="flex justify-between items-start mb-2">
                <span className="text-xs font-bold text-emerald-500 uppercase">Corrected Sentence</span>
                <div className="flex gap-2">
                   <button onClick={() => copyToClipboard(correction)} className="text-emerald-400 hover:text-emerald-600 p-1.5 rounded-full hover:bg-emerald-100 transition-colors" title="Copy">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M8 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z" />
                      <path d="M6 3a2 2 0 00-2 2v11a2 2 0 002 2h8a2 2 0 002-2V5a2 2 0 00-2-2 3 3 0 01-3 3H9a3 3 0 01-3-3z" />
                    </svg>
                  </button>
                  <button onClick={() => GeminiService.speakText(correction)} className="text-emerald-600 hover:text-emerald-800 bg-white p-2 rounded-full shadow-sm hover:shadow-md transition-shadow">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                    </svg>
                  </button>
                </div>
              </div>
              <p className="text-xl font-bold text-gray-800">{correction}</p>
            </div>
          </div>
        )}
      </div>

      {/* Basic Vocabulary List */}
      <div className="mb-4">
        <h3 className="text-lg font-bold text-gray-800 mb-3 px-1">Essential Phrases</h3>
        {vocabLoading ? (
          <div className="flex gap-2 justify-center py-8">
            <div className="w-2 h-2 bg-indigo-300 rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-indigo-300 rounded-full animate-bounce delay-75"></div>
            <div className="w-2 h-2 bg-indigo-300 rounded-full animate-bounce delay-150"></div>
          </div>
        ) : (
          <div className="space-y-3">
            {vocabList.map((item, idx) => (
              <div key={idx} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex justify-between items-center group hover:border-indigo-200 transition-colors">
                <div onClick={() => setInput(item.meaning)} className="cursor-pointer flex-1">
                  <p className="font-bold text-gray-800 text-lg">{item.phrase}</p>
                  <p className="text-xs text-indigo-500 font-medium mb-1">{item.pronunciation}</p>
                  <p className="text-sm text-gray-500">{item.meaning}</p>
                </div>
                
                <button 
                  onClick={() => handlePlayVocab(item.phrase)}
                  disabled={playingVocab === item.phrase}
                  className={`p-3 rounded-full ml-3 transition-all ${
                    playingVocab === item.phrase 
                    ? 'bg-indigo-100 text-indigo-400' 
                    : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-500 hover:text-white'
                  }`}
                >
                  {playingVocab === item.phrase ? (
                    <div className="w-5 h-5 flex items-center justify-center space-x-0.5">
                       <div className="w-1 h-2 bg-current rounded-full animate-bounce"></div>
                       <div className="w-1 h-3 bg-current rounded-full animate-bounce delay-75"></div>
                       <div className="w-1 h-2 bg-current rounded-full animate-bounce delay-150"></div>
                    </div>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                    </svg>
                  )}
                </button>
              </div>
            ))}
            {vocabList.length === 0 && !vocabLoading && (
              <p className="text-center text-gray-400 py-4">No vocabulary loaded.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}