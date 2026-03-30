import { ArrowRight } from 'lucide-react';
import { Button } from './ui';
import { Link } from 'react-router-dom';

export function AuthCTA() {
  return (
    <section className="py-40 border-b border-border/40 bg-background">
      <div className="mx-auto flex flex-col items-center text-center max-w-5xl px-6">
        <h2 className="text-5xl md:text-7xl lg:text-8xl font-bold tracking-tighter mb-10 leading-[0.95]">
          Ready to ship <br /><span className="text-primary underline underline-offset-8 decoration-border/30">faster?</span>
        </h2>
        
        <p className="text-xl text-muted-foreground font-normal max-w-2xl mb-14 leading-relaxed">
          Join high-performance engineering teams getting human-like PR reviews in milliseconds.
        </p>
        
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <Link to="/signup">
            <Button size="lg" className="rounded-none px-12 h-14 bg-foreground text-background hover:bg-foreground/90 font-bold">
              GET STARTED <ArrowRight className="ml-3 h-5 w-5 shrink-0" />
            </Button>
          </Link>
          <Link to="/login">
            <Button variant="ghost" size="lg" className="rounded-none px-12 h-14 text-foreground font-semibold hover:bg-secondary border border-transparent hover:border-border">
              LOG IN
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
