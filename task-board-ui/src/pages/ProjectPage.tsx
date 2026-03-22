// src/pages/ProjectPage.tsx
import { useState, useEffect } from "react";
import { requestCall } from "../utils/request";
import { type Board } from "../types";
import styles from "./SimplePages.module.css";

interface Props {
  projectId: string;
  onSelectBoard: (boardId: string) => void;
  onBack: () => void;
}

export default function ProjectPage({ projectId, onSelectBoard, onBack }: Props) {
  const [boards, setBoards] = useState<Board[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchBoards = async () => {
      setIsLoading(true);
      try {
        //Real backend fetch for boards in this specific project
        const res = await requestCall(`/boards/${projectId}`);
        const data = await res.json();
        
        setBoards(data);
      } catch (err: any) {
        console.log("failed to fetch boards", err);
        alert(err.message || "Failed to load boards");
      } finally {
        setIsLoading(false);
      }
    };

    if (projectId) {
      fetchBoards();
    }
  }, [projectId]);

  return (
    <div className={styles.pageWrapper}>
      <button className={styles.textButton} onClick={onBack} style={{ marginBottom: "16px" }}>
        ← back to projects
      </button>
      
      {/* I uses a generic title here since the backend contract fetches boards directly 
          rather than fetching the project details first. Keeping  it fast and simple! */}
      <h1 className={styles.pageTitle}>Project Boards</h1>
      
      {isLoading ? (
        <div style={{ color: "#6b7280", fontStyle: "italic" }}>Loading boards...</div>
      ) : boards.length === 0 ? (
        <div style={{ color: "#6b7280" }}>No boards found for this project.</div>
      ) : (
        <ul className={styles.listContainer}>
          {boards.map(board => (
            <li 
              key={board.id} 
              className={styles.listItem} 
              onClick={() => onSelectBoard(board.id)}
            >
              <div style={{ fontWeight: "bold", color: "#111827" }}>{board.name}</div>
            </li>
          ))}
        </ul>
      )}

      
      <button className={styles.textButton} onClick={() => alert("Create board coming soon")}>
        + new board
      </button>
    </div>
  );
}