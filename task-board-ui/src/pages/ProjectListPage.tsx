// first screen after login - lists projects 
import { useState, useEffect } from "react";
import { requestCall } from "../utils/request";
import { type ProjectData } from "../types";
import styles from "./SimplePages.module.css";

interface Props {
  onSelectProject: (id: string) => void;
}

export default function ProjectListPage({ onSelectProject }: Props) {
  const [projects, setProjects] = useState<ProjectData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        //Real backend fetch for projects
        const res = await requestCall("/projects");
        const data = await res.json();
        
        // Update state with real database projects
        setProjects(data);
      } catch (err: any) {
        console.log("error loading projects", err);
        // Fallback alert if something goes wrong
        alert(err.message || "Could not load projects");
      } finally {
        setIsLoading(false);
      }
    };

    fetchProjects();
  }, []);

  return (
    <div className={styles.pageWrapper}>
      <h1 className={styles.pageTitle}>Your Projects</h1>
      
      {isLoading ? (
        <div style={{ color: "#6b7280", fontStyle: "italic" }}>Loading projects...</div>
      ) : projects.length === 0 ? (
        <div style={{ color: "#6b7280" }}>You don't have any active projects.</div>
      ) : (
        <ul className={styles.listContainer}>
          {projects.map(project => (
            <li 
              key={project.id} 
              className={styles.listItem} 
              onClick={() => onSelectProject(project.id)}
            >

              <div style={{ fontWeight: "bold" }}>{project.name}</div>
          
              {project.description && (
                <div style={{ fontSize: "0.85rem", color: "#6b7280", marginTop: "4px" }}>
                  {project.description}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {/* Note: Project creation is ADMIN only*/}
      <button className={styles.textButton} onClick={() => alert("Create project coming soon")}>
        + new project
      </button>
    </div>
  );
}