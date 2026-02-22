import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FilePlus, Sparkles, Github, Settings, User, 
  Moon, Sun, Cpu, Zap, Globe, Shield 
} from 'lucide-react';
import { ResumeCreator } from './components/ResumeCreator';
import { ResumePreview } from './components/ResumePreview';
import { BackgroundParticles } from './components/BackgroundParticles';
import { cn } from './lib/utils';
import { Template } from './types';

export default function App() {
  const [generatedMarkdown, setGeneratedMarkdown] = useState<string | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<Template>('Modern');
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [hasKey, setHasKey] = useState<boolean | null>(null);

  useEffect(() => {
    const checkKey = async () => {
      if (window.aistudio?.hasSelectedApiKey) {
        const selected = await window.aistudio.hasSelectedApiKey();
        setHasKey(selected);
      } else {
        setHasKey(true); // Fallback if not in AI Studio environment
      }
    };
    checkKey();
  }, []);

  const handleSelectKey = async () => {
    if (window.aistudio?.openSelectKey) {
      await window.aistudio.openSelectKey();
      setHasKey(true); // Assume success per guidelines
    }
  };

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  return (
    <div className={cn(
      "min-h-screen transition-colors duration-700 selection:bg-neon-purple selection:text-white",
      isDarkMode ? "bg-[#050505] text-white" : "bg-[#f5f5f7] text-zinc-900"
    )}>
      <BackgroundParticles />
      
      {/* Animated Background Gradients */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-20">
        <motion.div 
          animate={{ 
            scale: [1, 1.2, 1],
            x: [0, 100, 0],
            y: [0, 50, 0]
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute -top-[20%] -left-[10%] w-[60%] h-[60%] rounded-full bg-neon-purple/10 blur-[120px]" 
        />
        <motion.div 
          animate={{ 
            scale: [1.2, 1, 1.2],
            x: [0, -100, 0],
            y: [0, -50, 0]
          }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          className="absolute -bottom-[20%] -right-[10%] w-[60%] h-[60%] rounded-full bg-neon-blue/10 blur-[120px]" 
        />
      </div>

      {/* Navigation */}
      <nav className={cn(
        "sticky top-0 z-50 backdrop-blur-md border-b transition-colors duration-500",
        isDarkMode ? "bg-black/20 border-white/5" : "bg-white/40 border-black/5"
      )}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20 items-center">
            <div className="flex items-center gap-3">
              <motion.div 
                whileHover={{ rotate: 180 }}
                className="w-10 h-10 bg-gradient-to-br from-neon-purple via-neon-blue to-neon-pink rounded-xl flex items-center justify-center text-white shadow-lg shadow-neon-purple/20"
              >
                <Cpu size={22} />
              </motion.div>
              <span className="font-extrabold text-2xl tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-white to-white/60 dark:from-white dark:to-white/40">
                RESUMASTER <span className="text-neon-blue">AI</span>
              </span>
            </div>
            
            <div className="hidden lg:flex items-center gap-10">
              {['Engine', 'Neural Nets', 'Templates', 'Security'].map((item) => (
                <a key={item} href="#" className="text-xs font-bold uppercase tracking-widest text-zinc-500 hover:text-neon-blue transition-colors">
                  {item}
                </a>
              ))}
            </div>

            <div className="flex items-center gap-4">
              <motion.button 
                whileTap={{ scale: 0.9 }}
                onClick={() => setIsDarkMode(!isDarkMode)}
                className={cn(
                  "p-2.5 rounded-xl border transition-all duration-500",
                  isDarkMode ? "bg-white/5 border-white/10 text-yellow-400" : "bg-black/5 border-black/10 text-zinc-600"
                )}
              >
                {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
              </motion.button>
              
              <div className={cn(
                "w-10 h-10 rounded-xl border flex items-center justify-center transition-colors",
                isDarkMode ? "bg-white/5 border-white/10 text-white/60" : "bg-black/5 border-black/10 text-zinc-600"
              )}>
                <User size={20} />
              </div>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        {/* Hero Section */}
        <div className="text-center mb-24 space-y-6">
          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-6xl md:text-8xl font-black tracking-tighter leading-none"
          >
            THE FUTURE OF <br />
            <span className="text-gradient">CAREER DESIGN.</span>
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className={cn(
              "text-lg max-w-2xl mx-auto font-medium",
              isDarkMode ? "text-zinc-400" : "text-zinc-500"
            )}
          >
            Architect your professional identity with our next-generation AI. 
            Precision-engineered for the modern job market.
          </motion.p>

          {!hasKey && hasKey !== null && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-12"
            >
              <button
                onClick={handleSelectKey}
                className="px-8 py-4 rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] bg-neon-blue text-white shadow-[0_0_30px_rgba(0,210,255,0.3)] animate-glow hover:scale-105 transition-all flex items-center gap-3 mx-auto"
              >
                <Cpu size={18} /> Connect Neural Engine (API Key)
              </button>
              <p className="mt-4 text-[10px] font-bold text-zinc-600 uppercase tracking-widest">
                A paid Google Cloud project key is required to bypass neural quota limits.
              </p>
              <a 
                href="https://ai.google.dev/gemini-api/docs/billing" 
                target="_blank" 
                rel="noreferrer"
                className="text-[9px] text-neon-blue hover:underline mt-2 block"
              >
                Learn about Gemini API billing
              </a>
            </motion.div>
          )}
        </div>

        {/* Content Area */}
        <div className="grid grid-cols-1 gap-16">
          <AnimatePresence mode="wait">
            <motion.div
              key="create"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-1 lg:grid-cols-[1fr,1.2fr] gap-12 items-start"
            >
              <div className={cn(
                "p-10 rounded-[32px] border transition-all duration-500 relative overflow-hidden",
                isDarkMode ? "glass-dark" : "bg-white border-black/5 shadow-2xl shadow-black/5"
              )}>
                {/* Decorative Elements */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-neon-blue/10 blur-3xl -z-10" />
                
                <div className="flex items-center gap-3 mb-10">
                  <div className="w-2 h-2 rounded-full bg-neon-blue animate-pulse" />
                  <h2 className="text-sm font-black uppercase tracking-[0.2em] text-zinc-500">Neural Builder v2.0</h2>
                </div>
                
                <ResumeCreator onGenerated={(md, t) => {
                  setGeneratedMarkdown(md);
                  setSelectedTemplate(t);
                }} />
              </div>
              
              <div className="space-y-8 perspective-1000">
                {generatedMarkdown ? (
                  <ResumePreview markdown={generatedMarkdown} template={selectedTemplate} />
                ) : (
                  <motion.div 
                    whileHover={{ rotateY: 5, rotateX: -5 }}
                    className={cn(
                      "h-full min-h-[700px] border-2 border-dashed rounded-[32px] flex flex-col items-center justify-center p-12 text-center transition-all duration-500 preserve-3d",
                      isDarkMode ? "border-white/10 bg-white/[0.02]" : "border-black/5 bg-black/[0.01]"
                    )}
                  >
                    <div className="w-24 h-24 bg-gradient-to-br from-neon-purple/20 to-neon-blue/20 rounded-3xl flex items-center justify-center mb-8 shadow-inner">
                      <FilePlus size={40} className="text-neon-blue" />
                    </div>
                    <h3 className="text-xl font-bold mb-3">Awaiting Input Data</h3>
                    <p className={cn(
                      "text-sm max-w-xs mx-auto leading-relaxed",
                      isDarkMode ? "text-zinc-500" : "text-zinc-400"
                    )}>
                      Initialize the neural builder to generate your high-fidelity professional blueprint.
                    </p>
                    
                    <div className="mt-12 grid grid-cols-3 gap-8 w-full max-w-sm">
                      {[Globe, Shield, Zap].map((Icon, i) => (
                        <div key={i} className="flex flex-col items-center gap-2">
                          <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-zinc-600">
                            <Icon size={18} />
                          </div>
                          <div className="w-8 h-1 bg-white/5 rounded-full overflow-hidden">
                            <motion.div 
                              animate={{ x: [-32, 32] }}
                              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                              className="w-full h-full bg-neon-blue/40"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Footer */}
      <footer className={cn(
        "border-t py-20 mt-40 transition-colors duration-500",
        isDarkMode ? "bg-black/40 border-white/5" : "bg-white border-black/5"
      )}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-20">
            <div className="col-span-1 md:col-span-2 space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gradient-to-br from-neon-purple to-neon-blue rounded-lg flex items-center justify-center text-white">
                  <Cpu size={18} />
                </div>
                <span className="font-black text-xl tracking-tighter">RESUMASTER AI</span>
              </div>
              <p className="text-zinc-500 text-sm max-w-sm leading-relaxed">
                The world's most advanced AI resume architect. 
                Built for the innovators, the dreamers, and the leaders of tomorrow.
              </p>
            </div>
            <div className="space-y-4">
              <h4 className="text-xs font-black uppercase tracking-widest text-white">Protocol</h4>
              <ul className="space-y-2 text-sm text-zinc-500">
                <li><a href="#" className="hover:text-neon-blue transition-colors">Neural Engine</a></li>
                <li><a href="#" className="hover:text-neon-blue transition-colors">ATS Optimization</a></li>
                <li><a href="#" className="hover:text-neon-blue transition-colors">Security Layers</a></li>
              </ul>
            </div>
            <div className="space-y-4">
              <h4 className="text-xs font-black uppercase tracking-widest text-white">Connect</h4>
              <div className="flex gap-4">
                <button className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-zinc-500 hover:text-white transition-colors">
                  <Github size={20} />
                </button>
                <button className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-zinc-500 hover:text-white transition-colors">
                  <Settings size={20} />
                </button>
              </div>
            </div>
          </div>
          
          <div className="pt-10 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="text-zinc-600 text-[10px] font-bold uppercase tracking-[0.3em]">
              © 2026 RESUMASTER PROTOCOL. ALL RIGHTS RESERVED.
            </div>
            <div className="flex gap-8 text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-600">
              <a href="#" className="hover:text-white transition-colors">Privacy</a>
              <a href="#" className="hover:text-white transition-colors">Terms</a>
              <a href="#" className="hover:text-white transition-colors">Status</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
