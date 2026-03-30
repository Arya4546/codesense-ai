import { Triangle } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-3 group">
      <Triangle className="h-5 w-5 fill-primary text-primary transition-transform group-hover:rotate-180 duration-700" />
      <span className="text-xl font-bold tracking-[-0.03em] text-foreground uppercase">
        CODESENSE
      </span>
    </Link>
  );
}
