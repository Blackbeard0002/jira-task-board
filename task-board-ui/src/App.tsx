import { useState, useEffect } from "react";
import { BoardStateProvider } from "./context/BoardStateContext";
import { requestCall } from "./utils/request"; // Our configured fetch wrapper
import LoginPage from "./pages/LoginPage";
import ProjectListPage from "./pages/ProjectListPage";
import ProjectPage from "./pages/ProjectPage";
import BoardPage from "./pages/BoardPage";
import NotificationPanel from "./components/notification/NotificationPanel";

export default function App() {
  // --- AUTH STATE ---
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  
  // const [currentUser, setCurrentUser] = useState(null); 

  // --- NAVIGATION STATE ---
  const [currentView, setCurrentView] = useState<"projects" | "project" | "board">("projects");
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [selectedBoardId, setSelectedBoardId] = useState<string | null>(null);

  // Check Auth on initial load
  useEffect(() => {
    const checkAuth = async () => {
      try {
        //Hitting the real /auth/me endpoint to check cookie validity
        const res = await requestCall("/auth/me");
        if (res.ok) {
          // const userData = await res.json();
          // setCurrentUser(userData);
          setIsLoggedIn(true);
        }
      } catch (err) {
        console.log("auth check failed - user not logged in", err);
      } finally {
        setIsCheckingAuth(false);
      }
    };
    
    checkAuth();
  }, []);

  const handleLogout = async () => {
    try {
      //Real logout endpoint to clear httpOnly cookie
      await requestCall("/auth/logout", { method: "POST" });
    } catch (err) {
      console.log("logout error", err);
    }
    
    // Clear local state regardless so the UI updates and kicks user back to login
    setIsLoggedIn(false);
    setCurrentView("projects");
    setSelectedProjectId(null);
    setSelectedBoardId(null);
  };

  // --- NAVIGATION HELPERS ---
  const goToProject = (projectId: string) => {
    setSelectedProjectId(projectId);
    setCurrentView("project");
  };

  const goToBoard = (boardId: string) => {
    setSelectedBoardId(boardId);
    setCurrentView("board");
  };

  const goBackToProjects = () => {
    setSelectedProjectId(null);
    setCurrentView("projects");
  };

  const goBackToProject = () => {
    setSelectedBoardId(null);
    setCurrentView("project");
  };

  // --- RENDER LOGIC ---
  if (isCheckingAuth) {
    return <div style={{ padding: "40px", color: "#6b7280" }}>loading application...</div>;
  }

  if (!isLoggedIn) {
    return <LoginPage onLoginSuccess={() => setIsLoggedIn(true)} />;
  }

  return (
    <BoardStateProvider>
      <div style={{ fontFamily: "sans-serif", color: "#111827", minHeight: "100vh", backgroundColor: "#ffffff" }}>
        
        {/* TODO: move these inline styles to App.css later, keeping here for now to fix layout bug */}
        <header style={{ 
          display: "flex", 
          justifyContent: "space-between", 
          alignItems: "center", 
          padding: "16px 40px", 
          borderBottom: "1px solid #e5e7eb" 
        }}>
          
          <NotificationPanel />

          <button 
            onClick={handleLogout}
            style={{ background: "none", border: "none", color: "#ef4444", cursor: "pointer", fontSize: "0.9rem" }}
          >
            [ logout ]
          </button>
        </header>

        {/* --- MAIN VIEWS --- */}
        {currentView === "projects" && (
          <ProjectListPage onSelectProject={goToProject} />
        )}
        
        {currentView === "project" && selectedProjectId && (
          <ProjectPage 
            projectId={selectedProjectId} 
            onSelectBoard={goToBoard} 
            onBack={goBackToProjects} 
          />
        )}
        
        {currentView === "board" && selectedBoardId && selectedProjectId && (
          <BoardPage 
            projectId={selectedProjectId}
            boardId={selectedBoardId} 
            onBack={goBackToProject} 
          />
        )}
      </div>
    </BoardStateProvider>
  );
}