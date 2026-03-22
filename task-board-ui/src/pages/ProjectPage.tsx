// single project: boards for this projectId + member list (all filtered from mocks)
import { mockProjects, mockBoards, mockProjectMembers } from "../services/api";
import styles from "./SimplePages.module.css";

interface Props {
  projectId: string;
  onSelectBoard: (id: string) => void;
  onBack: () => void;
}

export default function ProjectPage({ projectId, onSelectBoard, onBack }: Props) {
  const project = mockProjects.find(p => p.id === projectId);
  
  // only show boards / people that belong to this project (mock arrays are flat so we filter)
  const projectBoards = mockBoards.filter(b => b.projectId === projectId);
  const projectMembers = mockProjectMembers.filter(m => m.projectId === projectId);

  if (!project) return <div className={styles.pageWrapper}>Project not found</div>;

  return (
    <div className={styles.pageWrapper}>
      <button className={styles.backButton} onClick={onBack}>← back to projects</button>
      
      <h1 className={styles.pageTitle}>Project: {project.name}</h1>
      
      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>Boards:</h2>
        <ul className={styles.listContainer}>
          {projectBoards.map(board => (
            <li key={board.id} className={styles.listItem} onClick={() => onSelectBoard(board.id)}>
              {board.name}
            </li>
          ))}
        </ul>
        <button className={styles.textButton} onClick={() => alert("Create board logic")}>
          + new board
        </button>
      </div>

      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>Members:</h2>
        <ul className={styles.memberList}>
          {projectMembers.map(member => (
            <li key={member.id}>- {member.name} <span className={styles.roleText}>({member.role})</span></li>
          ))}
        </ul>
      </div>
    </div>
  );
}