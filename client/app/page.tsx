'use client';

import { useState, useRef } from 'react';
import Groq from "groq-sdk";
import { toPng } from 'html-to-image';

export default function Home() {
  const [review, setReview] = useState('');
  const [language, setLanguage] = useState('ro');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const [genType, setGenType] = useState<'post' | 'card' | 'tiktok'>('post');
  
  const [style, setStyle] = useState('professional');
  const [gender, setGender] = useState('all');
  const [age, setAge] = useState('25-40');

  const cardRef = useRef<HTMLDivElement>(null);

  const styles = ['professional', 'playful', 'emotive'];
  const ages = ['18-24', '25-40', '41-60', '60+'];
  const languages = [
    { code: 'ro', name: 'Română', flag: '🇷🇴' },
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
  ];

  const handleGenerate = async (type: 'post' | 'card' | 'tiktok') => {
    if (!review) return alert("Introdu o recenzie!");
    setLoading(true);
    setGenType(type);
    
    try {
      const groq = new Groq({
        apiKey: "", 
        dangerouslyAllowBrowser: true 
      });

      let formatInstruction = "";
      if (type === 'post') formatInstruction = "Create a standard Instagram post. Max 3 emojis.";
      if (type === 'card') formatInstruction = "Create a short, powerful testimonial (max 20 words).";
      if (type === 'tiktok') formatInstruction = "Create a TikTok script with [Visuals] and Audio.";

      const prompt = `Review: "${review}". Type: ${type}. Tone: ${style}. Audience: ${gender}, ${age}. Language: ${languages.find(l => l.code === language)?.name}. Instruction: ${formatInstruction}. Return JSON with "content" and "hashtags".`;

      const chatCompletion = await groq.chat.completions.create({
        messages: [{ role: "user", content: prompt }],
        model: "llama-3.3-70b-versatile",
        response_format: { type: "json_object" }
      });

      const data = JSON.parse(chatCompletion.choices[0]?.message?.content || "{}");
      setResult(data.content + (type !== 'card' ? "\n\n" + (data.hashtags || "") : ""));
    } catch (error: any) {
      alert("Error: " + error.message);
    }
    setLoading(false);
  };

  const downloadCard = () => {
    if (cardRef.current === null) return;
    toPng(cardRef.current, { cacheBust: true })
      .then((dataUrl) => {
        const link = document.createElement('a');
        link.download = 'review-card.png';
        link.href = dataUrl;
        link.click();
      });
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(result);
    alert("Copiat! 📋");
  };

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950 p-4 md:p-12 font-sans text-slate-900 dark:text-slate-100 transition-colors duration-300">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* HEADER & LANGUAGE */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-center md:text-left">
            <h1 className="text-4xl font-black text-indigo-600 dark:text-indigo-400 tracking-tight">ReviewToSocial</h1>
            <p className="text-slate-500 dark:text-slate-400">AI Social Media Assistant</p>
          </div>
          <div className="flex bg-white dark:bg-slate-900 p-1.5 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
            {languages.map((l) => (
              <button key={l.code} onClick={() => setLanguage(l.code)}
                className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${language === l.code ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'}`}>
                {l.flag} {l.code.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          {/* INPUT SECTION */}
          <section className="bg-white dark:bg-slate-900 p-6 md:p-8 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800 space-y-6">
            <div className="grid grid-cols-2 gap-4">
               <div className="space-y-2">
                 <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Style</label>
                 <select value={style} onChange={(e) => setStyle(e.target.value)} className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none capitalize text-sm">
                    {styles.map(s => <option key={s} value={s}>{s}</option>)}
                 </select>
               </div>
               <div className="space-y-2">
                 <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Target</label>
                 <select value={gender} onChange={(e) => setGender(e.target.value)} className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none text-sm">
                    <option value="all">All Genders</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                 </select>
               </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Review Text</label>
              <textarea value={review} onChange={(e) => setReview(e.target.value)}
                className="w-full h-32 p-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-sm"
                placeholder="Introdu recenzia clientului..."
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <button onClick={() => handleGenerate('post')} disabled={loading} className="bg-indigo-600 hover:bg-indigo-700 text-white p-4 rounded-2xl font-bold text-xs uppercase tracking-wider transition-all shadow-lg disabled:opacity-50">📱 Post</button>
              <button onClick={() => handleGenerate('card')} disabled={loading} className="bg-emerald-600 hover:bg-emerald-700 text-white p-4 rounded-2xl font-bold text-xs uppercase tracking-wider transition-all shadow-lg disabled:opacity-50">🖼️ Card</button>
              <button onClick={() => handleGenerate('tiktok')} disabled={loading} className="bg-slate-900 dark:bg-black hover:bg-black text-white p-4 rounded-2xl font-bold text-xs uppercase tracking-wider transition-all shadow-lg disabled:opacity-50 border border-slate-700">🎵 TikTok</button>
            </div>
          </section>

          {/* OUTPUT SECTION */}
          <section className="space-y-4 h-full min-h-[500px]">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-xl overflow-hidden flex flex-col h-full">
              
              {/* Top Bar */}
              <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/50">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-400"></div>
                  <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                  <div className="w-3 h-3 rounded-full bg-green-400"></div>
                </div>
                {result && !loading && (
                  <div className="flex gap-4">
                    <button onClick={copyToClipboard} className="text-xs font-bold text-indigo-500 hover:text-indigo-400">COPY</button>
                    {genType === 'card' && (
                      <button onClick={downloadCard} className="text-xs font-bold text-emerald-500 hover:text-emerald-400">DOWNLOAD PNG</button>
                    )}
                  </div>
                )}
              </div>

              {/* Content Area */}
              <div className="p-8 flex-1 overflow-y-auto min-h-[400px]">
                {loading ? (
                  <div className="flex flex-col items-center justify-center h-full space-y-4">
                    <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-slate-400 dark:text-slate-500 text-sm font-medium animate-pulse uppercase tracking-widest">Generating...</p>
                  </div>
                ) : result ? (
                  genType === 'card' ? (
                    <div className="flex flex-col items-center justify-center h-full space-y-6">
                      <div ref={cardRef} className="aspect-square w-full max-w-[320px] bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 rounded-3xl p-10 flex flex-col justify-center items-center text-center shadow-2xl relative">
                        <div className="absolute top-4 left-6 text-6xl opacity-20 text-white font-serif">“</div>
                        <p className="text-white text-xl font-bold leading-tight z-10">{result}</p>
                        <div className="mt-6 h-1 w-10 bg-white/30 rounded-full"></div>
                        <p className="mt-4 text-white/70 text-[10px] font-black tracking-[0.2em] uppercase">Verified Review</p>
                      </div>
                    </div>
                  ) : (
                    <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
                       <p className="text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-wrap break-words text-sm md:text-base">
                        {result}
                      </p>
                    </div>
                  )
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-slate-300 dark:text-slate-700 space-y-3">
                    <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-full italic text-sm">✨ Rezultatul tău va apărea aici</div>
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}