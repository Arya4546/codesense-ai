import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useAuthStore } from '../store/authStore';
import { Button } from '../components/ui';
import { Skeleton } from '../components/ui/Loader';
import { 
  FaGithub, 
  FaRotate, 
  FaArrowUpRightFromSquare, 
  FaCodeFork, 
  FaTerminal,
  FaPlus,
  FaFileCode
} from 'react-icons/fa6';
import { cn } from '../lib/utils';

interface Repository {
  id: string;
  name: string;
  fullName: string;
  language: string | null;
  isPrivate: boolean;
  cloneUrl: string;
  isTracked: boolean;
}

export function Repositories() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuthStore();
  const [repos, setRepos] = useState<Repository[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthenticated) {
      fetchRepos();
    }
  }, [isAuthenticated]);

  const fetchRepos = async () => {
    try {
      setIsLoading(true);
      const response = await api.get('/repositories');
      setRepos(response.data);
    } catch (error) {
      console.error('Failed to fetch repositories:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLinkGithub = async () => {
    try {
      const response = await api.get('/github/auth');
      if (response.data.url) {
        window.location.href = response.data.url;
      }
    } catch (error) {
      console.error('Failed to get GitHub auth URL:', error);
    }
  };

  const handleSync = async () => {
    try {
      setIsSyncing(true);
      await api.post('/github/sync', { token: localStorage.getItem('githubToken') });
      await fetchRepos();
    } catch (error) {
      console.error('Sync failed:', error);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleToggleTracking = async (repoId: string) => {
    try {
      setTogglingId(repoId);
      const githubToken = localStorage.getItem('githubToken');
      
      const response = await api.patch(`/repositories/${repoId}/track`, {}, {
        headers: {
          'x-github-token': githubToken
        }
      });

      setRepos(prevRepos => 
        prevRepos.map(repo => 
          repo.id === repoId ? { ...repo, isTracked: response.data.isTracked } : repo
        )
      );
    } catch (error) {
      console.error('Failed to toggle tracking:', error);
    } finally {
      setTogglingId(null);
    }
  };

  if (!isAuthenticated) return null;

  return (
    <div className="w-full">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-16">
        <div>
          <h1 className="text-4xl font-bold tracking-tight mb-2">Your Repositories</h1>
          <p className="text-muted-foreground text-sm font-medium uppercase tracking-[0.2em]">Platform / Sources</p>
        </div>
        
        <div className="flex items-center gap-3">
          <Button onClick={handleSync} isLoading={isSyncing} variant="outline" className="rounded-none px-6 border-border/60 flex flex-nowrap whitespace-nowrap">
            <FaRotate className={cn("mr-2 h-3.5 w-3.5", isSyncing && "animate-spin")} /> Sync Library
          </Button>
          <Button onClick={handleLinkGithub} className="rounded-none px-6 flex flex-nowrap whitespace-nowrap">
            <FaPlus className="mr-2 h-3.5 w-3.5" /> New Connection
          </Button>
        </div>
      </div>

      {!user?.githubId ? (
        <div className="border border-dashed border-border p-20 text-center flex flex-col items-center bg-muted/5">
          <div className="h-20 w-20 bg-muted/20 flex items-center justify-center mb-8 border border-border/40">
            <FaGithub className="h-10 w-10 text-muted-foreground/40" />
          </div>
          <h2 className="text-2xl font-bold mb-3 tracking-tight">Connect your GitHub Identity</h2>
          <p className="text-muted-foreground max-w-sm mb-10 leading-relaxed text-sm">
            Authorize CodeSense AI to synchronize your repository metadata for automated structural analysis.
          </p>
          <Button onClick={handleLinkGithub} size="lg" className="rounded-none px-12 py-7 font-bold uppercase tracking-widest text-xs">
            Authenticate with GitHub
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-border/40 border border-border/40 overflow-hidden">
          {isLoading ? (
            Array(6).fill(0).map((_, i) => (
              <div key={i} className="bg-background p-10">
                <Skeleton className="h-6 w-1/2 mb-4 rounded-none" />
                <Skeleton className="h-4 w-3/4 mb-10 rounded-none " />
                <div className="flex gap-4">
                  <Skeleton className="h-8 w-24 rounded-none" />
                  <Skeleton className="h-8 w-24 rounded-none" />
                </div>
              </div>
            ))
          ) : repos.length === 0 ? (
            <div className="col-span-full bg-background p-24 text-center">
              <FaTerminal className="mx-auto h-12 w-12 text-muted-foreground/20 mb-8" />
              <h3 className="text-xl font-bold mb-3">No active connections</h3>
              <p className="text-muted-foreground mb-10 text-sm">You haven't synchronized any repositories to this organization yet.</p>
              <Button onClick={handleSync} variant="outline" className="rounded-none px-10">
                Refresh Dashboard
              </Button>
            </div>
          ) : (
            repos.map((repo) => (
              <div key={repo.id} className="bg-background p-10 group transition-all hover:bg-muted/5 border-transparent hover:border-primary/20 border">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="text-2xl font-bold tracking-tight mb-2 flex items-center gap-2">
                      {repo.name}
                      {repo.isPrivate && <span className="text-[9px] uppercase font-black tracking-[0.2em] bg-muted px-2 py-0.5 border border-border text-muted-foreground/70">Private</span>}
                    </h3>
                    <p className="text-xs text-muted-foreground font-mono opacity-60 uppercase tracking-tighter">{repo.fullName}</p>
                  </div>
                  <a href={repo.cloneUrl} target="_blank" rel="noreferrer" className="text-muted-foreground hover:text-primary transition-colors p-2">
                    <FaArrowUpRightFromSquare className="h-4 w-4" />
                  </a>
                </div>
                
                <div className="flex items-center gap-8 mb-10">
                  <div className="flex items-center gap-2.5 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                    <div className={cn("h-2.5 w-2.5 rounded-none", repo.language === 'TypeScript' ? 'bg-blue-500' : 'bg-green-500')} />
                    {repo.language || 'Plain Text'}
                  </div>
                  <div className="flex items-center gap-2.5 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                    <FaCodeFork className="h-3 w-3" />
                    Tracking Main
                  </div>
                </div>
                
                <div className="flex gap-3">
                  <Button 
                    size="sm" 
                    onClick={() => handleToggleTracking(repo.id)}
                    isLoading={togglingId === repo.id}
                    className={cn(
                      "rounded-none px-6 text-[10px] font-black tracking-widest uppercase transition-all",
                      repo.isTracked 
                        ? "bg-green-600 hover:bg-green-700 text-white border-green-600" 
                        : "bg-primary"
                    )}
                  >
                    {repo.isTracked ? 'Stop Tracking' : 'Start Analysis'}
                  </Button>
                  {repo.isTracked && (
                    <Button 
                      size="sm" 
                      variant="outline" 
                      onClick={() => navigate(`/repositories/${repo.id}`)}
                      className="rounded-none px-6 text-[10px] font-black tracking-widest uppercase border-primary/20 hover:border-primary text-primary hover:bg-primary/5 transition-all"
                    >
                      <FaFileCode className="mr-2 h-3.5 w-3.5" /> View Reports
                    </Button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
