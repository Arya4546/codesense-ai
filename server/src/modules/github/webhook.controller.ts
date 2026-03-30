import { Request, Response } from 'express';
import Repository from '../repository/repository.model';
import { catchAsync } from '../../utils';
import { addAnalysisJob } from '../../queues/analysis.queue';

export const webhookController = {
  handleWebhook: catchAsync(async (req: Request, res: Response) => {
    const event = req.headers['x-github-event'];
    const payload = req.body;

    console.log(`📩 Webhook Event: ${event}`);

    if (event === 'pull_request') {
      const { action, pull_request, repository: githubRepo, sender } = payload;

      if (action === 'opened' || action === 'synchronize') {
        const repo = await Repository.findOne({
          where: { githubRepoId: githubRepo.id.toString() }
        });

        if (repo && repo.isTracked) {
          await addAnalysisJob({
            repoId: repo.id,
            repoFullName: repo.fullName,
            prNumber: pull_request.number,
            prTitle: pull_request.title,
            prAction: action,
            senderLogin: sender.login,
          });
        }
      }
    }

    // Always respond 200 immediately
    res.status(200).json({ received: true });
  })
};
