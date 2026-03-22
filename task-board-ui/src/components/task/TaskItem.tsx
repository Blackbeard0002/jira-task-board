// one card in a column — HTML5 drag/drop only (no dnd libs allowed in handout)
import { useState } from "react";
import { type Task } from "../../types";
import styles from "./TaskItem.module.css";

export default function TaskItem({ task, onClick }: { task: Task; onClick?: () => void }) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData("taskId", task.id);
    // hack from stackoverflow-ish: without timeout the drag preview sometimes looks weird
    setTimeout(() => setIsDragging(true), 0);
  };

  const handleDragEnd = () => { 
    setIsDragging(false);
  };

  // tiny colored dot for priority (not in rubric as mandatory but helps ux)
  const getDotColor = (priority: string) => {
    switch (priority) {
      case "critical": return "#ef4444"; 
      case "high": return "#f97316";     
      case "medium": return "#eab308";   
      case "low": return "#9ca3af";      
      default: return "#e5e7eb";
    }
  };

  return (
    <div 
      className={`${styles.taskItem} ${isDragging ? styles.dragging : ""}`} 
      draggable 
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onClick={() => onClick?.()}
    >
      <div className={styles.header}>
        <span 
          className={styles.priorityDot} 
          style={{ backgroundColor: getDotColor(task.priority) }}
          title={`Priority: ${task.priority}`}
        />
        <span className={styles.typeLabel}>{task.type}</span>
      </div>
      <p className={styles.title}>{task.title}</p>
    </div>
  );
}