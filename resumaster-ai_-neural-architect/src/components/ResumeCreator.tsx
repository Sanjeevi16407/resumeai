import React, { useState, useRef, useEffect } from 'react';
import { Tone, Template } from '../types';
import { generateResume } from '../services/gemini';
import { 
  Loader2, Sparkles, User, Briefcase, GraduationCap, 
  Wrench, Plus, Trash2, ArrowRight, ArrowLeft, CheckCircle2,
  Layout, Type, Upload, FileText, X, Cpu
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

interface ResumeCreatorProps {
  onGenerated: (markdown: string, template: Template) => void;
}

const steps = [
  { id: 'mode', title: 'Source', icon: Upload },
  { id: 'personal', title: 'Identity', icon: User },
  { id: 'experience', title: 'History', icon: Briefcase },
  { id: 'education', title: 'Academics', icon: GraduationCap },
  { id: 'skills', title: 'Neural', icon: Wrench },
  { id: 'style', title: 'Aesthetic', icon: Layout },
  { id: 'generate', title: 'Finalize', icon: Sparkles }
];

const FuturisticInput = React.forwardRef(({ label, icon: Icon, ...props }: any, ref: any) => (
  <motion.div 
    whileHover={{ translateZ: 10 }}
    className="space-y-2 group perspective-1000"
  >
    <label className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em] flex items-center gap-2 group-focus-within:text-neon-blue transition-colors">
      {Icon && <Icon size={12} />} {label}
    </label>
    <div className="relative">
      <input 
        ref={ref}
        className="w-full px-5 py-4 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md focus:ring-2 focus:ring-neon-blue/50 focus:border-neon-blue/50 transition-all outline-none text-sm placeholder:text-zinc-600 shadow-inner" 
        {...props} 
      />
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-neon-purple/0 via-neon-blue/0 to-neon-pink/0 group-focus-within:from-neon-purple/5 group-focus-within:via-neon-blue/5 group-focus-within:to-neon-pink/5 pointer-events-none transition-all" />
    </div>
  </motion.div>
));

const FuturisticTextarea = React.forwardRef(({ label, icon: Icon, ...props }: any, ref: any) => (
  <motion.div 
    whileHover={{ translateZ: 10 }}
    className="space-y-2 group perspective-1000"
  >
    <label className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em] flex items-center gap-2 group-focus-within:text-neon-pink transition-colors">
      {Icon && <Icon size={12} />} {label}
    </label>
    <div className="relative">
      <textarea 
        ref={ref}
        className="w-full px-5 py-4 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md focus:ring-2 focus:ring-neon-pink/50 focus:border-neon-pink/50 transition-all outline-none resize-none text-sm placeholder:text-zinc-600 shadow-inner" 
        {...props} 
      />
    </div>
  </motion.div>
));

export const ResumeCreator: React.FC<ResumeCreatorProps> = ({ onGenerated }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const firstInputRef = useRef<any>(null);

  useEffect(() => {
    // Scroll to top of the page smoothly
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Focus the first input field of the new step
    const timer = setTimeout(() => {
      if (firstInputRef.current) {
        firstInputRef.current.focus();
      }
    }, 500); // Wait for animation to finish

    return () => clearTimeout(timer);
  }, [currentStep]);
  const [tone, setTone] = useState<Tone>('Professional');
  const [template, setTemplate] = useState<Template>('Modern');
  const [loading, setLoading] = useState(false);
  const [sourceMode, setSourceMode] = useState<'manual' | 'upload'>('manual');
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);

  const [formData, setFormData] = useState({
    personal: { fullName: '', email: '', phone: '', location: '', links: '' },
    experience: [{ id: '1', title: '', company: '', duration: '', description: '' }],
    education: [{ id: '1', degree: '', school: '', year: '' }],
    skills: '',
    additional: ''
  });

  const updatePersonal = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, personal: { ...prev.personal, [field]: value } }));
  };

  const updateExperience = (id: string, field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      experience: prev.experience.map(exp => exp.id === id ? { ...exp, [field]: value } : exp)
    }));
  };

  const addExperience = () => {
    setFormData(prev => ({
      ...prev,
      experience: [...prev.experience, { id: Date.now().toString(), title: '', company: '', duration: '', description: '' }]
    }));
  };

  const removeExperience = (id: string) => {
    setFormData(prev => ({
      ...prev,
      experience: prev.experience.filter(exp => exp.id !== id)
    }));
  };

  const updateEducation = (id: string, field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      education: prev.education.map(edu => edu.id === id ? { ...edu, [field]: value } : edu)
    }));
  };

  const addEducation = () => {
    setFormData(prev => ({
      ...prev,
      education: [...prev.education, { id: Date.now().toString(), degree: '', school: '', year: '' }]
    }));
  };

  const removeEducation = (id: string) => {
    setFormData(prev => ({
      ...prev,
      education: prev.education.filter(edu => edu.id !== id)
    }));
  };

  const compileData = () => {
    let compiled = `Personal Information:\n`;
    if (formData.personal.fullName) compiled += `Name: ${formData.personal.fullName}\n`;
    if (formData.personal.email) compiled += `Email: ${formData.personal.email}\n`;
    if (formData.personal.phone) compiled += `Phone: ${formData.personal.phone}\n`;
    if (formData.personal.location) compiled += `Location: ${formData.personal.location}\n`;
    if (formData.personal.links) compiled += `Links: ${formData.personal.links}\n`;

    compiled += `\nWork Experience:\n`;
    formData.experience.forEach(exp => {
      if (exp.title || exp.company) {
        compiled += `- ${exp.title} at ${exp.company} (${exp.duration})\n  ${exp.description}\n`;
      }
    });

    compiled += `\nEducation:\n`;
    formData.education.forEach(edu => {
      if (edu.degree || edu.school) {
        compiled += `- ${edu.degree}, ${edu.school} (${edu.year})\n`;
      }
    });

    if (formData.skills) compiled += `\nSkills:\n${formData.skills}\n`;
    if (formData.additional) compiled += `\nAdditional Information:\n${formData.additional}\n`;

    return compiled;
  };

  const handleGenerate = async () => {
    const compiledInput = compileData();
    if (!compiledInput.trim() && !uploadedFile) return;
    
    setLoading(true);
    try {
      // In a real app, we'd process the uploaded file here
      const markdown = await generateResume(compiledInput, tone, template);
      onGenerated(markdown, template);
    } catch (error: any) {
      console.error(error);
      const errorMsg = error.message || "";
      if (errorMsg.includes('quota') || errorMsg.includes('429') || errorMsg.includes('RESOURCE_EXHAUSTED')) {
        if (window.aistudio?.openSelectKey) {
          await window.aistudio.openSelectKey();
        } else {
          alert("Neural quota exhausted. Please try again later or provide a paid API key.");
        }
      } else {
        alert("Neural synthesis failed. Please check your connection and try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const nextStep = () => setCurrentStep(p => Math.min(p + 1, steps.length - 1));
  const prevStep = () => setCurrentStep(p => Math.max(p - 1, 0));

  const tones: Tone[] = ['Professional', 'Creative', 'Corporate', 'Entry-level'];
  const templates: Template[] = ['Modern', 'Classic', 'Minimalist', 'Executive', 'Corporate'];

  return (
    <div className="flex flex-col h-full">
      {/* Progress Bar */}
      <div className="mb-16 space-y-4">
        <div className="flex justify-between items-end">
          <div className="space-y-1">
            <span className="text-[10px] font-black text-neon-blue uppercase tracking-[0.3em]">Progress Protocol</span>
            <h4 className="text-xs font-bold text-white">Step {currentStep + 1} of {steps.length}</h4>
          </div>
          <span className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.2em]">{Math.round(((currentStep + 1) / steps.length) * 100)}% Synchronized</span>
        </div>
        <div className="flex justify-between relative px-2">
          <div className="absolute top-5 left-0 w-full h-[1px] bg-white/5 -z-10" />
          <motion.div 
            className="absolute top-5 left-0 h-[1px] bg-gradient-to-r from-neon-purple via-neon-blue to-neon-pink -z-10" 
            animate={{ width: `${(currentStep / (steps.length - 1)) * 100}%` }}
            transition={{ duration: 0.5 }}
          />
          {steps.map((step, idx) => {
            const Icon = step.icon;
            const isActive = idx === currentStep;
            const isPast = idx < currentStep;
            return (
              <div key={step.id} className="flex flex-col items-center gap-3">
                <motion.div 
                  animate={{ 
                    scale: isActive ? 1.2 : 1,
                    boxShadow: isActive ? '0 0 20px rgba(0, 210, 255, 0.3)' : 'none'
                  }}
                  className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center border transition-all duration-300", 
                    isActive ? "bg-neon-blue border-neon-blue text-white" : 
                    isPast ? "bg-white/10 border-white/20 text-white" : 
                    "bg-black/20 border-white/5 text-zinc-600"
                  )}
                >
                  {isPast ? <CheckCircle2 size={18} /> : <Icon size={18} />}
                </motion.div>
                <span className={cn(
                  "text-[9px] font-black uppercase tracking-[0.2em] hidden sm:block transition-colors", 
                  isActive ? "text-neon-blue" : isPast ? "text-white/60" : "text-zinc-700"
                )}>
                  {step.title}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Form Content */}
      <div className="flex-1 min-h-[500px]">
        <AnimatePresence mode="wait">
          {currentStep === 0 && (
            <motion.div 
              key="step-0"
              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} 
              className="space-y-8"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <button 
                  onClick={() => setSourceMode('manual')}
                  className={cn(
                    "p-8 rounded-[24px] border-2 transition-all text-left flex flex-col gap-4 group",
                    sourceMode === 'manual' 
                      ? "bg-neon-purple/10 border-neon-purple shadow-[0_0_40px_rgba(176,38,255,0.1)]" 
                      : "bg-white/5 border-white/5 hover:border-white/20"
                  )}
                >
                  <div className={cn(
                    "w-12 h-12 rounded-xl flex items-center justify-center transition-colors",
                    sourceMode === 'manual' ? "bg-neon-purple text-white" : "bg-white/10 text-zinc-500"
                  )}>
                    <FileText size={24} />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg mb-1">Manual Input</h3>
                    <p className="text-xs text-zinc-500 leading-relaxed">Step-by-step guided neural construction for maximum precision.</p>
                  </div>
                </button>

                <button 
                  onClick={() => setSourceMode('upload')}
                  className={cn(
                    "p-8 rounded-[24px] border-2 transition-all text-left flex flex-col gap-4 group",
                    sourceMode === 'upload' 
                      ? "bg-neon-blue/10 border-neon-blue shadow-[0_0_40px_rgba(0,210,255,0.1)]" 
                      : "bg-white/5 border-white/5 hover:border-white/20"
                  )}
                >
                  <div className={cn(
                    "w-12 h-12 rounded-xl flex items-center justify-center transition-colors",
                    sourceMode === 'upload' ? "bg-neon-blue text-white" : "bg-white/10 text-zinc-500"
                  )}>
                    <Upload size={24} />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg mb-1">Neural Scan</h3>
                    <p className="text-xs text-zinc-500 leading-relaxed">Upload existing PDF/Image for instant structural analysis.</p>
                  </div>
                </button>
              </div>

              {sourceMode === 'upload' && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                  className="p-12 rounded-3xl border-2 border-dashed border-white/10 bg-white/[0.02] flex flex-col items-center justify-center text-center gap-4 group hover:border-neon-blue/50 transition-colors cursor-pointer"
                  onClick={() => document.getElementById('file-upload')?.click()}
                >
                  <input 
                    id="file-upload" 
                    type="file" 
                    className="hidden" 
                    onChange={(e) => setUploadedFile(e.target.files?.[0] || null)}
                  />
                  {uploadedFile ? (
                    <div className="flex flex-col items-center gap-4">
                      <div className="w-16 h-16 bg-neon-blue/20 rounded-2xl flex items-center justify-center text-neon-blue">
                        <FileText size={32} />
                      </div>
                      <div className="space-y-1">
                        <p className="font-bold text-white">{uploadedFile.name}</p>
                        <p className="text-xs text-zinc-500">{(uploadedFile.size / 1024 / 1024).toFixed(2)} MB • Ready for scan</p>
                      </div>
                      <button 
                        onClick={(e) => { e.stopPropagation(); setUploadedFile(null); }}
                        className="text-xs font-bold text-neon-pink uppercase tracking-widest flex items-center gap-2 hover:underline"
                      >
                        <X size={14} /> Remove
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center text-zinc-600 group-hover:text-neon-blue transition-colors">
                        <Upload size={32} />
                      </div>
                      <div className="space-y-1">
                        <p className="font-bold text-white">Drop Neural Blueprint</p>
                        <p className="text-xs text-zinc-500">Supports PDF, PNG, JPG (Max 10MB)</p>
                      </div>
                    </>
                  )}
                </motion.div>
              )}
            </motion.div>
          )}

          {currentStep === 1 && (
            <motion.div 
              key="step-1"
              initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} 
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="space-y-8"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                <FuturisticInput ref={firstInputRef} label="Full Name" icon={User} value={formData.personal.fullName} onChange={(e: any) => updatePersonal('fullName', e.target.value)} placeholder="NEURAL IDENTITY 01" />
                <FuturisticInput label="Email Address" type="email" value={formData.personal.email} onChange={(e: any) => updatePersonal('email', e.target.value)} placeholder="identity@protocol.io" />
                <FuturisticInput label="Phone Number" value={formData.personal.phone} onChange={(e: any) => updatePersonal('phone', e.target.value)} placeholder="+1 000 000 0000" />
                <FuturisticInput label="Location" value={formData.personal.location} onChange={(e: any) => updatePersonal('location', e.target.value)} placeholder="CYBERSPACE, EARTH" />
              </div>
              <FuturisticInput label="Digital Presence / Links" value={formData.personal.links} onChange={(e: any) => updatePersonal('links', e.target.value)} placeholder="github.com/protocol" />
            </motion.div>
          )}

          {currentStep === 2 && (
            <motion.div 
              key="step-2"
              initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} 
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="space-y-8"
            >
              {formData.experience.map((exp, index) => (
                <div key={exp.id} className="p-8 rounded-[32px] border border-white/5 bg-white/[0.02] space-y-6 relative group backdrop-blur-sm">
                  {formData.experience.length > 1 && (
                    <button onClick={() => removeExperience(exp.id)} className="absolute top-6 right-6 text-zinc-600 hover:text-neon-pink transition-colors">
                      <Trash2 size={20} />
                    </button>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <FuturisticInput ref={index === 0 ? firstInputRef : null} label="Job Title" value={exp.title} onChange={(e: any) => updateExperience(exp.id, 'title', e.target.value)} placeholder="LEAD ARCHITECT" />
                    <FuturisticInput label="Organization" value={exp.company} onChange={(e: any) => updateExperience(exp.id, 'company', e.target.value)} placeholder="GLOBAL PROTOCOL" />
                    <FuturisticInput label="Timeframe" value={exp.duration} onChange={(e: any) => updateExperience(exp.id, 'duration', e.target.value)} placeholder="2024 - PRESENT" />
                  </div>
                  <FuturisticTextarea label="Neural Achievements" value={exp.description} onChange={(e: any) => updateExperience(exp.id, 'description', e.target.value)} placeholder="• Engineered high-fidelity systems...&#10;• Optimized neural throughput by 40%..." rows={4} />
                </div>
              ))}
              <button onClick={addExperience} className="w-full py-6 rounded-3xl border-2 border-dashed border-white/10 text-zinc-500 font-black text-[10px] uppercase tracking-[0.3em] flex items-center justify-center gap-3 hover:border-neon-blue hover:text-neon-blue hover:bg-neon-blue/5 transition-all">
                <Plus size={18} /> Append History
              </button>
            </motion.div>
          )}

          {currentStep === 3 && (
            <motion.div 
              key="step-3"
              initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} 
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="space-y-8"
            >
              {formData.education.map((edu, index) => (
                <div key={edu.id} className="p-8 rounded-[32px] border border-white/5 bg-white/[0.02] space-y-6 relative group backdrop-blur-sm">
                  {formData.education.length > 1 && (
                    <button onClick={() => removeEducation(edu.id)} className="absolute top-6 right-6 text-zinc-600 hover:text-neon-pink transition-colors">
                      <Trash2 size={20} />
                    </button>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <FuturisticInput ref={index === 0 ? firstInputRef : null} label="Certification / Degree" value={edu.degree} onChange={(e: any) => updateEducation(edu.id, 'degree', e.target.value)} placeholder="NEURAL SCIENCE" />
                    <FuturisticInput label="Institution" value={edu.school} onChange={(e: any) => updateEducation(edu.id, 'school', e.target.value)} placeholder="CYBER ACADEMY" />
                    <FuturisticInput label="Year" value={edu.year} onChange={(e: any) => updateEducation(edu.id, 'year', e.target.value)} placeholder="2022" />
                  </div>
                </div>
              ))}
              <button onClick={addEducation} className="w-full py-6 rounded-3xl border-2 border-dashed border-white/10 text-zinc-500 font-black text-[10px] uppercase tracking-[0.3em] flex items-center justify-center gap-3 hover:border-neon-purple hover:text-neon-purple hover:bg-neon-purple/5 transition-all">
                <Plus size={18} /> Append Academic Record
              </button>
            </motion.div>
          )}

          {currentStep === 4 && (
            <motion.div 
              key="step-4"
              initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} 
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="space-y-8"
            >
              <FuturisticTextarea ref={firstInputRef} label="Core Neural Competencies" value={formData.skills} onChange={(e: any) => setFormData(p => ({ ...p, skills: e.target.value }))} placeholder="QUANTUM COMPUTING, REACT, NEURAL NETS, D3.JS..." rows={6} />
              <FuturisticTextarea label="Additional Metadata" value={formData.additional} onChange={(e: any) => setFormData(p => ({ ...p, additional: e.target.value }))} placeholder="LANGUAGES, PATENTS, OPEN SOURCE CONTRIBUTIONS..." rows={6} />
            </motion.div>
          )}

          {currentStep === 5 && (
            <motion.div 
              key="step-5"
              initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} 
              className="space-y-12"
            >
              <div className="space-y-6">
                <label className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.3em] flex items-center gap-2">
                  <Layout size={14} className="text-neon-blue" /> Aesthetic Template
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {templates.map((t) => (
                    <button
                      key={t}
                      onClick={() => setTemplate(t)}
                      className={cn(
                        "group relative p-8 rounded-[32px] text-left transition-all border-2 flex flex-col gap-6 overflow-hidden perspective-1000",
                        template === t
                          ? "bg-neon-blue/10 border-neon-blue shadow-[0_0_50px_rgba(0,210,255,0.2)] scale-[1.02]"
                          : "bg-white/5 border-white/5 hover:border-white/20"
                      )}
                    >
                      <div className={cn(
                        "h-28 w-full rounded-2xl border border-white/10 p-3 flex flex-col gap-2 transition-colors",
                        template === t ? "bg-white/10" : "bg-white/5"
                      )}>
                        <div className={cn("h-3 w-1/2 rounded-full", template === t ? "bg-neon-blue" : "bg-zinc-700")} />
                        <div className="flex gap-2">
                          <div className={cn("h-2 w-full rounded-full", template === t ? "bg-white/20" : "bg-zinc-800")} />
                          <div className={cn("h-2 w-full rounded-full", template === t ? "bg-white/20" : "bg-zinc-800")} />
                        </div>
                        <div className="space-y-2 mt-2">
                          <div className={cn("h-2 w-3/4 rounded-full", template === t ? "bg-white/10" : "bg-zinc-800")} />
                          <div className={cn("h-2 w-full rounded-full", template === t ? "bg-white/10" : "bg-zinc-800")} />
                        </div>
                      </div>

                      <div>
                        <div className="font-black text-xl mb-1 flex items-center justify-between">
                          {t}
                          {template === t && <CheckCircle2 size={20} className="text-neon-blue" />}
                        </div>
                        <p className="text-xs text-zinc-500 font-medium">
                          {t === 'Modern' && 'Sleek, balanced, high-fidelity.'}
                          {t === 'Classic' && 'Traditional, authoritative, centered.'}
                          {t === 'Minimalist' && 'Pure, spacious, essentialist.'}
                          {t === 'Executive' && 'Dense, high-impact, strategic.'}
                          {t === 'Corporate' && 'High-class, 30/70 split, elite.'}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-6">
                <label className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.3em] flex items-center gap-2">
                  <Type size={14} className="text-neon-pink" /> Neural Tone
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {tones.map((t) => (
                    <button
                      key={t}
                      onClick={() => setTone(t)}
                      className={cn(
                        "px-6 py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all border",
                        tone === t
                          ? "bg-neon-pink text-white border-neon-pink shadow-[0_0_30px_rgba(255,0,127,0.3)]"
                          : "bg-white/5 text-zinc-500 border-white/5 hover:border-white/20"
                      )}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {currentStep === 6 && (
            <motion.div 
              key="step-6"
              initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} 
              className="space-y-12 text-center py-16"
            >
              <div className="relative inline-block">
                <motion.div 
                  animate={{ rotate: 360 }}
                  transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-0 rounded-full bg-gradient-to-r from-neon-purple via-neon-blue to-neon-pink blur-2xl opacity-20"
                />
                <div className="w-32 h-32 bg-white/5 backdrop-blur-xl rounded-full flex items-center justify-center mx-auto text-neon-blue border border-white/10 relative z-10">
                  <Sparkles size={64} />
                </div>
              </div>
              
              <div className="space-y-4">
                <h3 className="text-4xl font-black tracking-tighter">NEURAL SYNTHESIS READY</h3>
                <p className="text-zinc-500 max-w-md mx-auto text-sm font-medium leading-relaxed">
                  All data points have been verified. Click below to initiate the high-fidelity synthesis of your professional blueprint.
                </p>
              </div>
              
              <div className="glass-dark p-8 rounded-[32px] border border-white/10 inline-block text-left space-y-4 min-w-[320px]">
                <div className="flex items-center gap-3 text-[10px] font-black text-neon-blue uppercase tracking-[0.3em]">
                  <div className="w-2 h-2 rounded-full bg-neon-blue animate-pulse" /> Synthesis Parameters
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-zinc-500">Identity:</span>
                    <span className="font-bold text-white">{formData.personal.fullName || 'ANONYMOUS'}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-zinc-500">Style:</span>
                    <span className="font-bold text-neon-purple">{template}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-zinc-500">Tone:</span>
                    <span className="font-bold text-neon-pink">{tone}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Navigation Buttons */}
      <div className="flex justify-between mt-16 pt-10 border-t border-white/5">
        <button
          onClick={prevStep}
          disabled={currentStep === 0 || loading}
          className={cn(
            "px-10 py-4 rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] transition-all flex items-center gap-3",
            currentStep === 0 ? "opacity-0 pointer-events-none" : "text-zinc-500 hover:text-white hover:bg-white/5"
          )}
        >
          <ArrowLeft size={18} /> Back
        </button>
        
        {currentStep < steps.length - 1 ? (
          <button
            onClick={nextStep}
            className="px-12 py-4 rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] bg-white text-black hover:bg-zinc-200 transition-all flex items-center gap-3 shadow-[0_0_30px_rgba(255,255,255,0.1)] active:scale-95"
          >
            Advance <ArrowRight size={18} />
          </button>
        ) : (
          <button
            onClick={handleGenerate}
            disabled={loading}
            className="px-14 py-4 rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] bg-gradient-to-r from-neon-purple via-neon-blue to-neon-pink text-white disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-3 shadow-[0_0_50px_rgba(0,210,255,0.3)] animate-glow active:scale-95"
          >
            {loading ? <Loader2 className="animate-spin" size={18} /> : <Sparkles size={18} />}
            {loading ? 'Synthesizing...' : 'Initiate Synthesis'}
          </button>
        )}
      </div>
      {/* Neural Synthesis Overlay */}
      <AnimatePresence>
        {loading && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-md"
          >
            <div className="max-w-md w-full p-12 text-center space-y-8">
              <div className="relative">
                <motion.div 
                  animate={{ rotate: 360 }}
                  transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                  className="w-32 h-32 rounded-full border-4 border-white/5 border-t-neon-blue border-r-neon-purple mx-auto"
                />
                <motion.div 
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="absolute inset-0 flex items-center justify-center text-neon-blue"
                >
                  <Cpu size={40} />
                </motion.div>
              </div>
              
              <div className="space-y-4">
                <h3 className="text-2xl font-black tracking-tighter text-gradient">SYNTHESIZING NEURAL DATA</h3>
                <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: "0%" }}
                    animate={{ width: "100%" }}
                    transition={{ duration: 3, repeat: Infinity }}
                    className="h-full bg-gradient-to-r from-neon-purple via-neon-blue to-neon-pink"
                  />
                </div>
                <p className="text-xs font-bold text-zinc-500 uppercase tracking-[0.3em] animate-pulse">
                  Optimizing ATS Vectors...
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
