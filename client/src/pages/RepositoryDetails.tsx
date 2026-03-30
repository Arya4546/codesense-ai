import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getRepoAnalyses } from '../services/api';
import { Button } from '../components/ui';
import { Skeleton } from '../components/ui/Loader';
import { 
  FaArrowLeft, 
  FaClock, 
  FaSpinner, 
  FaChartBar,
  FaChevronRight
} from 'react-icons/fa6';
import { FaCheckCircle, FaTimesCircle as FaXmarkCircle } from 'react-icons/fa';
import { cn } from '../lib/utils';
import { formatDistanceToNow } from 'date-fns';

interface AnalysisSummary {
  id: string;
  prNumber: number;
  prAction: string;
  senderLogin: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  fileCount: number;
  totalFunctions: number;
  maxComplexity: number;
  hasRecursion: boolean;
  duplicateBlockCount: number;
  createdAt: string;
}

export function RepositoryDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [analyses, setAnalyses] = useState<AnalysisSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchAnalyses();
    }
  }, [id]);

  const fetchAnalyses = async () => {
    try {
      setIsLoading(true);
      const data = await getRepoAnalyses(id!);
      setAnalyses(data.analyses || []);
    } catch (error) {
      console.error('Failed to fetch analyses:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <FaCheckCircle className="text-green-500" />;
      case 'failed': return <FaXmarkCircle className="text-destructive" />;
      case 'processing': return <FaSpinner className="text-primary animate-spin" />;
      default: return <FaClock className="text-muted-foreground" />;
    }
  };

  return (
    <div className="w-full">
      <Button 
        variant="ghost" 
        onClick={() => navigate('/repositories')}
        className="mb-8 p-0 hover:bg-transparent hover:text-primary transition-colors h-auto rounded-none"
      >
        <FaArrowLeft className="mr-2 h-3.5 w-3.5" /> Back to Repositories
      </Button>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-16">
        <div>
          <h1 className="text-4xl font-bold tracking-tight mb-2">Analysis History</h1>
          <p className="text-muted-foreground text-sm font-medium uppercase tracking-[0.2em]">Repository Insights</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-px bg-border/40 border border-border/40 overflow-hidden">
        {isLoading ? (
          Array(4).fill(0).map((_, i) => (
            <div key={i} className="bg-background p-8 flex items-center justify-between">
              <div>
                <Skeleton className="h-6 w-32 mb-3 rounded-none" />
                <Skeleton className="h-4 w-48 rounded-none" />
              </div>
              <Skeleton className="h-10 w-24 rounded-none" />
            </div>
          ))
        ) : analyses.length === 0 ? (
          <div className="bg-background p-24 text-center">
            <FaChartBar className="mx-auto h-12 w-12 text-muted-foreground/20 mb-8" />
            <h3 className="text-xl font-bold mb-3">No PR Analyses Yet</h3>
            <p className="text-muted-foreground mb-10 text-sm">Open a Pull Request on GitHub to trigger the CodeSense AI pipeline.</p>
          </div>
        ) : (
          analyses.map((analysis) => (
            <div 
              key={analysis.id} 
              onClick={() => navigate(`/analyses/${analysis.id}`)}
              className="bg-background p-6 md:p-8 group transition-all hover:bg-muted/10 border-transparent hover:border-primary/20 border cursor-pointer hover:shadow-[0_0_20px_rgba(var(--primary),0.05)] relative"
            >
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                {/* PR Info */}
                <div className="md:col-span-5 flex items-start gap-4">
                  <div className="mt-1">{getStatusIcon(analysis.status)}</div>
                  <div>
                    <h3 className="text-lg font-bold tracking-tight mb-1 group-hover:text-primary transition-colors flex items-center gap-2">
                      PR #{analysis.prNumber}
                      <span className="text-[9px] uppercase font-black tracking-[0.2em] bg-muted px-2 py-0.5 border border-border text-muted-foreground">
                        {analysis.prAction}
                      </span>
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      Triggered by <span className="font-bold text-foreground">{analysis.senderLogin}</span> • {formatDistanceToNow(new Date(analysis.createdAt), { addSuffix: true })}
                    </p>
                  </div>
                </div>

                {/* Metrics */}
                {analysis.status === 'completed' && (
                  <div className="md:col-span-6 flex items-center gap-6 text-sm">
                    <div>
                      <span className="text-muted-foreground block text-[10px] uppercase font-bold tracking-widest mb-1">Files</span>
                      <span className="font-bold">{analysis.fileCount}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block text-[10px] uppercase font-bold tracking-widest mb-1">Max Complexity</span>
                      <span className={cn(
                        "font-bold",
                        analysis.maxComplexity > 15 ? "text-destructive" : analysis.maxComplexity > 8 ? "text-yellow-500" : ""
                      )}>{analysis.maxComplexity}</span>
                    </div>
                    {(analysis.hasRecursion || analysis.duplicateBlockCount > 0) && (
                      <div className="flex gap-2 border-l border-border/50 pl-6 h-10 items-center">
                        {analysis.hasRecursion && <span title="Recursion Detected" className="text-yellow-500 font-bold">↻</span>}
                        {analysis.duplicateBlockCount > 0 && <span title="Duplicates Detected" className="text-destructive font-bold text-xs">{analysis.duplicateBlockCount}x Dup</span>}
                      </div>
                    )}
                  </div>
                )}
                
                {analysis.status !== 'completed' && (
                  <div className="md:col-span-6 flex items-center text-sm text-muted-foreground italic">
                    {analysis.status === 'processing' ? 'Analysis running in background...' : analysis.status === 'failed' ? 'Analysis pipeline failed.' : 'Queued for analysis...'}
                  </div>
                )}

                {/* Arrow */}
                <div className="md:col-span-1 flex justify-end">
                  <FaChevronRight className="h-4 w-4 text-muted-foreground/30 group-hover:text-primary transition-colors group-hover:translate-x-1" />
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
