import React, { useRef, useState } from 'react';
import Markdown from 'react-markdown';
import { Printer, Copy, Check, Download, Share2, Image as ImageIcon, FileText } from 'lucide-react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { toPng } from 'html-to-image';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { cn } from '../lib/utils';

import { Tone, Template } from '../types';

interface ResumePreviewProps {
  markdown: string;
  template: Template;
}

export const ResumePreview: React.FC<ResumePreviewProps> = ({ markdown, template }) => {
  const [copied, setCopied] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const resumeRef = useRef<HTMLDivElement>(null);

  // 3D Tilt Effect
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x);
  const mouseYSpring = useSpring(y);

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["10deg", "-10deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-10deg", "10deg"]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const xPct = mouseX / width - 0.5;
    const yPct = mouseY / height - 0.5;
    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    const blob = new Blob([markdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'resume-blueprint.md';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadPDF = async () => {
    if (!resumeRef.current) return;
    
    try {
      const canvas = await html2canvas(resumeRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });
      
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save('resume.pdf');
    } catch (err) {
      console.error('Failed to download PDF:', err);
    }
  };

  const handleDownloadImage = async () => {
    if (!resumeRef.current) return;
    
    try {
      const dataUrl = await toPng(resumeRef.current, {
        cacheBust: true,
        backgroundColor: '#ffffff',
        style: {
          transform: 'scale(1)',
          transformOrigin: 'top left',
        }
      });
      
      const link = document.createElement('a');
      link.download = 'resume-blueprint.png';
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Failed to download image:', err);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center print:hidden">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-neon-pink animate-pulse" />
          <h3 className="text-xs font-black uppercase tracking-[0.3em] text-zinc-500">Neural Preview Output</h3>
        </div>
        <div className="flex gap-3">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={copyToClipboard}
            className="p-3 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 transition-colors text-zinc-400"
            title="Copy Markdown"
          >
            {copied ? <Check size={18} className="text-emerald-500" /> : <Copy size={18} />}
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleDownloadPDF}
            className="p-3 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 transition-colors text-zinc-400"
            title="Download as PDF"
          >
            <FileText size={18} />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleDownloadImage}
            className="p-3 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 transition-colors text-zinc-400"
            title="Download as PNG"
          >
            <ImageIcon size={18} />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleDownload}
            className="p-3 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 transition-colors text-zinc-400"
            title="Download Markdown"
          >
            <Download size={18} />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handlePrint}
            className="flex items-center gap-3 px-6 py-3 rounded-xl bg-gradient-to-r from-neon-purple to-neon-blue text-white shadow-lg shadow-neon-blue/20 text-xs font-black uppercase tracking-widest"
          >
            <Printer size={18} />
            Export Blueprint
          </motion.button>
        </div>
      </div>

      <motion.div 
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        className="relative group perspective-1000"
      >
        {/* Glow Effect */}
        <div className="absolute -inset-1 bg-gradient-to-r from-neon-purple via-neon-blue to-neon-pink rounded-[32px] blur-2xl opacity-10 group-hover:opacity-20 transition-opacity duration-500" />
        
        <div className="relative glass-dark rounded-[32px] border border-white/10 overflow-hidden print:border-none print:shadow-none print:rounded-none transition-all duration-500">
          <div 
            ref={resumeRef}
            className={cn(
              "p-12 min-h-[1056px] w-full max-w-[816px] mx-auto bg-white text-zinc-900 resume-print-area print:p-0 print:min-h-0 shadow-2xl relative",
              template === 'Corporate' && "corporate-layout"
            )}
            style={{ transform: "translateZ(50px)" }}
          >
            {template === 'Corporate' && (
              <div className="absolute top-12 right-12 w-32 h-32 rounded-full border-4 border-[#1e3a8a]/20 overflow-hidden print:border-[#1e3a8a]">
                <img 
                  src="https://picsum.photos/seed/corporate/200/200" 
                  alt="Profile" 
                  className="w-full h-full object-cover grayscale"
                  referrerPolicy="no-referrer"
                />
              </div>
            )}
            <div className={cn(
              "markdown-body prose prose-zinc max-w-none",
              template === 'Corporate' && "corporate-theme"
            )}>
              <Markdown>{markdown}</Markdown>
            </div>
          </div>
        </div>
        
        {/* Floating Icons Decoration */}
        <motion.button 
          whileHover={{ scale: 1.1, rotate: -5 }}
          whileTap={{ scale: 0.9 }}
          onClick={handleDownloadImage}
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 3, repeat: Infinity }}
          className="absolute -top-6 -right-6 w-12 h-12 rounded-2xl glass border border-white/20 flex items-center justify-center text-neon-blue shadow-xl z-20 cursor-pointer"
          title="Download as PNG"
        >
          <ImageIcon size={20} />
        </motion.button>
        <motion.button 
          whileHover={{ scale: 1.1, rotate: 5 }}
          whileTap={{ scale: 0.9 }}
          onClick={handleDownloadPDF}
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 4, repeat: Infinity }}
          className="absolute -bottom-6 -left-6 w-12 h-12 rounded-2xl glass border border-white/20 flex items-center justify-center text-neon-pink shadow-xl z-20 cursor-pointer"
          title="Download Neural Blueprint (PDF)"
        >
          <FileText size={20} />
        </motion.button>
      </motion.div>

      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .resume-print-area, .resume-print-area * {
            visibility: visible;
          }
          .resume-print-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            margin: 0;
            padding: 0;
          }
          @page {
            margin: 0.5in;
          }
        }
        .markdown-body h1 { font-size: 2.25rem; font-weight: 800; border-bottom: 2px solid #18181b; padding-bottom: 0.5rem; margin-bottom: 1.5rem; }
        .markdown-body h2 { font-size: 1.5rem; font-weight: 700; border-bottom: 1px solid #e4e4e7; padding-bottom: 0.25rem; margin-top: 1.5rem; margin-bottom: 1rem; text-transform: uppercase; letter-spacing: 0.05em; }
        .markdown-body h3 { font-size: 1.125rem; font-weight: 600; margin-top: 1rem; margin-bottom: 0.5rem; }
        .markdown-body p { margin-bottom: 0.75rem; line-height: 1.6; }
        .markdown-body ul { list-style-type: disc; padding-left: 1.5rem; margin-bottom: 1rem; }
        .markdown-body li { margin-bottom: 0.25rem; }
        .markdown-body strong { font-weight: 600; }

        /* Corporate Template Specific Styles */
        .corporate-theme {
          color: #1f2937; /* Charcoal */
        }
        .corporate-theme h1 {
          color: #1e3a8a; /* Dark Blue */
          border-bottom: 3px solid #1e3a8a;
          margin-right: 160px; /* Space for photo */
        }
        .corporate-theme h2 {
          color: #1e3a8a;
          border-bottom: 2px solid #1e3a8a;
          padding-bottom: 4px;
          margin-top: 2.5rem;
          font-size: 1.25rem;
          letter-spacing: 0.1em;
        }
        .corporate-theme h3 {
          color: #111827;
          font-size: 1.1rem;
          margin-top: 1.5rem;
        }
        .corporate-theme p, .corporate-theme li {
          font-size: 0.95rem;
          color: #374151;
        }
        .corporate-theme ul {
          list-style-type: square;
        }
        .corporate-theme strong {
          color: #111827;
        }

        /* Attempting a 2-column layout for Corporate using grid if sections are identifiable */
        /* This is a bit experimental with flat Markdown output */
        .corporate-layout .markdown-body {
          display: grid;
          grid-template-columns: 1fr;
          gap: 0;
        }

        @media screen and (min-width: 800px) {
          /* We can't easily split flat HTML into columns without wrapping, 
             but we can style it to look professional and elite. */
        }
      `}</style>
    </div>
  );
};
