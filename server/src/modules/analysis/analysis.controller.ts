import { Request, Response } from 'express';
import { catchAsync, ApiError } from '../../utils';
import Analysis from './analysis.model';
import Repository from '../repository/repository.model';
import User from '../user/user.model';
import { GitHubDiffService } from '../../services/github.diff.service';

export const analysisController = {
  getAnalysesByRepo: catchAsync(async (req: Request, res: Response) => {
    const { repoId } = req.params;
    const user = req.user!;

    // Validate repo exists and user has access via org
    const repository = await Repository.findOne({
      where: { 
        id: repoId as string, 
        organizationId: user.organizationId as string
      }
    });

    if (!repository) {
      throw new ApiError(404, 'Repository not found or unauthorized access');
    }

    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const offset = (page - 1) * limit;

    const { count, rows } = await Analysis.findAndCountAll({
      where: { repositoryId: repoId as string },
      order: [['createdAt', 'DESC']],
      limit,
      offset,
      attributes: { exclude: ['results'] }
    });

    res.status(200).json({
      analyses: rows,
      pagination: { total: count, page, limit, totalPages: Math.ceil(count / limit) }
    });
  }),

  /**
   * @desc    Get a specific analysis by ID (including detailed results)
   * @route   GET /api/v1/analyses/:analysisId
   * @access  Private
   */
  getAnalysisDetails: catchAsync(async (req: Request, res: Response) => {
    const { analysisId } = req.params;
    const userId = req.user!.id;

    // 1. Fetch analysis with its parent repository to check access
    const analysis = await Analysis.findByPk(analysisId as string, {
      include: [{
          model: Repository,
          as: 'repository',
          attributes: ['id', 'name', 'fullName', 'addedById']
      }]
    });

    if (!analysis) {
      throw new ApiError(404, 'Analysis not found');
    }

    res.status(200).json({
      status: 'success',
      data: {
        analysis
      }
    });
  }),

  /**
   * @desc    Get raw file content/diff for a specific file in a PR analysis
   * @route   GET /api/v1/analyses/:analysisId/files/content?filename=...
   * @access  Private
   */
  getFileContent: catchAsync(async (req: Request, res: Response) => {
    const analysisId = req.params.analysisId as string;
    const { filename } = req.query;

    if (!filename || typeof filename !== 'string') {
      throw new ApiError(400, 'filename query parameter is required');
    }

    const analysis = await Analysis.findByPk(analysisId as string, {
      include: [{ model: Repository, as: 'repository' }]
    });

    if (!analysis) {
      throw new ApiError(404, 'Analysis not found');
    }

    const repo = (analysis as any).repository;
    const user = await User.findByPk(repo.addedById);

    if (!user || !user.githubAccessToken) {
      throw new ApiError(403, 'GitHub access token not available for this repository.');
    }

    // Use GitHubDiffService to fetch the PR files and find the requested active file's content
    const files = await GitHubDiffService.getAnalyzableFiles(
      repo.fullName.split('/')[0],
      repo.fullName.split('/')[1],
      analysis.prNumber,
      user.githubAccessToken
    );

    const file = files.find(f => f.filename === filename);

    if (!file) {
      throw new ApiError(404, 'File not found in this PR or is not analyzable.');
    }

    res.status(200).json({
      status: 'success',
      data: {
        content: file.content,
        patch: file.patch,
        language: file.language
      }
    });
  })
};
