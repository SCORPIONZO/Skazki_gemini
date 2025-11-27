import React, { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { GeneratedStory } from '../types';
import { Volume2, RefreshCw, Download, Pause, Play, BookOpen, Share2 } from 'lucide-react';
import { motion } from 'framer-motion';

interface StoryViewerProps {
  story: GeneratedStory;
  onReset: () => void;
}

const StoryViewer: React.FC<StoryViewerProps> = ({ story, onReset }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (story.audioUrl) {
      audioRef.current = new Audio(story.audioUrl);
      audioRef.current.onended = () => setIsPlaying(false);
    }
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, [story.audioUrl]);

  const toggleAudio = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  return (
    <div className="max-w-4xl mx-auto pb-20 relative z-20">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="glass-panel rounded-3xl overflow-hidden shadow-2xl border border-white/20"
      >
        {/* Controls Bar */}
        <div className="bg-slate-900/60 backdrop-blur-md p-4 flex items-center justify-between border-b border-white/10 sticky top-0 z-30">
          <button 
            onClick={onReset}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 text-slate-300 font-medium text-sm transition-all border border-white/5"
          >
            <RefreshCw size={14} />
            <span>Новая сказка</span>
          </button>

          <div className="flex gap-2">
             <button 
               onClick={() => window.print()}
               className="p-2.5 rounded-full bg-white/5 hover:bg-white/10 text-slate-300 transition-all border border-white/5"
               title="Сохранить"
            >
              <Download size={18} />
            </button>
          </div>
        </div>

        {/* Hero Image - Cinematic Aspect Ratio */}
        {story.imageUrl && (
          <div className="relative aspect-video w-full bg-slate-900 overflow-hidden group">
            <motion.img 
              initial={{ scale: 1.1, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 1.5 }}
              src={story.imageUrl} 
              alt={story.title} 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/20 to-transparent flex flex-col justify-end p-8 md:p-12">
              <motion.h1 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.5, duration: 0.8 }}
                className="text-4xl md:text-6xl font-bold text-white drop-shadow-lg leading-tight max-w-3xl"
              >
                {story.title}
              </motion.h1>
            </div>
            
            {/* Floating Play Button */}
            {story.audioUrl && (
              <button
                onClick={toggleAudio}
                className="absolute bottom-8 right-8 md:bottom-12 md:right-12 w-16 h-16 rounded-full bg-white/20 backdrop-blur-md border border-white/40 flex items-center justify-center text-white hover:bg-white/30 transition-all hover:scale-105 shadow-[0_0_30px_rgba(0,0,0,0.3)] group-hover:shadow-[0_0_40px_rgba(255,255,255,0.2)]"
              >
                {isPlaying ? (
                  <Pause size={32} fill="currentColor" className="text-white" />
                ) : (
                  <Play size={32} fill="currentColor" className="ml-1 text-white" />
                )}
              </button>
            )}
          </div>
        )}

        {/* Story Content */}
        <div className="relative bg-slate-900/40">
           {!story.imageUrl && (
              <div className="p-12 pb-0">
                <h1 className="text-4xl md:text-5xl font-bold text-purple-200 mb-8 font-serif-story">{story.title}</h1>
              </div>
           )}
           
           <div className="p-8 md:p-16 text-lg md:text-xl leading-relaxed text-slate-200">
             <div className="prose prose-lg prose-invert max-w-3xl mx-auto font-serif-story">
               <ReactMarkdown 
                 components={{
                   p: ({node, ...props}) => (
                     <p className="mb-8 leading-8 text-slate-300 first-of-type:first-letter:text-5xl first-of-type:first-letter:font-bold first-of-type:first-letter:text-purple-400 first-of-type:first-letter:mr-1 first-of-type:first-letter:float-left" {...props} />
                   )
                 }}
               >
                 {story.content}
               </ReactMarkdown>
             </div>

             <div className="mt-16 flex flex-col items-center justify-center gap-4 text-purple-400/50">
               <div className="h-px w-32 bg-gradient-to-r from-transparent via-purple-500/50 to-transparent"></div>
               <BookOpen size={24} />
               <p className="text-sm font-serif italic tracking-widest uppercase">Конец</p>
             </div>
           </div>
        </div>
      </motion.div>
    </div>
  );
};

export default StoryViewer;