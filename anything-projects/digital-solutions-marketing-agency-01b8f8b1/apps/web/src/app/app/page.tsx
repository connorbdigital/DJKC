// @ts-nocheck
"use client";
import { useState } from "react";
import useUser from "@/utils/useUser";
import { LoadingSpinner } from "@/components/AppPage/LoadingSpinner";
import { UnauthenticatedView } from "@/components/AppPage/UnauthenticatedView";
import { DemoModeInterface } from "@/components/AppPage/DemoModeInterface";
import { AuthenticatedDashboard } from "@/components/AppPage/AuthenticatedDashboard";
import {
  sidebarItems,
  quickActions,
  recentActivity,
  stats,
} from "@/data/appPageData";

export default function WebAppPage() {
  const { data: user, loading } = useUser();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [isDemoMode, setIsDemoMode] = useState(false);

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!user) {
    return isDemoMode ? (
      <DemoModeInterface
        sidebarItems={sidebarItems}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        stats={stats}
        quickActions={quickActions}
        recentActivity={recentActivity}
        onExitDemo={() => setIsDemoMode(false)}
      />
    ) : (
      <UnauthenticatedView onEnterDemoMode={() => setIsDemoMode(true)} />
    );
  }

  return (
    <AuthenticatedDashboard
      user={user}
      sidebarItems={sidebarItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      stats={stats}
      quickActions={quickActions}
      recentActivity={recentActivity}
    />
  );
}
