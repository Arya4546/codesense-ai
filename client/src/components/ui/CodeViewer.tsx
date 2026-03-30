import { useState, useMemo } from 'react';
import { Button } from './Button';
import { type CommentType, CommentThread } from './CommentThread';
import { addComment } from '../../services/api';
import { socketService } from '../../services/socket';
import { useAuthStore } from '../../store/authStore';
import { cn } from '../../lib/utils';
import { FaPlus } from 'react-icons/fa';
import { useEffect, useRef } from 'react';

interface CodeViewerProps {
  analysisId: string;
  filename: string;
  code: string;
  comments: CommentType[];
  onCommentAdded: (comment: CommentType) => void;
  onCommentResolved: (commentId: string) => void;
  setComments?: React.Dispatch<React.SetStateAction<CommentType[]>>;
}

export function CodeViewer({ analysisId, filename, code, comments, onCommentAdded, onCommentResolved, setComments }: CodeViewerProps) {
  const { user } = useAuthStore();
  const [activeLine, setActiveLine] = useState<number | null>(null);
  const [newCommentText, setNewCommentText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [typingUsers, setTypingUsers] = useState<Record<number, string[]>>({});
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const lines = useMemo(() => code.split('\n'), [code]);

  // Group comments by line and build threading
  const threadsByLine = useMemo(() => {
    const threadMap: Record<number, { parent: CommentType, replies: CommentType[] }[]> = {};
    const parents = comments.filter(c => !c.parentId);
    const replies = comments.filter(c => !!c.parentId);

    parents.forEach(p => {
      if (!threadMap[p.line]) threadMap[p.line] = [];
      threadMap[p.line].push({
        parent: p,
        replies: replies.filter(r => r.parentId === p.id).sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
      });
    });
    return threadMap;
  }, [comments]);

  useEffect(() => {
    const socket = socketService.getSocket();
    if (!socket) return;

    const handleCommentAdded = (comment: CommentType) => {
      if (comment.filename === filename && comment.analysisId === analysisId) {
        if (setComments) {
          setComments(prev => prev.some(c => c.id === comment.id) ? prev : [...prev, comment]);
        } else {
          onCommentAdded(comment);
        }
      }
    };

    const handleCommentResolved = (data: { commentId: string }) => {
      onCommentResolved(data.commentId);
    };

    const handleTyping = (data: { analysisId: string; filename: string; line: number; user: string }) => {
      if (data.analysisId === analysisId && data.filename === filename) {
        setTypingUsers(prev => ({
          ...prev,
          [data.line]: Array.from(new Set([...(prev[data.line] || []), data.user]))
        }));
      }
    };

    const handleStopTyping = (data: { analysisId: string; filename: string; line: number; user: string }) => {
      if (data.analysisId === analysisId && data.filename === filename) {
        setTypingUsers(prev => ({
          ...prev,
          [data.line]: (prev[data.line] || []).filter(u => u !== data.user)
        }));
      }
    };

    socket.on('comment_added', handleCommentAdded);
    socket.on('comment_resolved', handleCommentResolved);
    socket.on('typing', handleTyping);
    socket.on('stop_typing', handleStopTyping);

    return () => {
      socket.off('comment_added', handleCommentAdded);
      socket.off('comment_resolved', handleCommentResolved);
      socket.off('typing', handleTyping);
      socket.off('stop_typing', handleStopTyping);
    };
  }, [analysisId, filename, setComments, onCommentAdded, onCommentResolved]);

  const handleEmitTyping = (line: number) => {
    const socket = socketService.getSocket();
    if (socket && user) {
      socket.emit('typing', { analysisId, filename, line, user: user.name });
      
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => {
        socket.emit('stop_typing', { analysisId, filename, line, user: user.name });
      }, 2000);
    }
  };

  const handleAddComment = async (line: number) => {
    if (!newCommentText.trim()) return;
    try {
      setIsSubmitting(true);
      const res = await addComment(analysisId, filename, line, newCommentText);
      // Wait for socket to populate or conditionally add
      if (!setComments) onCommentAdded(res.data.comment);
      setNewCommentText('');
      setActiveLine(null);
      
      const socket = socketService.getSocket();
      if (socket && user) {
        socket.emit('stop_typing', { analysisId, filename, line, user: user.name });
      }
    } catch (error) {
      console.error('Failed to post comment', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-[#0d1117] border border-border w-full text-sm font-mono overflow-x-auto shadow-2xl">
      <div className="bg-[#010409] text-muted-foreground px-4 py-3 border-b border-border/50 font-sans font-medium text-xs flex justify-between items-center">
        <span>{filename}</span>
        <span className="opacity-50">{lines.length} lines</span>
      </div>
      
      <div className="py-4">
        {lines.map((lineContent, index) => {
          const lineNumber = index + 1;
          const lineThreads = threadsByLine[lineNumber] || [];
          const isCommenting = activeLine === lineNumber;
          
          return (
            <div key={lineNumber} className="group relative">
              <div 
                className={cn(
                  "flex hover:bg-white/[0.04] transition-colors pr-4",
                  (lineThreads.length > 0) && "bg-primary/5 border-l border-primary"
                )}
              >
                {/* Line Header / Number */}
                <div className="w-16 shrink-0 text-right pr-4 select-none flex justify-end items-center gap-2 group-hover:text-muted-foreground text-muted-foreground/40 bg-[#0d1117] relative z-10">
                  {/* Add Comment Button */}
                  <button 
                    onClick={() => setActiveLine(isCommenting ? null : lineNumber)}
                    className="opacity-0 group-hover:opacity-100 hover:text-primary transition-opacity cursor-pointer p-0.5 rounded-sm hover:bg-primary/20"
                    title="Add comment"
                  >
                    <FaPlus className="h-2 w-2" />
                  </button>
                  <span className={cn(lineThreads.length > 0 && "text-primary font-bold")}>{lineNumber}</span>
                </div>

                {/* Code Content */}
                <div className="flex-1 whitespace-pre pl-4 text-[#c9d1d9] overflow-hidden">
                  {lineContent || ' '}
                </div>
              </div>

              {/* Render New Comment Input */}
              {isCommenting && (
                <div className="ml-16 pl-4 my-2 pr-4">
                  <div className="bg-background border border-primary/50 shadow-xl p-3 max-w-3xl">
                    <textarea
                      autoFocus
                      value={newCommentText}
                      onChange={(e) => {
                        setNewCommentText(e.target.value);
                        handleEmitTyping(lineNumber);
                      }}
                      placeholder="Leave a comment... (mention @ai to ask CodeSense AI)"
                      className="w-full text-sm bg-background border border-border p-3 focus:outline-none focus:border-primary resize-none min-h-[80px]"
                    />
                    <div className="flex justify-end gap-2 mt-2">
                      <Button variant="ghost" size="sm" onClick={() => {
                        setActiveLine(null);
                        const socket = socketService.getSocket();
                        if (socket && user) socket.emit('stop_typing', { analysisId, filename, line: lineNumber, user: user.name });
                      }}>Cancel</Button>
                      <Button size="sm" onClick={() => handleAddComment(lineNumber)} disabled={isSubmitting || !newCommentText.trim()}>
                        {isSubmitting ? 'Posting...' : 'Post Comment'}
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              {/* Typing Indicators */}
              {(typingUsers[lineNumber]?.length > 0) && !isCommenting && (
                <div className="ml-16 pl-4 my-1 text-[11px] text-muted-foreground italic font-sans animate-pulse">
                  {typingUsers[lineNumber].join(', ')} {typingUsers[lineNumber].length === 1 ? 'is' : 'are'} typing...
                </div>
              )}

              {/* Render Existing Threads */}
              {lineThreads.length > 0 && (
                <div className="ml-16 pl-4 my-2 pr-4 pb-2">
                  {lineThreads.map((thread) => (
                    <CommentThread
                      key={thread.parent.id}
                      analysisId={analysisId}
                      filename={filename}
                      parentComment={thread.parent}
                      replies={thread.replies}
                      onReplyAdded={onCommentAdded}
                      onResolved={onCommentResolved}
                    />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
