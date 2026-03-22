import { useState, useEffect } from "react";
import { type Task, type TaskComment } from "../../types";
import { api, activeSession } from "../../services/api";
import { formatCommentText } from "../../utils/richTextParser";
import styles from "./TaskDetailsOverlay.module.css";

interface Props {
  task: Task;
  onClose: () => void;
}

export default function TaskDetailsOverlay({ task, onClose }: Props) {
  const [comments, setComments] = useState<TaskComment[]>([]);
  const [newCommentText, setNewCommentText] = useState("");
  const [isLoadingComments, setIsLoadingComments] = useState(true);
  const [isPosting, setIsPosting] = useState(false);

  const canComment = activeSession.role !== "PROJECT_VIEWER";

  useEffect(() => {
    const loadComments = async () => {
      setIsLoadingComments(true);
      try {
        const data = await api.fetchTaskComments(task.id);
        setComments(data);
      } catch (err) {
        console.log("Failed to load comments", err);
        setComments([]); 
      } finally {
        setIsLoadingComments(false);
      }
    };
    loadComments();
  }, [task.id]);

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;

    setIsPosting(true);
    const commentObj: TaskComment = {
      id: crypto.randomUUID(),
      taskId: task.id,
      userId: activeSession.user.id,
      userName: activeSession.user.name,
      content: newCommentText.trim(),
      createdAt: Date.now()
    };

    try {
      // Wait for backend FIRST (Student style)
      await api.postComment(commentObj);
      
      // Only update UI if backend succeeds
      setComments(prev => [...prev, commentObj]);
      setNewCommentText("");
    } catch (err) {
      console.log("comment error", err);
      alert("Failed to post comment");
    } finally {
      setIsPosting(false);
    }
  };

  const stopPropagation = (e: React.MouseEvent) => e.stopPropagation();

  const formatTime = (ms: number) => {
    return new Date(ms).toLocaleString([], { 
      month: 'short', 
      day: 'numeric', 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div className={styles.modalContent} onClick={stopPropagation}>
        
        <div className={styles.modalHeader}>
          <div>
            <span className={styles.typeBadge}>{task.type}</span>
            <span className={styles.priorityBadge}>Priority: {task.priority}</span>
          </div>
          <button className={styles.closeBtn} onClick={onClose}>✕</button>
        </div>

        <h2 className={styles.taskTitle}>{task.title}</h2>
        
        {task.parentTaskId && (
          <p className={styles.parentLink}>
            ↳ Child of Story ID: {task.parentTaskId}
          </p>
        )}

        <hr className={styles.divider} />

        <div className={styles.commentsSection}>
          <h3>Discussion</h3>
          
          {isLoadingComments ? (
            <p className={styles.loadingText}>Loading comments...</p>
          ) : (
            <div className={styles.commentThread}>
              {comments.length === 0 ? (
                <p className={styles.emptyText}>No comments yet. Start the conversation!</p>
              ) : (
                comments.map(c => (
                  <div key={c.id} className={styles.commentBubble}>
                    <div className={styles.commentMeta}>
                      <strong>{c.userName}</strong>
                      <span className={styles.time}>{formatTime(c.createdAt)}</span>
                    </div>
                    <div className={styles.commentBody}>
                      {formatCommentText(c.content)}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {canComment ? (
            <form className={styles.commentForm} onSubmit={handlePostComment}>
              <textarea
                className={styles.commentInput}
                placeholder="Type your comment here..."
                value={newCommentText}
                onChange={(e) => setNewCommentText(e.target.value)}
                disabled={isPosting}
                rows={3}
              />
              <button type="submit" className={styles.postBtn} disabled={!newCommentText.trim() || isPosting}>
                {isPosting ? "Posting..." : "Post Comment"}
              </button>
            </form>
          ) : (
            <div className={styles.readOnlyNotice}>
              <p>You are viewing this project in read-only mode.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}