// react context so ColumnBox / BoardView dont prop-drill dispatch everywhere
import { createContext, useContext, useReducer, type ReactNode } from "react";
import { 
  boardStateReducer, 
  defaultBoardState, 
  type BoardStateData, 
  type BoardAction 
} from "../reducers/boardStateReducer";

interface ContextProps {
  boardState: BoardStateData;
  boardDispatch: React.Dispatch<BoardAction>;
}

const BoardStateContext = createContext<ContextProps | undefined>(undefined);

export const BoardStateProvider = ({ children }: { children: ReactNode }) => {
  const [boardState, boardDispatch] = useReducer(boardStateReducer, defaultBoardState);

  return (
    <BoardStateContext.Provider value={{ boardState, boardDispatch }}>
      {children}
    </BoardStateContext.Provider>
  );
};

export const useTaskBoard = () => {
  const context = useContext(BoardStateContext);
  
  if (!context) {
    throw new Error("useTaskBoard must be used inside BoardStateProvider");
  }
  
  return context;
};