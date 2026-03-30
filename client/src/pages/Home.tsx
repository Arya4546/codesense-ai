import { Hero, Features, HowItWorks, WhyUs, AuthCTA } from '../components';

export function Home() {
  return (
    <main className="flex min-h-screen flex-col">
      <Hero />
      <Features />
      <HowItWorks />
      <WhyUs />
      <AuthCTA />
    </main>
  );
}
