import { Request, response, Response } from 'express';
import Repository from './repository.model';
import { ApiError, catchAsync } from "../../utils";
import { GitHubService } from '../github/github.service';
import { request } from 'node:http';


export const repositoryController = {
  /**
   * Get all repositories for the user's organization
   */
  getRepositories: catchAsync(async (req: Request, res: Response) => {
    const user = req.user!;
    
    if (!user.organizationId) {
      return res.status(200).json([]);
    }

    const repositories = await Repository.findAll({
      where: {
        organizationId: user.organizationId
      },
      order: [['updatedAt', 'DESC']]
    });

    res.status(200).json(repositories);
  }),

    toggleTracking: catchAsync(async (req: Request, res: Response) => {
    const { id } = req.params;
    const user = req.user!;

    // Safety check: Ensure user belongs to an organization
    if (!user.organizationId) {
      throw new ApiError(403, 'User must belong to an organization to track repositories');
    }

    const repository = await Repository.findOne({ 
      where: { 
        id: id as string, 
        organizationId: user.organizationId as string 
      }
    });

    if (!repository) {
      throw new ApiError(404, 'Repository not found');
    }

    // Get token from headers (passed from frontend)
    const token = req.headers['x-github-token'] as string; 
    if (!token) {
      throw new ApiError(401, 'GitHub Token required to manage webhooks');
    }

    const [owner, repoName] = repository.fullName.split('/');

    if (repository.isTracked) {
      // DELETE Webhook
      if (repository.webhookId) {
        await GitHubService.deleteWebhook(owner, repoName, repository.webhookId, token);
      }
      await repository.update({ isTracked: false, webhookId: null });
    } else {
      // CREATE Webhook
      const hook = await GitHubService.createWebhook(owner, repoName, token);
      await repository.update({ 
        isTracked: true, 
        webhookId: hook.id.toString() 
      });
    }

    res.status(200).json(repository);
  })
};
