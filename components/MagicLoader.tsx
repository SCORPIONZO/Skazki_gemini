import React from 'react';
import { motion } from 'framer-motion';
import { Wand2, Sparkles, BookOpen, Image as ImageIcon, Mic } from 'lucide-react';

interface MagicLoaderProps {
  status: string;
}

const MagicLoader: React.FC<MagicLoaderProps> = ({ status }) => {
  const config = {
    GENERATING_STORY: { text: "Пишем волшебную историю...", icon: BookOpen, color: "text-blue-400" },
    GENERATING_IMAGE: { text: "Рисуем иллюстрацию...", icon: ImageIcon, color: "text-purple-400" },
    GENERATING_AUDIO: { text: "Оживляем голоса...", icon: Mic, color: "text-pink-400" },
  };

  // Default fallback
  const current = config[status as keyof typeof config] || { text: "Колдуем...", icon: Wand2, color: "text-purple-400" };
  const Icon = current.icon;

  return (
    <div className="flex flex-col items-center justify-center py-32 relative z-20">
      <div className="relative mb-12">
        {/* Rotating ring */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0 -m-8 border-2 border-dashed border-white/10 rounded-full w-48 h-48"
        />
         <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0 -m-4 border border-white/5 rounded-full w-40 h-40"
        />
        
        {/* Main Icon */}
        <div className="relative z-10 bg-white/5 backdrop-blur-xl p-8 rounded-full border border-white/10 shadow-[0_0_50px_rgba(139,92,246,0.2)]">
           <motion.div
             key={status}
             initial={{ scale: 0.5, opacity: 0 }}
             animate={{ scale: 1, opacity: 1 }}
             exit={{ scale: 0.5, opacity: 0 }}
           >
             <Icon size={48} className={current.color} />
           </motion.div>
        </div>

        {/* Floating particles */}
        <motion.div
          className="absolute top-0 right-0"
          animate={{ y: [-10, 10, -10], opacity: [0, 1, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <Sparkles size={24} className="text-yellow-200" />
        </motion.div>
        <motion.div
          className="absolute bottom-0 left-0"
          animate={{ y: [10, -10, 10], opacity: [0, 1, 0] }}
          transition={{ duration: 2.5, repeat: Infinity, delay: 0.5 }}
        >
          <Sparkles size={20} className="text-purple-200" />
        </motion.div>
      </div>
      
      <motion.div
        key={status}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <h3 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-200 to-pink-200 mb-2">
          {current.text}
        </h3>
        <p className="text-slate-400 text-sm uppercase tracking-widest">Пожалуйста, подождите</p>
      </motion.div>
    </div>
  );
};

export default MagicLoader;