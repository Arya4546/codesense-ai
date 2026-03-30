import { useState, useEffect } from 'react';
import { getOverviewMetrics, getQualityTrends, type AnalyticsOverview, type AnalyticsTrend } from '../services/analytics';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, BarChart, Bar } from 'recharts';
import { FaChartPie, FaClock, FaFileCode, FaCodeBranch, FaBug, FaWrench } from 'react-icons/fa6';
import { Skeleton } from '../components/ui/Loader';

export function Analytics() {
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [trends, setTrends] = useState<AnalyticsTrend[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const [overviewRes, trendsRes] = await Promise.all([
          getOverviewMetrics(),
          getQualityTrends()
        ]);
        setOverview(overviewRes.data);
        setTrends(trendsRes.data);
      } catch (err) {
        console.error('Failed to load analytics', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (isLoading || !overview) {
    return (
      <div className="p-8 space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
        <Skeleton className="h-[400px] w-full" />
      </div>
    );
  }

  // Cards Data
  const statCards = [
    { label: 'Total Scanned PRs', value: overview.totalAnalyses, icon: FaCodeBranch, color: 'text-blue-400' },
    { label: 'Avg Scan Duration', value: `${overview.avgDurationMs}ms`, icon: FaClock, color: 'text-amber-400' },
    { label: 'Files Analyzed', value: overview.totalFiles, icon: FaFileCode, color: 'text-purple-400' },
    { label: 'Avg Max Complexity', value: overview.avgComplexity, icon: FaChartPie, color: 'text-green-400' },
    { label: 'Total Duplicates', value: overview.totalDuplicates, icon: FaBug, color: 'text-red-400' },
    { label: 'Tracked Repos', value: overview.totalRepos, icon: FaWrench, color: 'text-gray-400' }
  ];

  return (
    <div className="max-w-7xl mx-auto py-10 px-4 md:px-8 space-y-12 animate-in fade-in zoom-in-95 duration-500">
      
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-border/50 pb-6">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight mb-2">Platform Analytics</h1>
          <p className="text-muted-foreground text-sm max-w-2xl font-mono">
            Organization-wide health metrics aggregated from real-time AST engine PR scans.
          </p>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {statCards.map((card, idx) => (
          <div key={idx} className="bg-card border border-border/60 p-5 shadow-lg group hover:border-primary/50 transition-colors rounded-sm">
            <div className="flex items-center justify-between mb-4">
              <card.icon className={`h-5 w-5 ${card.color} opacity-80 group-hover:opacity-100 transition-opacity`} />
            </div>
            <div className="space-y-1">
              <h3 className="text-2xl md:text-3xl font-black tracking-tighter text-foreground">{card.value}</h3>
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{card.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Main Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Chart 1: Code Complexity Over Time */}
        <div className="bg-card border border-border/60 p-4 md:p-6 shadow-xl rounded-sm">
          <div className="mb-6">
            <h2 className="text-lg font-bold">Code Complexity Trends</h2>
            <p className="text-xs text-muted-foreground font-mono">Average Max Complexity per Day</p>
          </div>
          <div className="h-[280px] md:h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorComplexity" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" vertical={false} />
                <XAxis dataKey="date" className="fill-muted-foreground" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis className="fill-muted-foreground" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '4px', color: 'hsl(var(--foreground))' }}
                  itemStyle={{ color: '#10b981' }}
                />
                <Area type="monotone" dataKey="avgComplexity" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorComplexity)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Processing Duration */}
        <div className="bg-card border border-border/60 p-4 md:p-6 shadow-xl rounded-sm">
          <div className="mb-6">
            <h2 className="text-lg font-bold">Scan Optimization & Throughput</h2>
            <p className="text-xs text-muted-foreground font-mono">Avg Pipeline Processing Time (ms)</p>
          </div>
          <div className="h-[280px] md:h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trends} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" vertical={false} />
                <XAxis dataKey="date" className="fill-muted-foreground" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis className="fill-muted-foreground" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  cursor={{ fill: 'hsl(var(--muted) / 0.2)' }}
                  contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '4px', color: 'hsl(var(--foreground))' }}
                  itemStyle={{ color: '#3b82f6' }}
                />
                <Bar dataKey="avgDurationMs" fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={50} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

    </div>
  );
}
