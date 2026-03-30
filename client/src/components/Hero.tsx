import { ArrowRight, Terminal } from 'lucide-react';
import { Button, Section, Badge } from './ui';
import { Link } from 'react-router-dom';

export function Hero() {
  return (
    <Section className="relative pt-32 pb-24 md:pt-48 md:pb-40 overflow-hidden border-b border-border/40">
      {/* Subtle Grid - strictly non-intrusive */}
      <div className="absolute inset-0 -z-10 h-full w-full bg-background bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:32px_32px] [mask-image:radial-gradient(ellipse_50%_50%_at_50%_50%,#000_70%,transparent_100%)] dark:bg-[radial-gradient(#ffffff0a_1px,transparent_1px)]"></div>
      
      <div className="flex flex-col items-start max-w-6xl">
        <Badge className="mb-8 rounded-none border-border bg-transparent text-muted-foreground font-medium uppercase tracking-[0.2em] text-[10px]">
          CodeSense AI Platform v1.0
        </Badge>
        
        <h1 className="text-5xl font-bold tracking-tight sm:text-7xl md:text-8xl lg:text-9xl leading-[0.9] text-foreground mb-10">
          Build <span className="text-muted-foreground/30">faster.</span><br />
          Review <span className="text-primary">deeper.</span>
        </h1>
        
        <p className="max-w-xl text-lg md:text-xl text-muted-foreground leading-relaxed font-normal mb-12">
          Eliminate tech debt at the source. Automated structural analysis for modern engineering teams who care about algorithmic performance.
        </p>
        
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 w-full">
          <Link to="/signup" className="w-full sm:w-auto">
            <Button size="lg" className="rounded-none px-10 h-14 text-base font-semibold w-full sm:w-auto">
              Start Building <ArrowRight className="ml-3 h-5 w-5 shrink-0" />
            </Button>
          </Link>
          <a href="#how-it-works" className="group flex items-center gap-3 text-sm font-semibold tracking-tight hover:text-primary transition-colors py-4">
            <Terminal className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0" /> 
            Documentation <span className="text-muted-foreground/40 font-normal">→</span>
          </a>
        </div>
      </div>
    </Section>
  );
}
