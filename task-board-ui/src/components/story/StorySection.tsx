// stories listed above the board — status is guessed from child tasks (assignment allows auto derive)
import { type Task } from "../../types";
import styles from "./StorySection.module.css";

export default function StorySection({ stories, allTasks }: { stories: Task[], allTasks: Task[] }) {
  if (stories.length === 0) return null;

  const getStoryStatus = (storyId: string) => {
    const children = allTasks.filter(t => t.parentTaskId === storyId);
    if (children.length === 0) return "To Do";

    // kinda hacky: assumes col4 = done and col1 = todo from default mock workflow
    const allDone = children.every(c => c.columnId === "col4");
    if (allDone) return "Done";

    const someStarted = children.some(c => c.columnId !== "col1");
    if (someStarted) return "In Progress";

    return "To Do";
  };

  return (
    <div className={styles.storyContainer}>
      <h3 className={styles.title}>Active Stories</h3>
      <ul className={styles.list}>
        {stories.map(story => {
          const childCount = allTasks.filter(t => t.parentTaskId === story.id).length;
          const status = getStoryStatus(story.id);
          
          return (
            <li key={story.id} className={styles.item}>
              <span className={styles.bullet}></span>
              {story.title}
              <span className={styles.statusBadge}>[{status}]</span>
              <span className={styles.childMeta}>({childCount} sub-tasks)</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}