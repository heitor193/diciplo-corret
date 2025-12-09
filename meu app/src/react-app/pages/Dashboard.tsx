import { useState } from "react";
import { Routes, Route, Navigate } from "react-router";
import Header from "@/react-app/components/Header";
import TabNavigation from "@/react-app/components/TabNavigation";
import TodayView from "@/react-app/components/TodayView";
import AllTasksView from "@/react-app/components/AllTasksView";
import CategoriesView from "@/react-app/components/CategoriesView";
import StatsView from "@/react-app/components/StatsView";
import ProfileView from "@/react-app/components/ProfileView";

export default function DashboardPage() {
  const [isDarkMode, setIsDarkMode] = useState(false);

  return (
    <div className={`min-h-screen ${isDarkMode ? 'dark' : ''}`}>
      <div className="min-h-screen bg-gradient-to-br from-sage-light via-sage to-sage-dark/20 transition-colors duration-300">
        <Header isDarkMode={isDarkMode} onToggleDarkMode={() => setIsDarkMode(!isDarkMode)} />
        
        <main className="container mx-auto px-4 pb-24 pt-20">
          <Routes>
            <Route path="/" element={<TodayView />} />
            <Route path="/tasks" element={<AllTasksView />} />
            <Route path="/categories" element={<CategoriesView />} />
            <Route path="/stats" element={<StatsView />} />
            <Route path="/profile" element={<ProfileView />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        <TabNavigation />
      </div>
    </div>
  );
}
