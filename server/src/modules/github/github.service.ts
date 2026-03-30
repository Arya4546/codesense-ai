import axios from 'axios';
import ApiError from '../../utils/ApiError';

export class GitHubService {
  private static readonly CLIENT_ID = process.env.GITHUB_CLIENT_ID;
  private static readonly CLIENT_SECRET = process.env.GITHUB_CLIENT_SECRET;

  /**
   * Exchange the temporary OAuth code for a permanent access token.
   */
  static async exchangeCodeForToken(code: string): Promise<string> {
    try {
      const response = await axios.post(
        'https://github.com/login/oauth/access_token',
        {
          client_id: this.CLIENT_ID,
          client_secret: this.CLIENT_SECRET,
          code,
        },
        {
          headers: {
            Accept: 'application/json',
          },
        }
      );

      if (response.data.error) {
        throw new ApiError(400, `GitHub OAuth Error: ${response.data.error_description}`);
      }

      return response.data.access_token;
    } catch (error: any) {
      if (error instanceof ApiError) throw error;
      throw new ApiError(500, 'Failed to exchange GitHub code for token');
    }
  }

  /**
   * Fetch the authenticated user's GitHub profile.
   */
  static async getGitHubUser(token: string) {
    try {
      const response = await axios.get('https://api.github.com/user', {
        headers: {
          Authorization: `token ${token}`,
          Accept: 'application/json',
        },
      });
      return response.data;
    } catch (error: any) {
      throw new ApiError(500, 'Failed to fetch GitHub user profile');
    }
  }

  /**
   * Fetch all repositories accessible to the authenticated user.
   */
  static async getUserRepositories(token: string) {
    try {
      // Fetch repositories where the user is an owner or has push access
      const response = await axios.get('https://api.github.com/user/repos', {
        params: {
          sort: 'updated',
          per_page: 100,
          affiliation: 'owner,collaborator,organization_member'
        },
        headers: {
          Authorization: `token ${token}`,
          Accept: 'application/vnd.github.v3+json',
        },
      });
      
      return response.data.map((repo: any) => ({
        githubRepoId: repo.id.toString(),
        name: repo.name,
        fullName: repo.full_name,
        cloneUrl: repo.clone_url,
        language: repo.language,
        isPrivate: repo.private,
      }));
    } catch (error: any) {
      throw new ApiError(500, 'Failed to fetch repositories from GitHub');
    }
  }

  /**
   * Create a webhook for a repository.
   */
  static async createWebhook(owner: string, repo: string, token: string) {
    const webhookUrl = process.env.WEBHOOK_URL || `${process.env.CLIENT_URL}/api/v1/github/webhook`;
    const secret = process.env.GITHUB_WEBHOOK_SECRET || 'codesense-secret';

    try {
      const response = await axios.post(
        `https://api.github.com/repos/${owner}/${repo}/hooks`,
        {
          name: 'web',
          active: true,
          events: ['pull_request'],
          config: {
            url: webhookUrl,
            content_type: 'json',
            secret: secret,
            insecure_ssl: '0',
          },
        },
        {
          headers: {
            Authorization: `token ${token}`,
            Accept: 'application/vnd.github.v3+json',
          },
        }
      );
      return response.data;
    } catch (error: any) {
      console.error('GitHub Webhook creation failed:', error.response?.data || error.message);
      throw new ApiError(error.response?.status || 500, `Failed to create GitHub Webhook: ${error.response?.data?.message || error.message}`);
    }
  }

  /**
   * Delete a webhook for a repository.
   */
  static async deleteWebhook(owner: string, repo: string, hookId: string, token: string) {
    try {
      await axios.delete(
        `https://api.github.com/repos/${owner}/${repo}/hooks/${hookId}`,
        {
          headers: {
            Authorization: `token ${token}`,
            Accept: 'application/vnd.github.v3+json',
          },
        }
      );
    } catch (error: any) {
      console.error('GitHub Webhook deletion failed:', error.response?.data || error.message);
      // Don't throw if already deleted
      if (error.response?.status !== 404) {
        throw new ApiError(500, 'Failed to delete GitHub Webhook');
      }
    }
  }
}
