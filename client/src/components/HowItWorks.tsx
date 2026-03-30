import { GitMerge, Inbox, Play } from 'lucide-react';

const steps = [
  {
    icon: GitMerge,
    title: 'Zero-config authentication.',
    description: 'Instantly link your organization. CodeSense scans repository metadata in seconds—never touching your source code directly.',
  },
  {
    icon: Play,
    title: 'Real-world structural parsing.',
    description: 'We go beyond linting. Our engine performs AST analysis on every push to detect logical regressions and Big O inefficiencies.',
  },
  {
    icon: Inbox,
    title: 'Actionable performance feedback.',
    description: 'Stop hunting for bottlenecks. Receive precise, production-ready suggestions directly on your pull requests automatically.',
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-32 border-b border-border/40 bg-background">
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex flex-col lg:flex-row gap-24 justify-between items-start">
          <div className="lg:w-1/2">
            <h2 className="text-5xl font-bold tracking-tight text-foreground mb-8 leading-[1.1]">Seamless integration. <br />Expert results.</h2>
            <p className="text-xl text-muted-foreground leading-relaxed font-normal max-w-md">
              Engineered to vanish into your workflow. No separate tabs, no friction—just clean code.
            </p>
          </div>
          
          <div className="lg:w-1/2 space-y-16">
            {steps.map((step, i) => (
              <div key={i} className="flex gap-8 group">
                <div className="flex flex-col items-center">
                  <div className="flex h-12 w-12 items-center justify-center border border-border bg-background group-hover:border-primary transition-colors">
                    <step.icon className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                  {i !== steps.length - 1 && <div className="w-px h-full bg-border/40 mt-6" />}
                </div>
                <div className="pb-8">
                  <h3 className="text-2xl font-bold tracking-tight mb-4 text-foreground">{step.title}</h3>
                  <p className="text-lg text-muted-foreground leading-relaxed font-normal">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
