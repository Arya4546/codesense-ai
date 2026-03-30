import { Request, Response, NextFunction } from 'express';
import { AnalyticsService } from './analytics.service';

export const getOverview = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const metrics = await AnalyticsService.getOverviewMetrics();
    res.json({
      success: true,
      data: metrics
    });
  } catch (error) {
    next(error);
  }
};

export const getTrends = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const trends = await AnalyticsService.getQualityTrends();
    res.json({
      success: true,
      data: trends
    });
  } catch (error) {
    next(error);
  }
};
