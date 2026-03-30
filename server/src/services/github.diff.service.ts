import axios from 'axios';
import ApiError from '../utils/ApiError';

// ─── Types ───
export interface PRFile {
  filename: string;
  status: 'added' | 'modified' | 'removed' | 'renamed';
  additions: number;
  deletions: number;
  changes: number;
  patch?: string;         // The unified diff
  contentsUrl: string;    // URL to fetch full file content
}

export interface PRFileWithContent extends PRFile {
  content: string;        // Full file source code
  language: string;       // 'typescript' | 'javascript' | 'unknown'
}

// ─── Service ───
export class GitHubDiffService {

  /**
   * Fetch the list of changed files in a PR.
   */
  static async getPRFiles(owner: string, repo: string, prNumber: number, token: string): Promise<PRFile[]> {
    try {
      const response = await axios.get(
        `https://api.github.com/repos/${owner}/${repo}/pulls/${prNumber}/files`,
        {
          params: { per_page: 100 },
          headers: {
            Authorization: `token ${token}`,
            Accept: 'application/vnd.github.v3+json',
          },
        }
      );

      return response.data.map((file: any) => ({
        filename: file.filename,
        status: file.status,
        additions: file.additions,
        deletions: file.deletions,
        changes: file.changes,
        patch: file.patch || '',
        contentsUrl: file.contents_url,
      }));
    } catch (error: any) {
      throw new ApiError(500, `Failed to fetch PR files: ${error.message}`);
    }
  }

  /**
   * Fetch full file content from GitHub. Only fetches JS/TS files.
   */
  static async getFileContent(contentsUrl: string, token: string): Promise<string> {
    try {
      const response = await axios.get(contentsUrl, {
        headers: {
          Authorization: `token ${token}`,
          Accept: 'application/vnd.github.v3.raw',  // Returns raw file content
        },
      });
      return response.data;
    } catch (error: any) {
      throw new ApiError(500, `Failed to fetch file content: ${error.message}`);
    }
  }

  /**
   * Fetch all analyzable files (JS/TS only) with their full content.
   */
  static async getAnalyzableFiles(
    owner: string, repo: string, prNumber: number, token: string
  ): Promise<PRFileWithContent[]> {
    const files = await this.getPRFiles(owner, repo, prNumber, token);

    // Filter: only JS/TS, skip deleted files, skip lockfiles
    const analyzable = files.filter((f) => {
      if (f.status === 'removed') return false;
      if (f.filename.includes('node_modules')) return false;
      if (f.filename.includes('package-lock')) return false;
      return /\.(ts|tsx|js|jsx)$/.test(f.filename);
    });

    // Fetch content in parallel (max 10 concurrent)
    const results: PRFileWithContent[] = [];

    for (const file of analyzable) {
      try {
        const content = await this.getFileContent(file.contentsUrl, token);
        const ext = file.filename.split('.').pop() || '';
        const language = ['ts', 'tsx'].includes(ext) ? 'typescript' : 'javascript';

        results.push({ ...file, content, language });
      } catch (err) {
        console.warn(`⚠️ Skipping ${file.filename}: could not fetch content`);
      }
    }

    return results;
  }
}
