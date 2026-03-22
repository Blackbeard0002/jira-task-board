// one kanban column — native drag/drop target; wip limit blocks drop (assignment says invalid moves blocked)
import { useState } from "react";
import { useTaskBoard } from "../../context/BoardStateContext";
import { activeSession } from "../../services/api";
import { requestCall } from "../../utils/request"; 
import { type Column, type Task } from "../../types";
import TaskItem from "../task/TaskItem";
import TaskCreator from "../task/TaskCreator";
import styles from "./ColumnBox.module.css";

interface Props {
  column: Column;
  tasks: Task[];
  projectId: string;
  onTaskClick?: (task: Task) => void;
}

export default function ColumnBox({ column, tasks, projectId, onTaskClick }: Props) {
  // need boardState too because we have to remember old column if api fails
  const { boardState, boardDispatch } = useTaskBoard();
  const [isDragOver, setIsDragOver] = useState(false);
  const [isCreating, setIsCreating] = useState(false); //toggle for creator form

  // Viewers can't create tasks 
  const canCreateTask = activeSession.role !== "PROJECT_VIEWER";

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault(); // required or browser wont fire drop
    setIsDragOver(true);  
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);

    const taskId = e.dataTransfer.getData("taskId");
    if (!taskId) return;

    // edge case: prevent unnecessary API calls if dropped in the same column
    const isAlreadyHere = tasks.some(t => t.id === taskId);
    if (isAlreadyHere) return;

    // enforcing WIP limits (Local check before hitting backend)
    if (column.wipLimit && tasks.length >= column.wipLimit) {
      alert(`Cannot move: "${column.name}" has reached its WIP limit of ${column.wipLimit}.`);
      return;
    }

    const taskToMove = boardState.tasks.find(t => t.id === taskId);
    if (!taskToMove) return;  
    const prevColumnId = taskToMove.columnId;

    // update ui first then pray the api agrees
    boardDispatch({ type: "SHIFT_TASK", payload: { taskId, targetColumnId: column.id } });

    try {
      //Real PUT request to move the task
      await requestCall(`/tasks/${taskId}/move`, {
        method: "PUT",
        body: JSON.stringify({ targetColumnId: column.id })
      });
      
    } catch (err: any) {
      console.log("Move failed:", err);
      // Catch specific backend errors (e.g. 400 "Invalid transition")
      const errorMessage = err.message || "Invalid transition";
      alert(errorMessage);
      
      // rollback this card if server rejects transition
      boardDispatch({ type: "SHIFT_TASK", payload: { taskId, targetColumnId: prevColumnId } });
    }
  };

  return (
    <div 
      className={`${styles.columnBox} ${isDragOver ? styles.dragActive : ""}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div className={styles.columnHeader}>
        <h3 className={styles.title}>
          {column.name} <span className={styles.taskCount}>({tasks.length})</span>
        </h3>
      </div>

      <div className={styles.taskList}>
        {tasks.length === 0 ? (
          <div className={styles.emptyState}>no tasks</div>
        ) : (
          tasks.map(task => (
            <TaskItem 
              key={task.id} 
              task={task} 
              onClick={() => onTaskClick?.(task)} 
            />
          ))
        )}
      </div>

      {canCreateTask && (
        <div className={styles.creatorWrapper}>
          {isCreating ? (
            <TaskCreator 
              column={column} 
              projectId={projectId} 
              onClose={() => setIsCreating(false)} 
            />
          ) : (
            <button className={styles.addBtn} onClick={() => setIsCreating(true)}>
              + add
            </button>
          )}
        </div>
      )}
    </div>
  );
}