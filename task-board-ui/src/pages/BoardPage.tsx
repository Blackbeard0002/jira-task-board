// src/pages/BoardPage.tsx
import { useEffect, useState } from "react";
import { useTaskBoard } from "../context/BoardStateContext";
import { requestCall } from "../utils/request"; // using our real backend helper
import BoardHeader from "../components/board/BoardHeader.tsx";
import StorySection from "../components/board/StorySection.tsx";
import Column from "../components/board/Column";
import styles from "./BoardPage.module.css";

interface Props {
  projectId: string;
  boardId: string;
  onBack: () => void;
}

export default function BoardPage({ projectId, boardId, onBack }: Props) {
  const { boardState, boardDispatch } = useTaskBoard();
  const [isLoading, setIsLoading] = useState(true);

  // This useEffect runs every time we click a different board
  useEffect(() => {
    const loadBoardData = async () => {
      setIsLoading(true);
      try {
        // 1. Fetch the columns for this specific board
        // doing this sequentially instead of Promise.all because it's easier to debug if one fails
        const colRes = await requestCall(`/columns/${boardId}`);
        const columnsData = await colRes.json();

        // 2. Fetch all the tasks that belong to this board
        const taskRes = await requestCall(`/boards/${boardId}/tasks`);
        const tasksData = await taskRes.json();

        // 3. Put both into our global React Context state
        // The reducer will replace the old mock data with this real data
        boardDispatch({
          type: "LOAD_BOARD_DATA",
          payload: { 
            columns: columnsData, 
            tasks: tasksData 
          }
        });

      } catch (err: any) {
        console.log("Failed to load board data from backend:", err);
        // Show the backend error message if it exists, otherwise generic fallback
        alert(err.message || "Error loading the board. Is the server running?");
      } finally {
        setIsLoading(false); // Stop the loading spinner whether it worked or failed
      }
    };

    if (boardId) {
      loadBoardData();
    }
  }, [boardId, boardDispatch]); // re-run if we switch boards

  if (isLoading) {
    // Simple loading screen so the user doesn't see a blank page while fetching
    return (
      <div style={{ padding: "40px", color: "#6b7280" }}>
        Loading board details...
      </div>
    );
  }

  return (
    <div className={styles.boardContainer}>
      {/* Header controls back button and board title */}
      <BoardHeader onBack={onBack} boardId={boardId} />
      
      <div className={styles.boardLayout}>
        {/* The left sidebar that shows our Stories (Epics) */}
        <div className={styles.storySidebar}>
          <StorySection projectId={projectId} />
        </div>

        {/* The main Kanban area with columns */}
        <div className={styles.kanbanArea}>
          {boardState.columns.map(column => (
            <Column 
              key={column.id} 
              column={column} 
              projectId={projectId} 
            />
          ))}
        </div>
      </div>
    </div>
  );
}