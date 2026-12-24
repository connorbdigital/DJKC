// @ts-nocheck
"use client";
import { DemoHeader } from "./DemoHeader";
import { DemoSidebar } from "./DemoSidebar";
import { DemoStatsGrid } from "./DemoStatsGrid";
import { DemoQuickActions } from "./DemoQuickActions";
import { DemoActivityFeed } from "./DemoActivityFeed";
import { DemoProjects } from "./DemoProjects";
import { DemoCTA } from "./DemoCTA";

export function DemoModeInterface({
  sidebarItems,
  activeTab,
  onTabChange,
  stats,
  quickActions,
  recentActivity,
  onExitDemo,
}) {
  return (
    <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30]">
      <DemoHeader onExitDemo={onExitDemo} />

      <div className="flex">
        <DemoSidebar
          sidebarItems={sidebarItems}
          activeTab={activeTab}
          onTabChange={onTabChange}
        />

        <main className="flex-1 p-6">
          {/* Demo Welcome */}
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-white mb-2">
              Welcome to Digital Solutions! 👋
            </h2>
            <p className="text-white/70">
              Explore our platform features in demo mode.
            </p>
          </div>

          <DemoStatsGrid stats={stats} />
          <DemoQuickActions quickActions={quickActions} />

          <div className="grid lg:grid-cols-2 gap-8">
            <DemoActivityFeed recentActivity={recentActivity} />
            <DemoProjects />
          </div>

          <DemoCTA />
        </main>
      </div>
    </div>
  );
}
