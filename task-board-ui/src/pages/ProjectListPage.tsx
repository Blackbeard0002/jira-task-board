// first screen after login - lists projects (still mock data in api.ts)
import { mockProjects } from "../services/api";
import styles from "./SimplePages.module.css";

interface Props {
  onSelectProject: (id: string) => void;
}

export default function ProjectListPage({ onSelectProject }: Props) {
  return (
    <div className={styles.pageWrapper}>
      <h1 className={styles.pageTitle}>Your Projects</h1>
      
      <ul className={styles.listContainer}>
        {mockProjects.map(project => (
          <li key={project.id} className={styles.listItem} onClick={() => onSelectProject(project.id)}>
            {project.name}
          </li>
        ))}
      </ul>

      <button className={styles.textButton} onClick={() => alert("Create project form would open here")}>
        + new project
      </button>
    </div>
  );
}