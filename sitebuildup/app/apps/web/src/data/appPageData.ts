// @ts-nocheck
import {
  Home,
  BarChart3,
  Settings,
  Users,
  FileText,
  Brain,
  Plus,
  Calendar,
  TrendingUp,
  Activity,
  Shield,
  Globe,
  ShoppingCart,
  Palette,
  Smartphone,
} from "lucide-react";

export const sidebarItems = [
  { id: "dashboard", label: "Dashboard", icon: Home },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "projects", label: "Projects", icon: FileText },
  { id: "services", label: "Services", icon: ShoppingCart },
  { id: "team", label: "Team", icon: Users },
  { id: "ai-tools", label: "AI Tools", icon: Brain },
  { id: "settings", label: "Settings", icon: Settings },
];

export const quickActions = [
  {
    title: "Browse Services",
    description: "View all digital services & pricing",
    icon: ShoppingCart,
    color: "from-[#9333EA] to-[#4F46E5]",
    action: "services",
  },
  {
    title: "Bundle Builder",
    description: "Create custom service bundles",
    icon: Plus,
    color: "from-[#06B6D4] to-[#3B82F6]",
    action: "bundle-builder",
  },
  {
    title: "AI Assistant",
    description: "Get help with your projects",
    icon: Brain,
    color: "from-[#10B981] to-[#059669]",
    action: "ai-chat",
  },
  {
    title: "Schedule Consultation",
    description: "Book a free strategy session",
    icon: Calendar,
    color: "from-[#F59E0B] to-[#D97706]",
    action: "consultation",
  },
];

export const recentActivity = [
  {
    action: "Project 'EcoCommerce' deployed",
    time: "2 hours ago",
    status: "success",
  },
  {
    action: "AI optimization completed",
    time: "4 hours ago",
    status: "success",
  },
  {
    action: "Security scan initiated",
    time: "6 hours ago",
    status: "warning",
  },
  { action: "New team member added", time: "1 day ago", status: "info" },
];

export const stats = [
  { label: "Active Projects", value: "12", change: "+3", icon: FileText },
  { label: "Performance Score", value: "94%", change: "+2%", icon: Activity },
  { label: "Security Rating", value: "A+", change: "↑", icon: Shield },
  { label: "Global Reach", value: "47", change: "+12", icon: Globe },
];
