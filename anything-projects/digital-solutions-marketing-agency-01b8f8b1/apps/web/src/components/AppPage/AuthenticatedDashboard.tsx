// @ts-nocheck
"use client";
import { useState } from "react";
import { AppHeader } from "./AppHeader";
import { AppSidebar } from "./AppSidebar";
import { StatsGrid } from "./StatsGrid";
import { QuickActionsGrid } from "./QuickActionsGrid";
import { ActivityFeed } from "./ActivityFeed";
import { ProjectOverview } from "./ProjectOverview";
import { ServicesTab } from "./ServicesTab";
import { AppFooter } from "./AppFooter";
import { BundleBuilder } from "@/components/Services/BundleBuilder";
import { ServiceCheckout } from "@/components/Services/ServiceCheckout";
import { masterServices } from "@/data/masterServices";
import FloatingAIButton from "@/components/ai/FloatingAIButton";

export function AuthenticatedDashboard({
  user,
  sidebarItems,
  activeTab,
  onTabChange,
  stats,
  quickActions,
  recentActivity,
}) {
  const [showBundleBuilder, setShowBundleBuilder] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [checkoutItem, setCheckoutItem] = useState(null);

  const handleQuickAction = (action) => {
    if (action === "bundle-builder") {
      setShowBundleBuilder(true);
    }
    // Add more actions as needed
  };

  const handleServiceSelect = (service) => {
    // Open service details modal or navigate to service page
    window.open(`/services#${service.id}`, "_blank");
  };

  const handleBundleBuilder = () => {
    setShowBundleBuilder(true);
  };

  const handlePurchase = (item) => {
    setCheckoutItem(item);
    setShowCheckout(true);
  };

  const handleCloseCheckout = () => {
    setShowCheckout(false);
    setCheckoutItem(null);
  };

  const handleSubmitOrder = async (orderData) => {
    console.log("Order submitted:", orderData);
    // Handle order submission
    handleCloseCheckout();
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case "services":
        return (
          <ServicesTab
            onServiceSelect={handleServiceSelect}
            onBundleBuilder={handleBundleBuilder}
          />
        );
      case "dashboard":
      default:
        return (
          <>
            {/* Welcome Section */}
            <div className="mb-6 sm:mb-8">
              <h2 className="text-2xl sm:text-3xl font-bold text-white mb-2">
                Welcome back, {user.name?.split(" ")[0] || "User"}! 👋
              </h2>
              <p className="text-white/70 text-sm sm:text-base">
                Here's what's happening with your projects today.
              </p>
            </div>

            <StatsGrid stats={stats} />
            <QuickActionsGrid
              quickActions={quickActions}
              onActionClick={handleQuickAction}
            />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
              <ActivityFeed recentActivity={recentActivity} />
              <ProjectOverview />
            </div>
          </>
        );
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30]">
      <AppHeader user={user} />

      <div className="flex">
        <AppSidebar
          sidebarItems={sidebarItems}
          activeTab={activeTab}
          onTabChange={onTabChange}
        />

        <main className="flex-1 p-3 sm:p-6 overflow-x-hidden">
          {renderTabContent()}
          <AppFooter />
        </main>
      </div>

      {/* Modals */}
      <BundleBuilder
        services={masterServices}
        isOpen={showBundleBuilder}
        onClose={() => setShowBundleBuilder(false)}
        onPurchase={handlePurchase}
      />

      <ServiceCheckout
        item={checkoutItem}
        isOpen={showCheckout}
        onClose={handleCloseCheckout}
        onSubmit={handleSubmitOrder}
      />

      {/* AI Assistant */}
      <FloatingAIButton />
    </div>
  );
}
