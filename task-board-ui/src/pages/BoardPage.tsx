// kanban screen for one board - loads columns+tasks into context
import { useEffect } from "react";
import { useTaskBoard } from "../context/BoardStateContext";
import { api, activeSession, mockBoards } from "../services/api";
import BoardView from "../components/board/BoardView";
import styles from "./BoardPage.module.css";

interface Props {
  projectId: string;
  boardId: string;
  onBack: () => void;
}

export default function BoardPage({ projectId, boardId, onBack }: Props) {
  const { boardState, boardDispatch } = useTaskBoard();
  const boardDetails = mockBoards.find(b => b.id === boardId);

  useEffect(() => {
    const loadInitialBoard = async () => {
      // boardId matters bc mocks can have multiple boards later
      const data = await api.loadBoardInfo(boardId);
      boardDispatch({ type: "LOAD_BOARD_DATA", payload: data });
    };
    loadInitialBoard();
  }, [boardDispatch, boardId]);

  if (boardState.isLoading) {
    return <div className={styles.loadingText}>loading board...</div>;
  }

  return (
    <div className={styles.pageContainer}>
      <button className={styles.backBtn} onClick={onBack}>← back to project</button>
      
      <header className={styles.header}>
        <h1>{boardDetails?.name || "Task Board"}</h1>
        <span className={styles.subtitle}>Viewing as {activeSession.user.name}</span>
      </header>
      
      {/* projectId only needed for assignee dropdown / task create - not for columns */}
      <BoardView projectId={projectId} />
    </div>
  );
}