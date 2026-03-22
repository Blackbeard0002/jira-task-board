import { useState } from "react";
import { useTaskBoard } from "../../context/BoardStateContext";
import { activeSession, mockProjectMembers } from "../../services/api"; // Keeping for UI dropdown until Members API is integrated
import { requestCall } from "../../utils/request";
import { type Task, type Column } from "../../types";
import styles from "./TaskCreator.module.css";

interface Props {
  column: Column;
  projectId: string;
  onClose: () => void;
}

export default function TaskCreator({ column, projectId, onClose }: Props) {
  const { boardState, boardDispatch } = useTaskBoard();
  
  const [title, setTitle] = useState("");
  const [type, setType] = useState<Task["type"]>("task");
  const [priority, setPriority] = useState<Task["priority"]>("medium");
  const [parentId, setParentId] = useState<string>(""); 
  const [assigneeId, setAssigneeId] = useState<string>(""); 
  const [isSubmitting, setIsSubmitting] = useState(false);

  const activeStories = boardState.tasks.filter(t => t.type === "story");
  const projectMembers = mockProjectMembers.filter(m => m.projectId === projectId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Normal if-check instead of early return
    if (title.trim()) {
      setIsSubmitting(true);

      try {
        console.log("saving task to db...");
        
        //the database generates the ID!
        const res = await requestCall("/tasks", {
          method: "POST",
          body: JSON.stringify({
            title: title.trim(),
            columnId: column.id,
            type: type,
            priority: priority,
            // If no assignee is selected, send undefined or use active session
            assigneeId: assigneeId || activeSession.user.id,
            parentTaskId: (type !== "story" && parentId) ? parentId : undefined
          })
        });

        // The backend should return the newly created task (with its real DB ID)
        const createdTask = await res.json();
        
        // Dispatch AFTER success, using the real task from the database
        boardDispatch({ type: "ADD_TASK", payload: createdTask });
        
        setTitle("");
        setType("task");
        setPriority("medium");
        setParentId("");
        setAssigneeId("");
        onClose(); 
      } catch (err: any) {
        // If it fails (e.g. 400 Bad Input), show the backend's exact error
        alert(err.message || "Could not save task");
        console.log(err);
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <form className={styles.creatorPanel} onSubmit={handleSubmit}>
      <input 
        autoFocus
        className={styles.titleInput}
        placeholder="What needs to be done?"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        disabled={isSubmitting}
      />
      
      <div className={styles.controlsRow}>
        <select 
          className={styles.dropdown} 
          value={type} 
          onChange={(e) => {
            setType(e.target.value as Task["type"]);
            if (e.target.value === "story") setParentId(""); 
          }}
          disabled={isSubmitting}
        >
          <option value="task">Task</option>
          <option value="bug">Bug</option>
          <option value="story">Story</option>
        </select>

        <select 
          className={styles.dropdown} 
          value={priority} 
          onChange={(e) => setPriority(e.target.value as Task["priority"])}
          disabled={isSubmitting}
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="critical">Critical</option>
        </select>
      </div>

      <div className={styles.controlsRow} style={{ marginTop: '4px' }}>
        <select 
          className={styles.dropdown} 
          value={assigneeId} 
          onChange={(e) => setAssigneeId(e.target.value)}
          disabled={isSubmitting}
        >
          <option value="">Unassigned</option>
          {projectMembers.map(member => (
            <option key={member.id} value={member.id}>{member.name}</option>
          ))}
        </select>

        {type !== "story" && activeStories.length > 0 && (
          <select 
            className={styles.dropdown}
            value={parentId}
            onChange={(e) => setParentId(e.target.value)}
            disabled={isSubmitting}
          >
            <option value="">No Story</option>
            {activeStories.map(story => (
              <option key={story.id} value={story.id}>Story: {story.title}</option>
            ))}
          </select>
        )}
      </div>

      <div className={styles.actionRow}>
        <button type="button" className={styles.cancelBtn} onClick={onClose} disabled={isSubmitting}>
          cancel
        </button>
        <button type="submit" className={styles.saveBtn} disabled={!title.trim() || isSubmitting}>
          {isSubmitting ? "saving..." : "add"}
        </button>
      </div>
    </form>
  );
}