import { Sequelize, Op } from 'sequelize';
import Analysis from '../analysis/analysis.model';
import Repository from '../repository/repository.model';
import User from '../user/user.model';

export class AnalyticsService {
  /**
   * Generates high-level aggregated metrics for the dashboard.
   */
  static async getOverviewMetrics() {
    // 1. Total Analyses (Completed)
    const totalAnalyses = await Analysis.count({
      where: { status: 'completed' }
    });

    // 2. Average Duration
    const avgDurationResult = await Analysis.findOne({
      where: { status: 'completed' },
      attributes: [[Sequelize.fn('AVG', Sequelize.col('duration')), 'avgDuration']],
      raw: true,
    }) as any;
    const avgDuration = Math.round(Number(avgDurationResult?.avgDuration || 0));

    // 3. Total Files Processed
    const totalFilesResult = await Analysis.sum('fileCount', {
      where: { status: 'completed' }
    });
    const totalFiles = totalFilesResult || 0;

    // 4. Average Max Complexity
    const avgComplexityResult = await Analysis.findOne({
      where: { status: 'completed' },
      attributes: [[Sequelize.fn('AVG', Sequelize.col('max_complexity')), 'avgComplexity']],
      raw: true,
    }) as any;
    const avgComplexity = Math.round(Number(avgComplexityResult?.avgComplexity || 0));

    // 5. Duplicate blocks total
    const totalDuplicates = await Analysis.sum('duplicateBlockCount', {
      where: { status: 'completed' }
    }) || 0;

    // 6. Active Organizations / Repos tracked
    const totalRepos = await Repository.count();

    return {
      totalAnalyses,
      avgDurationMs: avgDuration,
      totalFiles,
      avgComplexity,
      totalDuplicates,
      totalRepos
    };
  }

  /**
   * Returns time-series data mapping out complexity and scan duration trends.
   */
  static async getQualityTrends() {
    // Group analysis records by date (YYYY-MM-DD)
    const analyses = await Analysis.findAll({
      where: { status: 'completed' },
      attributes: [
        [Sequelize.fn('DATE', Sequelize.col('created_at')), 'date'],
        [Sequelize.fn('AVG', Sequelize.col('max_complexity')), 'avgComplexity'],
        [Sequelize.fn('AVG', Sequelize.col('duration')), 'avgDuration'],
        [Sequelize.fn('SUM', Sequelize.col('file_count')), 'totalFiles']
      ],
      group: [Sequelize.fn('DATE', Sequelize.col('created_at'))],
      order: [[Sequelize.fn('DATE', Sequelize.col('created_at')), 'ASC']],
      raw: true
    }) as any[];

    // Map into friendly arrays for Recharts
    return analyses.map(record => ({
      date: new Date(record.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      avgComplexity: Math.round(Number(record.avgComplexity || 0)),
      avgDurationMs: Math.round(Number(record.avgDuration || 0)),
      totalFiles: Number(record.totalFiles || 0)
    }));
  }
}
