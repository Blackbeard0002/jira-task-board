// types file got edited twice while adding boardId/project stuff - ts merges interfaces but yeah its ugly
export interface User {
    id: string;
    name: string;
  }

  
  export interface Board {
    id: string;
    name: string;
  }
  
  export interface Column {
    id: string;
    name: string;
    position: number;
    wipLimit?: number; // added for later workflow enforcement
  }
  
  export interface Task {
    id: string;
    title: string;
    columnId: string;
    type: "task" | "bug" | "story";
    priority: "low" | "medium" | "high" | "critical";
    assigneeId?: string; // For role-based task assignment
    parentTaskId?: string; // Crucial for linking tasks/bugs to a parent Story
  }
  export interface TaskComment {
    id: string;
    taskId: string;
    userId: string;
    userName: string; // storing name directly to keep it simple and avoid complex joins
    content: string;
    createdAt: number;
  }
  export interface User {
    id: string;
    name: string;
  }
  
  export type ProjectRole = "GLOBAL_ADMIN" | "PROJECT_ADMIN" | "PROJECT_MEMBER" | "PROJECT_VIEWER";
  
  export interface ProjectData {
    id: string;
    name: string;
  }
  
  export interface BoardData {
    id: string;
    projectId: string;
    name: string;
  }
  
  export interface ProjectMember {
    id: string;
    projectId: string;
    name: string;
    role: ProjectRole;
  }
  
  export interface Column {
    id: string;
    boardId: string;
    name: string;
    position: number;
    wipLimit?: number; 
  }
  
  export interface Task {
    id: string;
    boardId: string;
    title: string;
    columnId: string;
    type: "task" | "bug" | "story";
    priority: "low" | "medium" | "high" | "critical";
    assigneeId?: string;
    parentTaskId?: string; 
  }
  
  export interface TaskComment {
    id: string;
    taskId: string;
    userId: string;
    userName: string; 
    content: string;
    createdAt: number;
  }
  export interface NotifItem {
    id: string;
    message: string;
    read: boolean;
    createdAt: string; // iso string from json
  }