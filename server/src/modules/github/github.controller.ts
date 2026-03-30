import { Request, Response } from 'express';
import { Transaction } from 'sequelize';
import { GitHubService } from './github.service';
import catchAsync from '../../utils/catchAsync';
import withTransaction from '../../utils/withTransaction';
import User from '../user/user.model';
import Repository from '../repository/repository.model';
import ApiError from '../../utils/ApiError';
import * as authService from '../auth/auth.service';

export const githubController = {
  /**
   * Redirect to GitHub OAuth URL
   */
  getAuthUrl: catchAsync(async (req: Request, res: Response) => {
    const clientId = process.env.GITHUB_CLIENT_ID;
    const redirectUri = process.env.GITHUB_CALLBACK_URL;
    const scope = 'read:user repo';
    
    const url = `https://github.com/login/oauth/authorize?client_id=${clientId}&redirect_uri=${redirectUri}&scope=${scope}`;
    res.status(200).json({ url });
  }),

  /**
   * Handle GitHub OAuth callback and link to local user account
   */
  handleCallback: catchAsync(async (req: Request, res: Response) => {
    const { code } = req.query;

    if (!code || typeof code !== 'string') {
      throw new ApiError(400, 'OAuth code is required');
    }

    const accessToken = await GitHubService.exchangeCodeForToken(code);
    const githubUser = await GitHubService.getGitHubUser(accessToken);

    // Flow 1: Linking an existing logged-in account
    if (req.user) {
      await withTransaction(async (transaction: Transaction) => {
        const user = await User.findByPk(req.user!.id, { transaction });
        if (!user) throw new ApiError(404, 'User not found');

        await user.update({
          githubId: githubUser.id.toString(),
          avatarUrl: githubUser.avatar_url,
          githubAccessToken: accessToken
        }, { transaction });
      });

      return res.status(200).json({
        message: 'GitHub account linked successfully',
        githubUsername: githubUser.login,
        accessToken // Return token for frontend to use in sync if needed
      });
    }

    // Flow 2: Direct Login/Signup via GitHub
    const authResult: any = await authService.githubLogin(githubUser, accessToken);

    res.status(200).json({
      message: authResult.isNewUser ? 'Account created via GitHub' : 'Login successful',
      ...authResult,
      accessToken
    });
  }),

  /**
   * Synchronize repositories from GitHub to local database
   */
  syncRepositories: catchAsync(async (req: Request, res: Response) => {
    const { token } = req.body; // In a real app, this should be securely retrieved (e.g. from session/stored encrypted)
    
    if (!token) {
      throw new ApiError(400, 'GitHub access token is required for syncing');
    }

    const githubRepos = await GitHubService.getUserRepositories(token);
    const user = req.user!;

    await withTransaction(async (transaction: Transaction) => {
      // Simple sync logic: upscale/overwrite based on githubRepoId
      // We assume the user has an organization linked for repository ownership
      if (!user.organizationId) {
        throw new ApiError(400, 'User must belong to an organization to sync repositories');
      }

      const syncPromises = githubRepos.map((repo: any) => 
        Repository.upsert({
          ...repo,
          organizationId: user.organizationId,
          addedById: user.id
        }, { transaction })
      );

      await Promise.all(syncPromises);
    });

    res.status(200).json({
      message: 'Repositories synchronized successfully',
      count: githubRepos.length
    });
  })
};
