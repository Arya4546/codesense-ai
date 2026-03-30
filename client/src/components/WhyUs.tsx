import { CheckCircle2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Skeleton } from './ui/Loader';

const benefits = [
  "True contextual understanding of your architectural patterns.",
  "Automated discovery of O(n²) bottlenecks in critical paths.",
  "Massively parallel analysis powered by distributed BullMQ infrastructure.",
  "Proprietary AST parsing engine for deep logic validation.",
  "Zero-config integration for GitHub and GitLab pipelines.",
  "Real-time team collaboration with absolute zero latency."
];

export function WhyUs() {
  const [isAnalyzing, setIsAnalyzing] = useState(true);

  // Snappy loading state
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsAnalyzing(false);
    }, 300); 
    return () => clearTimeout(timer);
  }, []);

  return (
    <section id="why-us" className="py-24 border-b border-border/40 bg-background">
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
          <div>
            <h2 className="text-4xl font-bold tracking-tight text-foreground mb-8">Performance first. Always.</h2>
            <p className="text-lg text-muted-foreground leading-relaxed mb-12 max-w-lg">
              Static analysis is yesterday. CodeSense AI thinks like a human senior engineer, but reviews at the speed of your CPU.
            </p>
            
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-6">
              {benefits.map((benefit, index) => (
                <li key={index} className="flex items-start gap-4">
                  <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <span className="text-sm md:text-base text-foreground/90 font-medium tracking-tight">{benefit}</span>
                </li>
              ))}
            </ul>
          </div>
          
          <div className="relative" onClick={() => setIsAnalyzing(true)}>
            <div className="relative border border-border bg-[#050608] flex flex-col font-mono text-[13px] h-[400px] shadow-none">
              <div className="border-b border-white/5 bg-[#010409] px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-1.5 w-1.5 bg-muted-foreground/30" />
                  <div className="h-1.5 w-1.5 bg-muted-foreground/30" />
                  <div className="h-1.5 w-1.5 bg-muted-foreground/30" />
                  <span className="ml-3 text-[10px] text-muted-foreground/50 font-sans tracking-widest uppercase font-bold">analyze_pr.js</span>
                </div>
                <span className="text-[9px] text-muted-foreground/30 font-sans tracking-[0.2em] uppercase">Click to re-run</span>
              </div>
              <div className="p-8 flex-1 text-[#e6edf3] overflow-hidden">
                {isAnalyzing ? (
                  <div className="space-y-6">
                    <Skeleton className="h-3 w-[60%] bg-[#1f2428] rounded-none" />
                    <Skeleton className="h-3 w-[40%] bg-[#1f2428] rounded-none" />
                    <div className="pl-6 mt-8 space-y-4 border-l border-border/10 py-2">
                      <Skeleton className="h-2 w-[20%] bg-[#1f2428] rounded-none" />
                      <Skeleton className="h-2 w-[80%] bg-[#1f2428] rounded-none" />
                      <Skeleton className="h-20 w-full bg-[#1f2428] rounded-none" />
                    </div>
                  </div>
                ) : (
                  <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                    <div className="mb-1"><span className="text-[#ff7b72]">async function</span> <span className="text-[#d2a8ff]">optimize</span>(buffer) {'{'}</div>
                    <div className="pl-4 text-[#8b949e] opacity-50 italic">{'// CodeSense AI detected performance regression'}</div>
                    <div className="pl-4 mt-6">
                      <div className="bg-[#10b981]/5 border-l-2 border-[#10b981] p-5 relative">
                        <div className="text-[#10b981] mb-3 font-bold font-sans flex items-center gap-2 text-[11px] tracking-[0.2em] uppercase">
                          <span className="h-1.5 w-1.5 bg-[#10b981] animate-pulse"></span> Analysis Complete
                        </div>
                        <p className="text-[#8b949e] leading-6 font-sans">
                          Structural risk detected: <span className="text-[#ff7b72] font-semibold">Exponential Complexity</span>. 
                          The recursive call lacks memoization. Switch to an iterative Map-based approach to reduce O(2ⁿ) to O(n).
                        </p>
                      </div>
                    </div>
                    <div className="mt-4">{'}'}</div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
