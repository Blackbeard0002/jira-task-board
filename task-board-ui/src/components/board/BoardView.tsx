// kanban layout: story strip on top (stories arent dragged between cols in our impl), columns below
import { useState } from "react";
import { useTaskBoard } from "../../context/BoardStateContext.tsx";
import { type Task } from "../../types/index.ts";
import ColumnBox from "./ColumnBox.tsx";
import StorySection from "../story/StorySection.tsx";
import TaskDetailsOverlay from "../task/TaskDetailsOverlay.tsx";
import styles from "./BoardView.module.css";

interface Props {
  projectId: string;
}

export default function BoardView({ projectId }: Props) {
  const { boardState } = useTaskBoard();
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  // assignment: story vs task/bug split — only tasks+bugs go in columns
  const stories = boardState.tasks.filter(t => t.type === "story");
  const columnTasks = boardState.tasks.filter(t => t.type !== "story");

  return (
    <div className={styles.boardWrapper}>
      {activeTask && (
        <TaskDetailsOverlay task={activeTask} onClose={() => setActiveTask(null)} />
      )}

      <StorySection stories={stories} allTasks={columnTasks} />

      <div className={styles.columnStrip}>
        {boardState.columns.map(col => {
          const tasksForThisCol = columnTasks.filter(t => t.columnId === col.id);
          return (
            <ColumnBox
              key={col.id}
              column={col}
              tasks={tasksForThisCol}
              projectId={projectId}
              onTaskClick={(task) => setActiveTask(task)}
            />
          );
        })}
      </div>
    </div>
  );
}