"use client";

import { useState, useEffect } from "react";
import { useSession, signIn } from "next-auth/react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageSquare, Send, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { formatRelativeTime, getInitials } from "@/lib/utils";
import { toast } from "sonner";

interface Comment {
  id: string;
  content: string;
  createdAt: string;
  author: { name?: string; image?: string; username?: string } | null;
  replies?: Comment[];
}

export function CommentsSection({ postId }: { postId: string }) {
  const { data: session } = useSession();
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState("");

  useEffect(() => {
    fetch(`/api/comments?postId=${postId}`)
      .then((r) => r.json())
      .then(({ data }) => {
        setComments(data ?? []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [postId]);

  const submitComment = async (content: string, parentId?: string) => {
    if (!session) {
      signIn();
      return;
    }
    if (!content.trim()) return;

    setSubmitting(true);
    const res = await fetch("/api/comments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content, postId, parentId }),
    });

    if (res.ok) {
      const { data } = await res.json();
      if (parentId) {
        setComments((prev) =>
          prev.map((c) =>
            c.id === parentId ? { ...c, replies: [...(c.replies ?? []), data] } : c
          )
        );
        setReplyTo(null);
        setReplyContent("");
      } else {
        setComments((prev) => [data, ...prev]);
        setNewComment("");
      }
      toast.success("Comment posted!");
    } else {
      toast.error("Failed to post comment");
    }
    setSubmitting(false);
  };

  return (
    <div>
      <h2 className="mb-6 text-2xl font-bold flex items-center gap-2">
        <MessageSquare className="h-6 w-6" />
        Comments {comments.length > 0 && <span className="text-muted-foreground">({comments.length})</span>}
      </h2>

      {/* New comment form */}
      <div className="mb-8">
        {session ? (
          <div className="flex gap-3">
            <Avatar className="h-9 w-9 shrink-0">
              <AvatarImage src={session.user?.image ?? undefined} />
              <AvatarFallback className="text-xs">{getInitials(session.user?.name)}</AvatarFallback>
            </Avatar>
            <div className="flex-1 space-y-2">
              <Textarea
                placeholder="Share your thoughts..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                rows={3}
                className="resize-none"
              />
              <div className="flex justify-end">
                <Button
                  size="sm"
                  onClick={() => submitComment(newComment)}
                  disabled={submitting || !newComment.trim()}
                >
                  {submitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                  Post Comment
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border bg-muted/30 p-6 text-center">
            <p className="text-muted-foreground">Sign in to join the conversation</p>
            <Button className="mt-3" size="sm" onClick={() => signIn()}>
              Sign In
            </Button>
          </div>
        )}
      </div>

      {/* Comments list */}
      {loading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="flex gap-3">
              <div className="h-9 w-9 rounded-full bg-muted animate-pulse shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-32 rounded bg-muted animate-pulse" />
                <div className="h-12 w-full rounded bg-muted animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      ) : comments.length === 0 ? (
        <p className="py-8 text-center text-muted-foreground">
          No comments yet. Be the first to comment!
        </p>
      ) : (
        <div className="space-y-6">
          <AnimatePresence>
            {comments.map((comment) => (
              <CommentItem
                key={comment.id}
                comment={comment}
                replyTo={replyTo}
                replyContent={replyContent}
                submitting={submitting}
                onReply={setReplyTo}
                onReplyContentChange={setReplyContent}
                onSubmitReply={(content) => submitComment(content, comment.id)}
              />
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}

function CommentItem({
  comment,
  replyTo,
  replyContent,
  submitting,
  onReply,
  onReplyContentChange,
  onSubmitReply,
}: {
  comment: Comment;
  replyTo: string | null;
  replyContent: string;
  submitting: boolean;
  onReply: (id: string | null) => void;
  onReplyContentChange: (content: string) => void;
  onSubmitReply: (content: string) => void;
}) {
  const { data: session } = useSession();

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex gap-3"
    >
      <Avatar className="h-9 w-9 shrink-0">
        <AvatarImage src={comment.author?.image ?? undefined} />
        <AvatarFallback className="text-xs">{getInitials(comment.author?.name)}</AvatarFallback>
      </Avatar>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2">
          <span className="text-sm font-medium">{comment.author?.name ?? "Anonymous"}</span>
          <span className="text-xs text-muted-foreground">{formatRelativeTime(comment.createdAt)}</span>
        </div>
        <p className="mt-1 text-sm leading-relaxed">{comment.content}</p>
        {session && (
          <button
            onClick={() => onReply(replyTo === comment.id ? null : comment.id)}
            className="mt-1 text-xs text-muted-foreground hover:text-foreground"
          >
            Reply
          </button>
        )}

        {/* Reply form */}
        {replyTo === comment.id && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            className="mt-3 space-y-2"
          >
            <Textarea
              placeholder="Write a reply..."
              value={replyContent}
              onChange={(e) => onReplyContentChange(e.target.value)}
              rows={2}
              className="resize-none text-sm"
            />
            <div className="flex gap-2">
              <Button
                size="sm"
                className="h-7 text-xs"
                onClick={() => onSubmitReply(replyContent)}
                disabled={submitting || !replyContent.trim()}
              >
                Reply
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 text-xs"
                onClick={() => onReply(null)}
              >
                Cancel
              </Button>
            </div>
          </motion.div>
        )}

        {/* Replies */}
        {comment.replies && comment.replies.length > 0 && (
          <div className="mt-4 space-y-4 border-l-2 border-muted pl-4">
            {comment.replies.map((reply) => (
              <div key={reply.id} className="flex gap-2">
                <Avatar className="h-7 w-7 shrink-0">
                  <AvatarImage src={reply.author?.image ?? undefined} />
                  <AvatarFallback className="text-[10px]">{getInitials(reply.author?.name)}</AvatarFallback>
                </Avatar>
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-sm font-medium">{reply.author?.name ?? "Anonymous"}</span>
                    <span className="text-xs text-muted-foreground">{formatRelativeTime(reply.createdAt)}</span>
                  </div>
                  <p className="text-sm leading-relaxed">{reply.content}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
