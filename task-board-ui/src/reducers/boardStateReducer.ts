// reducer for the kanban board slice (columns + tasks)
import { type Column, type Task } from "../types";

export interface BoardStateData {
  columns: Column[];
  tasks: Task[];
  isLoading: boolean;
}

export const defaultBoardState: BoardStateData = {
  columns: [],
  tasks: [],
  isLoading: true
};

export type BoardAction =
  | { type: "LOAD_BOARD_DATA"; payload: { columns: Column[]; tasks: Task[] } }
  | { type: "SHIFT_TASK"; payload: { taskId: string; targetColumnId: string } }
  | { type: "ADD_TASK"; payload: Task }
  | { type: "REMOVE_TASK"; payload: string };

// immutability thing - dont .splice the tasks array in place
const shiftTaskInArray = (tasks: Task[], targetId: string, newColId: string): Task[] => {
  const taskIndex = tasks.findIndex(t => t.id === targetId);
  
  if (taskIndex === -1) return tasks;

  const updatedTasks = [...tasks];
  updatedTasks[taskIndex] = { ...updatedTasks[taskIndex], columnId: newColId };
  
  return updatedTasks;
};

export const boardStateReducer = (boardState: BoardStateData, action: BoardAction): BoardStateData => {
  switch (action.type) {
    case "LOAD_BOARD_DATA":
      return {
        ...boardState,
        columns: action.payload.columns,
        tasks: action.payload.tasks,
        isLoading: false
      };

    case "SHIFT_TASK":
      return {
        ...boardState,
        tasks: shiftTaskInArray(boardState.tasks, action.payload.taskId, action.payload.targetColumnId)
      };
    case "ADD_TASK":
      // add task immediately; api might fail later then we REMOVE_TASK
      return {
        ...boardState,
        tasks: [...boardState.tasks, action.payload]
      };

    case "REMOVE_TASK":
      return {
        ...boardState,
        tasks: boardState.tasks.filter(t => t.id !== action.payload)
      };

    default:
      return boardState;
  }
};