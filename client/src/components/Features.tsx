import { BrainCircuit, Cpu, GitPullRequest, Zap } from 'lucide-react';

const features = [
  {
    icon: BrainCircuit,
    title: 'Stop merging tech debt.',
    description: 'Get code reviews that actually understand your architecture, catching logical flaws before they hit main.',
  },
  {
    icon: Cpu,
    title: 'Prevent production crashes.',
    description: 'Catch O(n²) loops and memory leaks instantly. Run automated Big-O analysis on every pull request to guarantee performance at scale.',
  },
  {
    icon: Zap,
    title: 'Unblock your CI/CD.',
    description: 'No more waiting hours for pipeline tests. Receive instant inline feedback the second your developers push code.',
  },
  {
    icon: GitPullRequest,
    title: 'Never leave your workflow.',
    description: 'Resolve threads directly in the platform. Syncs perfectly with GitHub so your engineering team stays completely aligned.',
  },
];

export function Features() {
  return (
    <section id="features" className="border-b border-border/40 bg-background">
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-border/40">
          {features.map((feature) => (
            <div key={feature.title} className="group flex flex-col p-10 lg:p-12 transition-colors hover:bg-muted/30">
              <feature.icon className="h-6 w-6 mb-8 text-muted-foreground group-hover:text-primary transition-colors" />
              <h3 className="mb-4 text-2xl font-bold tracking-tight text-foreground">{feature.title}</h3>
              <p className="text-lg text-muted-foreground/80 leading-relaxed font-normal">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
