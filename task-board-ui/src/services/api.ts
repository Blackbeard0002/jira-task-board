// fake backend for dev - swap with real fetch later
import { type Column, type Task, type User, type ProjectRole, type ProjectMember, type TaskComment } from "../types";

// pretend network latency
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// mock session for now(for authentication)
export const activeSession = {
  user: { id: "user1", name: "Charan" } as User,
  role: "PROJECT_ADMIN" as ProjectRole 
};
export const mockProjects = [
  { id: "p1", name: "Compiler Design Assignment" },
  { id: "p2", name: "DBMS Mini Project" }
];

export const mockBoards = [
  { id: "b1", projectId: "p1", name: "Phase 1: Lexical Analysis" },
  { id: "b2", projectId: "p1", name: "Phase 2: Parsing" },
  { id: "b3", projectId: "p2", name: "Schema Design" }
];

export const mockProjectMembers: ProjectMember[] = [
  { id: "user1", projectId: "p1", name: "Charan", role: "PROJECT_ADMIN" },
  { id: "user2", projectId: "p1", name: "Alice", role: "PROJECT_MEMBER" },
  { id: "user3", projectId: "p2", name: "Bob", role: "PROJECT_VIEWER" } // Bob is only in project 2
];

// --- BOARD DATA (Assigned to b1) ---
const mockColumns: Column[] = [
  { id: "col1", boardId: "b1", name: "To Do", position: 1 },
  { id: "col2", boardId: "b1", name: "In Progress", position: 2, wipLimit: 2 },
  { id: "col3", boardId: "b1", name: "Review", position: 3 },
  { id: "col4", boardId: "b1", name: "Done", position: 4 }
];

// mock data - mixed IDs
const mockTasks: Task[] = [
  {
    id: "storyA",
    boardId: "b1",
    title: "Implement Authentication Flow",
    columnId: "col2", 
    type: "story",
    priority: "high",
    assigneeId: "user1"
  },
  {
    id: "task1",
    boardId: "b1",
    title: "Create Login Screen UI",
    columnId: "col4", 
    type: "task",
    priority: "high",
    parentTaskId: "storyA", 
    assigneeId: "user1"
  },
  {
    id: "task2",
    boardId: "b1",
    title: "Setup JWT HTTP-only cookies",
    columnId: "col2", 
    type: "task",
    priority: "critical",
    parentTaskId: "storyA" 
  },
  {
    id: "bugX",
    boardId: "b1",
    title: "Fix column drag boundaries",
    columnId: "col1", 
    type: "bug",
    priority: "medium"
  },
  {
    id: "taskB",
    boardId: "b1",
    title: "Write README setup instructions",
    columnId: "col1",
    type: "task",
    priority: "low"
  }
];

const mockComments: TaskComment[] = [
  {
    id: "c1",
    taskId: "task1",
    userId: "user2",
    userName: "Alex",
    content: "Hey @user1, I started working on the **login screen**. Check out the design at [Figma](https://figma.com).\n\nNeed to verify the `JWT` token logic.",
    createdAt: Date.now() - 100000
  }
];

export const api = {
  // filter by boardId so we dont leak other boards when we add more mock data
  loadBoardInfo: async (boardId: string) => {
    await delay(600); 
    return {
      columns: mockColumns.filter(c => c.boardId === boardId),
      tasks: mockTasks.filter(t => t.boardId === boardId)
    };
  },

  updateTaskColumn: async (taskId: string, targetColumnId: string) => {
    await delay(300);
    const taskIndex = mockTasks.findIndex(t => t.id === taskId);
    const task = mockTasks[taskIndex];

    if (!task) throw new Error("Task not found");
    
    // assignment rule: bug cant jump straight to done unless it was in review (col3)
    if (task.type === "bug" && targetColumnId === "col4" && task.columnId !== "col3") {
      // backend will return { error: string } later
      throw new Error("Bugs must go to Review before Done");
    }

    // TODO: add WIP limit check here before returning success

    // Actually updating the mock database in memory
    // Without this, the mock API forgets that you moved it to Review.
    mockTasks[taskIndex] = { ...task, columnId: targetColumnId };

    return { 
      success: true, 
      taskId: taskId, 
      columnId: targetColumnId 
    };
  },
  insertNewTask: async (newTask: Task) => {
    await delay(400);
    // simulate db insertion
    mockTasks.push(newTask);
    return { success: true, task: newTask };
  },
  fetchTaskComments: async (taskId: string) => {
    await delay(300);
    return mockComments.filter(c => c.taskId === taskId).sort((a, b) => a.createdAt - b.createdAt);
  },

  postComment: async (newComment: TaskComment) => {
    await delay(300);
    mockComments.push(newComment);
    return { success: true };
  }
};