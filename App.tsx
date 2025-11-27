import React, { useState } from 'react';
import { GeneratedStory, StoryParams, AppState } from './types';
import { generateStoryText, generateStoryImage, generateStoryAudio } from './services/geminiService';
import StoryForm from './components/StoryForm';
import StoryViewer from './components/StoryViewer';
import MagicLoader from './components/MagicLoader';
import { Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

function App() {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [story, setStory] = useState<GeneratedStory | null>(null);

  const handleGenerate = async (params: StoryParams) => {
    // Check if API key is selected because we are using gemini-3-pro-image-preview
    if ((window as any).aistudio) {
      const hasKey = await (window as any).aistudio.hasSelectedApiKey();
      if (!hasKey) {
        try {
          await (window as any).aistudio.openSelectKey();
          // After selection, we must assume it's successful and proceed immediately
          // to avoid race conditions.
        } catch (e) {
          console.error("Key selection error", e);
          return; // Stop if user cancelled or error
        }
      }
    }

    setAppState(AppState.GENERATING);
    setStory(null);

    try {
      // PARALLEL GENERATION STRATEGY
      // We start image and text generation at the same time to make it "Instant".
      // Image doesn't strictly need the story text, the params are enough for a great visual.
      
      const promises: Promise<any>[] = [
        generateStoryText(params),
        generateStoryImage(params)
      ];

      // Wait for Text and Image first (these are the visual essentials)
      const [textResult, imageUrl] = await Promise.all(promises);

      const generatedStory: GeneratedStory = {
        title: textResult.title,
        content: textResult.content,
        imageUrl: imageUrl
      };

      // Handle Audio conditionally
      if (params.withAudio) {
        // If user wants audio, we generate it now. 
        // Note: We could parallelize this too if we generated text *stream* but for high quality TTS 
        // we need the full text. This is the trade-off for the "With Voice" checkbox.
        try {
          const audioUrl = await generateStoryAudio(textResult.content);
          generatedStory.audioUrl = audioUrl;
        } catch (audioErr) {
          console.warn("Audio generation skipped due to error", audioErr);
        }
      }

      setStory(generatedStory);
      setAppState(AppState.COMPLETE);

    } catch (error) {
      console.error("Workflow error:", error);
      setAppState(AppState.ERROR);
    }
  };

  const handleReset = () => {
    setStory(null);
    setAppState(AppState.IDLE);
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-[#050511] text-slate-200 font-sans pt-12 md:pt-16">
      {/* Deep Space Background */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        {/* Nebulas */}
        <div className="absolute top-[-20%] left-[-10%] w-[70%] h-[70%] bg-indigo-900/20 rounded-full mix-blend-screen filter blur-[150px] opacity-30 animate-pulse"></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[70%] h-[70%] bg-purple-900/20 rounded-full mix-blend-screen filter blur-[150px] opacity-30 animate-pulse delay-1000"></div>
        
        {/* Dynamic Stars */}
        {[...Array(40)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute bg-white rounded-full shadow-[0_0_4px_white]"
            initial={{ 
              x: Math.random() * window.innerWidth, 
              y: Math.random() * window.innerHeight,
              opacity: Math.random() * 0.7 + 0.1,
              scale: Math.random() * 0.8 + 0.2
            }}
            animate={{ 
              y: [null, Math.random() * -50],
              opacity: [null, Math.random(), null]
            }}
            transition={{ 
              duration: Math.random() * 20 + 10, 
              repeat: Infinity,
              ease: "linear" 
            }}
            style={{
              width: Math.random() * 2 + 1 + 'px',
              height: Math.random() * 2 + 1 + 'px',
            }}
          />
        ))}
      </div>

      <main className="relative z-10 px-4 md:px-8 pb-12 md:pb-20 max-w-7xl mx-auto">
        {appState === AppState.IDLE && (
          <StoryForm onSubmit={handleGenerate} isGenerating={false} />
        )}

        {appState === AppState.GENERATING && (
          <MagicLoader status="GENERATING_STORY" />
        )}

        {appState === AppState.COMPLETE && story && (
          <StoryViewer story={story} onReset={handleReset} />
        )}

        {appState === AppState.ERROR && (
           <div className="flex flex-col items-center justify-center mt-20 text-center animate-in fade-in zoom-in duration-500">
             <div className="glass-panel p-10 rounded-3xl border-red-500/20 max-w-md shadow-[0_0_50px_rgba(239,68,68,0.1)]">
               <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-red-500/20">
                 <Sparkles className="text-red-400" size={32} />
               </div>
               <h3 className="text-2xl font-bold mb-3 text-white">Ошибка Магии</h3>
               <p className="text-slate-400 mb-8">Связь с космосом прервана. Попробуйте отправить запрос снова.</p>
               <button 
                onClick={handleReset}
                className="px-8 py-3 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-xl font-bold transition-all w-full"
               >
                 Попробовать снова
               </button>
             </div>
           </div>
        )}
      </main>
    </div>
  );
}

export default App;