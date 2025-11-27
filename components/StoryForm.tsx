import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { StoryParams, HERO_TYPES, THEMES, AGES } from '../types';
import { Sparkles, Wand2, Star, Mic, MicOff, Zap } from 'lucide-react';

interface StoryFormProps {
  onSubmit: (params: StoryParams) => void;
  isGenerating: boolean;
}

const StoryForm: React.FC<StoryFormProps> = ({ onSubmit, isGenerating }) => {
  const [params, setParams] = useState<StoryParams>({
    heroName: '',
    heroType: HERO_TYPES[0].label,
    theme: THEMES[0].label,
    ageGroup: AGES[0].id,
    moral: '',
    withAudio: false
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(params);
  };

  return (
    <div className="w-full max-w-3xl mx-auto relative z-20">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel p-8 md:p-10 rounded-[2rem] border border-white/10 relative overflow-hidden"
      >
        {/* Decorative glow */}
        <div className="absolute -top-20 -right-20 w-80 h-80 bg-purple-600/20 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-blue-600/20 rounded-full blur-[100px] pointer-events-none" />

        <div className="text-center mb-8 relative">
          <h2 className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white via-purple-200 to-white mb-2 drop-shadow-sm">
            Создать Сказку
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Hero Section */}
          <div className="space-y-4">
            <label className="text-lg font-medium text-slate-200 ml-1 flex items-center gap-2">
               <Star size={16} className="text-purple-400" /> Главный герой
            </label>
            
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
              {HERO_TYPES.map((type) => (
                <button
                  key={type.id}
                  type="button"
                  onClick={() => setParams({ ...params, heroType: type.label })}
                  className={`relative group flex flex-col items-center justify-center p-3 rounded-xl border transition-all duration-300 ${
                    params.heroType === type.label
                      ? 'bg-white/10 border-purple-400/50 shadow-[0_0_15px_rgba(168,85,247,0.2)]'
                      : 'bg-slate-900/40 border-slate-700/30 hover:bg-slate-800/50 hover:border-slate-600'
                  }`}
                >
                  <span className="text-3xl mb-1 filter drop-shadow-md transition-transform group-hover:scale-110 duration-300">{type.emoji}</span>
                  <span className={`text-[10px] font-bold tracking-wide uppercase ${params.heroType === type.label ? 'text-white' : 'text-slate-500'}`}>
                    {type.label}
                  </span>
                </button>
              ))}
            </div>
            <input
              type="text"
              placeholder="Имя героя (например: Оливер)"
              value={params.heroName}
              onChange={(e) => setParams({ ...params, heroName: e.target.value })}
              className="w-full px-5 py-3 rounded-xl glass-input outline-none transition-all placeholder-slate-600 text-slate-200 focus:bg-slate-900/80"
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Theme Section */}
            <div className="space-y-4">
               <label className="text-lg font-medium text-slate-200 ml-1 flex items-center gap-2">
                 <Sparkles size={16} className="text-indigo-400" /> Сюжет
              </label>
              <div className="grid grid-cols-2 gap-2">
                {THEMES.map((theme) => (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => setParams({ ...params, theme: theme.label })}
                    className={`flex items-center gap-2 px-3 py-3 rounded-xl border text-left transition-all duration-200 ${
                      params.theme === theme.label
                        ? 'bg-indigo-500/20 border-indigo-400/50 text-white'
                        : 'bg-slate-900/40 border-slate-700/30 text-slate-400 hover:bg-slate-800/50'
                    }`}
                  >
                    <span className="text-xl">{theme.emoji}</span>
                    <span className="text-xs font-bold">{theme.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Age & Settings Section */}
            <div className="space-y-6">
               <div className="space-y-4">
                 <label className="text-lg font-medium text-slate-200 ml-1 flex items-center gap-2">
                   <Wand2 size={16} className="text-pink-400" /> Возраст
                 </label>
                 <div className="flex gap-2">
                    {AGES.map((age) => (
                      <button
                        key={age.id}
                        type="button"
                        onClick={() => setParams({ ...params, ageGroup: age.id })}
                        className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all duration-200 border ${
                          params.ageGroup === age.id
                            ? 'bg-pink-500/20 border-pink-400/50 text-white'
                            : 'bg-slate-900/40 border-slate-700/30 text-slate-500 hover:bg-slate-800/50'
                        }`}
                      >
                        {age.label}
                      </button>
                    ))}
                 </div>
               </div>

               {/* Audio Toggle */}
               <div className="space-y-2">
                 <label className="text-lg font-medium text-slate-200 ml-1 flex items-center gap-2">
                   <Mic size={16} className="text-teal-400" /> Настройки
                 </label>
                 <button
                   type="button"
                   onClick={() => setParams({...params, withAudio: !params.withAudio})}
                   className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all ${
                     params.withAudio 
                       ? 'bg-teal-500/20 border-teal-400/50' 
                       : 'bg-slate-900/40 border-slate-700/30'
                   }`}
                 >
                   <div className="flex items-center gap-3">
                     <div className={`p-2 rounded-full ${params.withAudio ? 'bg-teal-500/20' : 'bg-slate-800'}`}>
                       {params.withAudio ? <Mic size={18} className="text-teal-300" /> : <MicOff size={18} className="text-slate-500" />}
                     </div>
                     <div className="text-left">
                       <div className={`text-sm font-bold ${params.withAudio ? 'text-white' : 'text-slate-400'}`}>
                         Озвучка сказки
                       </div>
                       <div className="text-[10px] text-slate-500">
                         {params.withAudio ? 'Генерация займет больше времени' : 'Моментальная генерация'}
                       </div>
                     </div>
                   </div>
                   <div className={`w-10 h-5 rounded-full relative transition-colors ${params.withAudio ? 'bg-teal-500' : 'bg-slate-700'}`}>
                     <div className={`absolute top-1 w-3 h-3 rounded-full bg-white transition-all ${params.withAudio ? 'left-6' : 'left-1'}`} />
                   </div>
                 </button>
               </div>
            </div>
          </div>

          <div className="pt-2">
            <motion.button
              whileHover={{ scale: 1.01, boxShadow: "0 0 40px rgba(139, 92, 246, 0.4)" }}
              whileTap={{ scale: 0.99 }}
              disabled={isGenerating}
              type="submit"
              className="relative overflow-hidden w-full py-5 bg-gradient-to-r from-violet-600 via-fuchsia-600 to-purple-600 text-white rounded-2xl font-bold text-xl tracking-wider uppercase flex items-center justify-center gap-3 disabled:opacity-70 disabled:cursor-not-allowed group border border-white/20 shadow-xl"
            >
              <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-in-out" />
              {isGenerating ? (
                <>
                  <Sparkles size={24} className="animate-spin" />
                  <span>Создаем магию...</span>
                </>
              ) : (
                <>
                  <Zap size={24} className={params.withAudio ? "text-white" : "text-yellow-300 fill-yellow-300"} />
                  <span>{params.withAudio ? 'Создать сказку' : 'Создать мгновенно'}</span>
                </>
              )}
            </motion.button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default StoryForm;