import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getAnalysisById, getFileContent, getComments } from '../services/api';
import { socketService } from '../services/socket';
import { Button } from '../components/ui';
import { Skeleton } from '../components/ui/Loader';
import { CodeViewer } from '../components/ui/CodeViewer';
import { type CommentType } from '../components/ui/CommentThread';
import { 
  FaArrowLeft, 
  FaSpinner, 
  FaClock,
  FaRobot,
  FaTriangleExclamation,
  FaTerminal
} from 'react-icons/fa6';
import { FaCheckCircle, FaTimesCircle as FaXmarkCircle } from 'react-icons/fa';
import { cn } from '../lib/utils';
import { formatDistanceToNow } from 'date-fns';

interface FileAnalysis {
  filename: string;
  language: string;
  aiReview?: {
    summary: string;
    issues: { line: number; description: string; severity: 'low' | 'medium' | 'high' }[];
    optimizations: { suggestion: string; benefitedMetric: string }[];
  };
  metrics: {
    totalFunctions: number;
    totalLoops: number;
    maxNestingDepth: number;
    avgComplexity: number;
    maxComplexity: number;
    hasRecursion: boolean;
    duplicateBlockCount: number;
  };
}

interface AnalysisDetail {
  id: string;
  repositoryId: string;
  prNumber: number;
  prAction: string;
  senderLogin: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  fileCount: number;
  totalFunctions: number;
  totalLoops: number;
  maxComplexity: number;
  hasRecursion: boolean;
  duplicateBlockCount: number;
  results: FileAnalysis[];
  aiSummary: { filename: string; review: NonNullable<FileAnalysis['aiReview']> }[] | null;
  errorMessage: string | null;
  duration: number | null;
  createdAt: string;
  repository: {
    id: string;
    name: string;
    fullName: string;
  };
}

export function AnalysisDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [analysis, setAnalysis] = useState<AnalysisDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Phase 10: Code Viewer State
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [fileContent, setFileContent] = useState<string>('');
  const [comments, setComments] = useState<CommentType[]>([]);
  const [isLoadingCode, setIsLoadingCode] = useState(false);

  useEffect(() => {
    if (id) {
      fetchAnalysis();

      socketService.connect();
      const socket = socketService.getSocket();
      if (socket) {
        socket.emit('join_analysis', { analysisId: id });
        
        socket.on('analysis_status_changed', (data: { analysisId: string; status: string }) => {
          if (data.analysisId === id) {
            fetchAnalysis();
          }
        });
      }
    }

    return () => {
      const socket = socketService.getSocket();
      if (socket && id) {
        socket.emit('leave_analysis', { analysisId: id });
        socket.off('analysis_status_changed');
      }
    };
  }, [id]);

  const fetchAnalysis = async () => {
    try {
      setIsLoading(true);
      const data = await getAnalysisById(id!);
      setAnalysis(data.data.analysis);
    } catch (error) {
      console.error('Failed to fetch analysis details:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewFile = async (filename: string) => {
    try {
      setSelectedFile(filename);
      setIsLoadingCode(true);
      const [contentRes, commentsRes] = await Promise.all([
        getFileContent(id!, filename),
        getComments(id!, filename)
      ]);
      setFileContent(contentRes.data.content);
      setComments(commentsRes.data.comments);
    } catch (err) {
      console.error('Failed to load file contents', err);
    } finally {
      setIsLoadingCode(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <FaCheckCircle className="text-primary h-6 w-6" />;
      case 'failed': return <FaXmarkCircle className="text-destructive h-6 w-6" />;
      case 'processing': return <FaSpinner className="text-primary animate-spin h-6 w-6" />;
      default: return <FaClock className="text-muted-foreground h-6 w-6" />;
    }
  };

  if (isLoading) {
    return (
      <div className="w-full max-w-5xl mx-auto">
        <Skeleton className="h-4 w-32 mb-12 rounded-none" />
        <Skeleton className="h-10 w-3/4 mb-4 rounded-none" />
        <Skeleton className="h-4 w-1/3 mb-12 rounded-none" />
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-12">
          {Array(4).fill(0).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full rounded-none" />
          ))}
        </div>
        
        <Skeleton className="h-64 w-full rounded-none" />
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="text-center p-24 bg-border/40">
        <h2 className="text-2xl font-bold mb-4">Analysis Not Found</h2>
        <Button onClick={() => navigate('/repositories')} className="rounded-none">Return to Dashboard</Button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto pb-24">
      <Button 
        variant="ghost" 
        onClick={() => navigate(`/repositories/${analysis.repositoryId}`)}
        className="mb-10 p-0 hover:bg-transparent hover:text-primary transition-colors h-auto rounded-none text-muted-foreground font-semibold uppercase tracking-widest text-[10px]"
      >
        <FaArrowLeft className="mr-2 h-3 w-3" /> Back to PR History
      </Button>

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-16 px-2 md:px-0">
        <div>
          <div className="flex items-center gap-3 mb-2">
            {getStatusIcon(analysis.status)}
            <h1 className="text-4xl font-bold tracking-tight">Pull Request #{analysis.prNumber}</h1>
          </div>
          <p className="text-muted-foreground text-sm font-medium mt-4">
            <span className="font-bold text-foreground">{analysis.repository.fullName}</span> • Initiated by {analysis.senderLogin} • {formatDistanceToNow(new Date(analysis.createdAt), { addSuffix: true })}
          </p>
          <span className="inline-block mt-4 text-[10px] uppercase font-black tracking-widest bg-muted/30 px-3 py-1 border border-border text-foreground">
            Action: {analysis.prAction}
          </span>
        </div>
        
        {analysis.duration && (
          <div className="text-left md:text-right border border-border/40 p-6 bg-muted/5 min-w-[200px]">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground mb-1">Compute Time</p>
            <p className="text-2xl font-mono text-primary">{(analysis.duration / 1000).toFixed(2)}s</p>
          </div>
        )}
      </div>

      {/* Error State */}
      {analysis.status === 'failed' && (
        <div className="bg-destructive/5 border-l-4 border-destructive p-8 mb-16 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-5">
            <FaTriangleExclamation className="h-32 w-32" />
          </div>
          <h3 className="text-destructive text-xl font-bold mb-4 flex items-center gap-3">
            <FaTriangleExclamation /> Pipeline Execution Failed
          </h3>
          <p className="text-sm font-mono text-destructive/80 whitespace-pre-wrap">{analysis.errorMessage}</p>
        </div>
      )}

      {/* Pending States */}
      {(analysis.status === 'pending' || analysis.status === 'processing') && (
        <div className="bg-primary/5 border border-primary/20 p-20 text-center mb-16">
          <FaSpinner className="h-10 w-10 text-primary animate-spin mx-auto mb-6" />
          <h3 className="text-xl font-bold mb-3 tracking-tight">Analyzing Code Structure</h3>
          <p className="text-muted-foreground max-w-md mx-auto">
            The DSA Engine and Gemini AI are currently traversing the AST for this pull request.
          </p>
        </div>
      )}

      {/* Top Metrics Cards */}
      {analysis.status === 'completed' && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-border/40 border border-border/40 mb-16 overflow-hidden">
          <MetricCard title="Files Parsed" value={analysis.fileCount} />
          <MetricCard 
            title="Max Complexity" 
            value={analysis.maxComplexity} 
            alert={analysis.maxComplexity > 15 ? 'destructive' : analysis.maxComplexity > 8 ? 'warning' : undefined}
          />
          <MetricCard 
            title="Recursion" 
            value={analysis.hasRecursion ? 'Detected' : 'Clear'} 
            alert={analysis.hasRecursion ? 'warning' : 'success'}
          />
          <MetricCard 
            title="Duplications" 
            value={analysis.duplicateBlockCount} 
            alert={analysis.duplicateBlockCount > 0 ? 'destructive' : 'success'}
          />
        </div>
      )}

      {selectedFile ? (
        <div className="mb-20 px-2 md:px-0 animate-in fade-in zoom-in-95 duration-300">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold tracking-tight">Viewing: <span className="text-primary">{selectedFile}</span></h2>
            <Button variant="outline" onClick={() => setSelectedFile(null)}>Close File</Button>
          </div>
          {isLoadingCode ? (
            <Skeleton className="h-96 w-full rounded-none" />
          ) : (
            <CodeViewer
              analysisId={analysis.id}
              filename={selectedFile}
              code={fileContent}
              comments={comments}
              onCommentAdded={(c) => setComments(prev => [...prev, c])}
              onCommentResolved={(cid) => setComments(prev => prev.map(c => c.id === cid ? { ...c, resolved: true } : c))}
            />
          )}
        </div>
      ) : (
        <>
          {/* AI Review Summary Section (Premium Dark UX) */}
          {analysis.status === 'completed' && analysis.aiSummary && analysis.aiSummary.length > 0 && (
        <div className="mb-20 px-2 md:px-0">
          <h2 className="text-2xl font-bold tracking-tight mb-8 flex items-center gap-3">
            <FaRobot className="text-primary" /> Gemini AI Code Review
          </h2>
          
          <div className="space-y-12">
            {analysis.aiSummary.map((ai, idx) => (
              <div key={idx} className="relative border border-border bg-[#050608] flex flex-col font-mono text-[13px] shadow-2xl">
                {/* Terminal Header */}
                <div className="border-b border-white/5 bg-[#010409] px-6 py-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex gap-1.5">
                      <div className="h-2.5 w-2.5 rounded-full bg-red-500/80" />
                      <div className="h-2.5 w-2.5 rounded-full bg-yellow-500/80" />
                      <div className="h-2.5 w-2.5 rounded-full bg-green-500/80" />
                    </div>
                    <span className="ml-4 text-[11px] text-muted-foreground/60 font-sans tracking-[0.1em] font-medium">{ai.filename}</span>
                  </div>
                  <span className="text-[9px] text-primary/50 font-sans tracking-[0.2em] uppercase font-bold flex items-center gap-2">
                    <span className="h-1.5 w-1.5 bg-primary animate-pulse"></span>
                    AI Optimized
                  </span>
                </div>
                
                {/* Terminal Body */}
                <div className="p-8 md:p-10 text-[#e6edf3] overflow-hidden">
                  <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
                    <div className="mb-8">
                      <span className="text-[#ff7b72] font-semibold">{'//'} SUMMARY</span>
                      <p className="mt-4 text-[#c9d1d9] leading-7 font-sans text-base">{ai.review.summary}</p>
                    </div>

                    {/* Issues */}
                    {ai.review.issues.length > 0 && (
                      <div className="mb-8">
                        <span className="text-[#ff7b72] font-semibold">{'//'} DETECTED ISSUES</span>
                        <div className="mt-4 space-y-3">
                          {ai.review.issues.map((iss, i) => (
                            <div key={i} className="flex items-start gap-4">
                              <span className={cn(
                                "w-2 h-2 mt-2 shrink-0 border",
                                iss.severity === 'high' ? 'bg-[#ff7b72]/20 border-[#ff7b72]' : 
                                iss.severity === 'medium' ? 'bg-[#d2a8ff]/20 border-[#d2a8ff]' : 
                                'bg-[#79c0ff]/20 border-[#79c0ff]'
                              )} />
                              <p className="text-[#c9d1d9] leading-relaxed">
                                <span className="text-[#a5d6ff]">Line {iss.line}:</span> {iss.description}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Optimizations */}
                    {ai.review.optimizations.length > 0 && (
                      <div>
                        <span className="text-[#10b981] font-semibold">{'//'} RECOMMENDED OPTIMIZATIONS</span>
                        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                          {ai.review.optimizations.map((opt, i) => (
                            <div key={i} className="bg-white/[0.02] border border-white/10 p-5 hover:bg-white/[0.04] transition-colors">
                              <span className="inline-block mb-3 text-[9px] uppercase font-black tracking-widest text-[#10b981] bg-[#10b981]/10 px-2 py-1">
                                Targets: {opt.benefitedMetric}
                              </span>
                              <p className="text-[#c9d1d9] text-sm leading-relaxed">{opt.suggestion}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* File Explorer (Structural Metrics mimicking Terminal Output) */}
      {analysis.status === 'completed' && analysis.results && (
        <div className="px-2 md:px-0">
          <h2 className="text-2xl font-bold tracking-tight mb-8 flex items-center gap-3">
            <FaTerminal className="text-muted-foreground" /> Structural Analysis Log
          </h2>
          <div className="bg-[#050608] border border-border p-6 md:p-10 font-mono text-sm shadow-xl overflow-x-auto">
            <div className="min-w-[700px]">
              {analysis.results.map((file, idx) => (
                <div 
                  key={idx} 
                  className="flex items-center gap-6 py-4 border-b border-white/5 last:border-0 hover:bg-white/[0.04] cursor-pointer -mx-4 px-4 transition-colors group"
                  onClick={() => handleViewFile(file.filename)}
                >
                  <div className="flex items-center gap-3 text-[#10b981] w-[20px] shrink-0">
                    {file.metrics.maxComplexity > 15 || file.metrics.duplicateBlockCount > 0 ? (
                      <FaXmarkCircle className="text-[#ff7b72] h-4 w-4" />
                    ) : (
                      <FaCheckCircle className="h-4 w-4" />
                    )}
                  </div>
                  <div className="text-[#e6edf3] font-medium w-[250px] truncate shrink-0">
                    {file.filename}
                  </div>
                  <div className="text-[#8b949e] flex-1 flex flex-wrap gap-6 text-xs md:text-sm">
                    <span className="w-[60px]"><strong className="text-[#c9d1d9]">{file.metrics.totalFunctions}</strong> fns</span>
                    <span className="w-[60px]"><strong className="text-[#c9d1d9]">{file.metrics.totalLoops}</strong> loops</span>
                    
                    <span className="flex items-center gap-1 w-[200px]">
                      complexity: 
                      <span className="text-[#c9d1d9]">avg {file.metrics.avgComplexity}</span>
                      <span className="text-muted-foreground px-1">/</span>
                      <span className={cn("font-bold", file.metrics.maxComplexity > 15 ? "text-[#ff7b72]" : "text-[#c9d1d9]")}>max {file.metrics.maxComplexity}</span>
                    </span>
                    
                    {file.metrics.duplicateBlockCount > 0 && (
                      <span className="text-[#ff7b72] flex items-center gap-1 w-[100px]">
                        🔁 {file.metrics.duplicateBlockCount} dups
                      </span>
                    )}
                    {file.metrics.maxNestingDepth >= 3 && (
                      <span className="text-[#d2a8ff] flex items-center gap-1 w-[150px]">
                        ⚠️ deep nesting ({file.metrics.maxNestingDepth})
                      </span>
                    )}
                  </div>
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap text-xs text-primary font-bold tracking-widest uppercase">
                    View Code {'->'}
                  </div>
                </div>
              ))}
              <div className="mt-8 pt-6 border-t border-white/10 flex items-center gap-3 text-[#10b981] text-xs font-bold tracking-widest uppercase">
                <span className="h-1.5 w-1.5 bg-[#10b981]"></span>
                [SUMMARY] {analysis.fileCount} files, max complexity: {analysis.maxComplexity}
              </div>
            </div>
          </div>
        </div>
      )}
      </>
      )}
    </div>
  );
}

// Subcomponent for metrics
function MetricCard({ title, value, alert }: { title: string, value: string | number, alert?: 'warning' | 'destructive' | 'success' }) {
  return (
    <div className={cn(
      "bg-background p-8 lg:p-10 flex flex-col justify-center transition-all group hover:bg-muted/5",
      alert === 'destructive' && "bg-destructive/5 hover:bg-destructive/10 border-l-2 border-l-destructive",
      alert === 'warning' && "bg-yellow-500/5 hover:bg-yellow-500/10 border-l-2 border-l-yellow-500",
      alert === 'success' && "bg-primary/5 hover:bg-primary/10 border-l-2 border-l-primary"
    )}>
      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground mb-3 flex items-center gap-2">
        {title}
        {alert === 'destructive' && <FaTriangleExclamation className="text-destructive h-3 w-3" />}
      </p>
      <p className={cn(
        "text-4xl md:text-5xl font-bold tracking-tight transition-colors",
        alert === 'destructive' ? "text-destructive" : 
        alert === 'warning' ? "text-yellow-500" : 
        alert === 'success' ? "text-primary" : "text-foreground"
      )}>
        {value}
      </p>
    </div>
  );
}
