import { Request, Response } from 'express';
import { catchAsync } from '../../utils';
import { CommentService } from './comment.service';

export const commentController = {
  getComments: catchAsync(async (req: Request, res: Response) => {
    const analysisId = req.params.analysisId as string;
    const { filename } = req.query;

    if (!filename || typeof filename !== 'string') {
      return res.status(400).json({ error: 'filename query parameter is required' });
    }

    const comments = await CommentService.getComments(analysisId, filename);
    res.status(200).json({ status: 'success', data: { comments } });
  }),

  createComment: catchAsync(async (req: Request, res: Response) => {
    const analysisId = req.params.analysisId as string;
    const authorId = req.user!.id;
    const { filename, line, content, parentId } = req.body;

    const comment = await CommentService.createComment({
      analysisId,
      authorId,
      filename,
      line,
      content,
      parentId,
    });

    res.status(201).json({ status: 'success', data: { comment } });
  }),

  resolveComment: catchAsync(async (req: Request, res: Response) => {
    const id = req.params.id as string;
    const comment = await CommentService.resolveComment(id);
    res.status(200).json({ status: 'success', data: { comment } });
  }),
};
