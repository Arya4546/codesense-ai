import { useState } from 'react';
import { Button } from './Button';
import { formatDistanceToNow } from 'date-fns';
import { FaRobot, FaCheck, FaReply } from 'react-icons/fa6';
import { cn } from '../../lib/utils';
import { addComment, resolveComment } from '../../services/api';

export interface CommentType {
  id: string;
  analysisId: string;
  authorId: string | null;
  filename: string;
  line: number;
  content: string;
  isAi: boolean;
  parentId: string | null;
  resolved: boolean;
  createdAt: string;
  author?: {
    id: string;
    name: string;
    avatarUrl?: string;
    email: string;
  };
}

export interface ThreadProps {
  analysisId: string;
  filename: string;
  parentComment: CommentType;
  replies: CommentType[];
  onReplyAdded: (comment: CommentType) => void;
  onResolved: (commentId: string) => void;
}

export function CommentThread({ analysisId, filename, parentComment, replies, onReplyAdded, onResolved }: ThreadProps) {
  const [replyText, setReplyText] = useState('');
  const [isReplying, setIsReplying] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleReplySubmit = async () => {
    if (!replyText.trim()) return;
    try {
      setIsSubmitting(true);
      const res = await addComment(analysisId, filename, parentComment.line, replyText, parentComment.id);
      onReplyAdded(res.data.comment);
      setReplyText('');
      setIsReplying(false);
    } catch (error) {
      console.error('Failed to post reply', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResolve = async () => {
    try {
      await resolveComment(analysisId, parentComment.id);
      onResolved(parentComment.id);
    } catch (error) {
      console.error('Failed to resolve comment', error);
    }
  };

  const renderComment = (comment: CommentType, isReply = false) => (
    <div key={comment.id} className={cn("p-4 border-b border-border/50", isReply ? "bg-muted/5 ml-6 border-l-2 border-l-border" : "")}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          {comment.isAi ? (
            <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-primary">
              <FaRobot className="h-3 w-3" />
            </div>
          ) : (
            <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-xs font-bold text-muted-foreground">
              {comment.author?.name?.charAt(0).toUpperCase() || '?'}
            </div>
          )}
          <span className="text-sm font-semibold text-foreground">
            {comment.isAi ? 'CodeSense AI' : comment.author?.name || 'Unknown User'}
          </span>
          <span className="text-xs text-muted-foreground">
            {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
          </span>
        </div>
        {!isReply && !parentComment.resolved && (
          <Button variant="ghost" size="sm" onClick={handleResolve} className="h-6 px-2 text-xs text-muted-foreground hover:text-green-500">
            <FaCheck className="mr-1" /> Resolve
          </Button>
        )}
      </div>
      <p className="text-sm text-muted-foreground whitespace-pre-wrap mt-1">{comment.content}</p>
    </div>
  );

  return (
    <div className={cn("bg-background border border-border mt-2 shadow-lg mb-4 max-w-3xl", parentComment.resolved && "opacity-60")}>
      {renderComment(parentComment)}
      {replies.map(reply => renderComment(reply, true))}

      {!parentComment.resolved && (
        <div className="p-3 bg-muted/10">
          {!isReplying ? (
            <Button variant="ghost" size="sm" onClick={() => setIsReplying(true)} className="h-8 text-xs text-muted-foreground">
              <FaReply className="mr-2" /> Reply...
            </Button>
          ) : (
            <div className="flex flex-col gap-2">
              <textarea
                autoFocus
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Write a reply... (mention @ai or Ask AI to generate a response)"
                className="w-full text-sm bg-background border border-border p-3 focus:outline-none focus:border-primary resize-none min-h-[80px]"
              />
              <div className="flex justify-end gap-2">
                <Button variant="ghost" size="sm" onClick={() => setIsReplying(false)}>Cancel</Button>
                <Button size="sm" onClick={handleReplySubmit} disabled={isSubmitting || !replyText.trim()}>
                  {isSubmitting ? 'Posting...' : 'Post Reply'}
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
