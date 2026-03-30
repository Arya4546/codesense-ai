import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { Button } from './ui/Button';
import { ThemeToggle } from './ThemeToggle';
import { Logo } from './Logo';
import { cn } from '../lib/utils';
import { useAuthStore } from '../store/authStore';

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { isAuthenticated, logout } = useAuthStore();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={cn(
        'fixed top-0 z-50 w-full transition-all duration-200',
        isScrolled
          ? 'border-b border-border bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/60'
          : 'bg-transparent'
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Logo />

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-4">
          <nav className="flex items-center gap-6 text-sm font-medium text-muted-foreground mr-4">
            <a href="/#features" className="hover:text-foreground transition-colors">Features</a>
            <a href="/#how-it-works" className="hover:text-foreground transition-colors">How it Works</a>
            {isAuthenticated && (
              <Link to="/repositories" className="hover:text-foreground transition-colors">Repositories</Link>
            )}
          </nav>

          <div className="h-4 w-px bg-border" />

          <ThemeToggle />

          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" className="rounded-none px-4" onClick={logout}>
                Log out
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login">
                <Button variant="ghost" size="sm" className="rounded-none">
                  Log in
                </Button>
              </Link>
              <Link to="/signup">
                <Button size="sm" className="rounded-none">Get Started</Button>
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Nav Toggle */}
        <div className="flex md:hidden items-center gap-2">
          <ThemeToggle />
          <Button variant="ghost" size="sm" className="px-2" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-b border-border bg-background px-6 py-4 flex flex-col gap-4 shadow-lg absolute w-full left-0 top-16">
          <nav className="flex flex-col gap-4 text-sm font-medium text-muted-foreground">
            <a href="#features" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-foreground transition-colors">Features</a>
            <a href="#how-it-works" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-foreground transition-colors">How it Works</a>
            <a href="#why-us" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-foreground transition-colors">Why Us</a>
          </nav>
          
          <div className="h-px w-full bg-border" />
          
          {isAuthenticated ? (
            <div className="flex flex-col gap-2">
              <Button variant="outline" className="w-full justify-center rounded-none" onClick={() => { logout(); setIsMobileMenuOpen(false); }}>
                Log out
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <Link to="/login" onClick={() => setIsMobileMenuOpen(false)}>
                <Button variant="outline" className="w-full justify-center rounded-none">
                  Log in
                </Button>
              </Link>
              <Link to="/signup" onClick={() => setIsMobileMenuOpen(false)}>
                <Button className="w-full justify-center rounded-none">Get Started</Button>
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
