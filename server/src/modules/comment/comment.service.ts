import { Comment, User, Analysis, Repository } from '../index';
import ApiError from '../../utils/ApiError';
import { AIService } from '../../services/ai.service';
import { GitHubDiffService } from '../../services/github.diff.service';
import { getIO } from '../../config/socket';

export class CommentService {
  /**
   * Get all comments for a specific file in an analysis, returned as a flat list
   * (Frontend will build the tree based on parentId)
   */
  static async getComments(analysisId: string, filename: string) {
    const comments = await Comment.findAll({
      where: { analysisId, filename },
      include: [
        { model: User, as: 'author', attributes: ['id', 'name', 'avatarUrl', 'email'] },
      ],
      order: [['createdAt', 'ASC']],
    });
    return comments;
  }

  /**
   * Create a new comment or reply
   */
  static async createComment(data: {
    analysisId: string;
    authorId: string;
    filename: string;
    line: number;
    content: string;
    parentId?: string;
  }) {
    const comment = await Comment.create({
      analysisId: data.analysisId,
      authorId: data.authorId,
      filename: data.filename,
      line: data.line,
      content: data.content,
      parentId: data.parentId || null,
      isAi: false,
    });

    const isAiRequest = data.content.toLowerCase().includes('@ai') || data.content.toLowerCase().includes('ask ai');
    if (isAiRequest) {
      // Run AI generation asynchronously so it doesn't block the UI
      this.handleAiReply(comment.id, data).catch(err => console.error('AI Reply Error:', err));
    }

    const populatedComment = await Comment.findByPk(comment.id, {
      include: [{ model: User, as: 'author', attributes: ['id', 'name', 'avatarUrl', 'email'] }],
    });

    try {
      getIO().to(`analysis_${data.analysisId}`).emit('comment_added', populatedComment);
    } catch (e) { /* ignore */ }

    return populatedComment;
  }

  /**
   * Generates and saves an AI reply to a comment thread
   */
  private static async handleAiReply(parentCommentId: string, data: any) {
    try {
      const analysis = await Analysis.findByPk(data.analysisId, {
        include: [{ model: Repository, as: 'repository' }]
      });
      if (!analysis) return;

      const repo = (analysis as any).repository;
      const user = await User.findByPk(repo.addedById);
      if (!user || !user.githubAccessToken) return;

      const files = await GitHubDiffService.getAnalyzableFiles(
        repo.fullName.split('/')[0],
        repo.fullName.split('/')[1],
        analysis.prNumber,
        user.githubAccessToken
      );

      const file = files.find(f => f.filename === data.filename);
      if (!file) return;

      const lines = file.content.split('\n');
      const startLine = Math.max(0, data.line - 6);
      const endLine = Math.min(lines.length, data.line + 5);
      const snippet = lines.slice(startLine, endLine).map((l, i) => `${startLine + i + 1}: ${l}`).join('\n');

      const replyText = await AIService.generateCommentReply(snippet, data.content);
      
      if (replyText) {
        const aiComment = await Comment.create({
          analysisId: data.analysisId,
          authorId: null,
          filename: data.filename,
          line: data.line,
          content: replyText,
          isAi: true,
          parentId: parentCommentId,
          resolved: false
        });

        const populatedAiComment = await Comment.findByPk(aiComment.id, {
          include: [{ model: User, as: 'author', attributes: ['id', 'name', 'avatarUrl', 'email'] }],
        });

        try {
          getIO().to(`analysis_${data.analysisId}`).emit('comment_added', populatedAiComment);
        } catch (e) { /* ignore */ }
      }
    } catch (error) {
      console.error('Failed to handle AI reply:', error);
    }
  }

  /**
   * Resolve a comment thread (only parent comments need resolution)
   */
  static async resolveComment(id: string) {
    const comment = await Comment.findByPk(id);
    if (!comment) throw new ApiError(404, 'Comment not found');

    comment.resolved = true;
    await comment.save();

    try {
      getIO().to(`analysis_${comment.analysisId}`).emit('comment_resolved', { commentId: id });
    } catch (e) { /* ignore */ }

    return comment;
  }
}
