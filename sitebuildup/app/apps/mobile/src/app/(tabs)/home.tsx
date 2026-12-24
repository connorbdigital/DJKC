// @ts-nocheck
import { useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Alert,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import {
  Plus,
  Calendar,
  Clock,
  TrendingUp,
  FileText,
  MessageSquare,
  CheckCircle,
  AlertCircle,
  Users,
  Briefcase,
} from "lucide-react-native";
import useUser from "@/utils/auth/useUser";
import { useAuth } from "@/utils/auth/useAuth";
import FloatingAIButton from "@/components/ai/FloatingAIButton";

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { data: user, loading: userLoading } = useUser();
  const { signIn, isAuthenticated, isReady } = useAuth();
  const [refreshing, setRefreshing] = useState(false);

  // Fetch dashboard data
  const {
    data: dashboardData,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["dashboard"],
    queryFn: async () => {
      const response = await fetch("/api/client-portal/projects");
      if (!response.ok) {
        throw new Error("Failed to fetch dashboard data");
      }
      return response.json();
    },
    enabled: isAuthenticated,
  });

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  // Show loading if auth isn't ready yet
  if (!isReady || userLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: "#0f0f25" }}>
        <StatusBar style="light" />
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <View
            style={{
              width: 40,
              height: 40,
              borderWidth: 3,
              borderColor: "#9333EA",
              borderTopColor: "transparent",
              borderRadius: 20,
            }}
          />
          <Text style={{ color: "#ffffff80", marginTop: 20, fontSize: 16 }}>
            Loading...
          </Text>
        </View>
      </View>
    );
  }

  // Show auth prompt if not authenticated
  if (!isAuthenticated) {
    return (
      <View style={{ flex: 1, backgroundColor: "#0f0f25" }}>
        <StatusBar style="light" />

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
          showsVerticalScrollIndicator={false}
        >
          {/* Hero Section */}
          <View
            style={{
              paddingTop: insets.top + 40,
              paddingHorizontal: 20,
              paddingBottom: 40,
              alignItems: "center",
            }}
          >
            <View
              style={{
                width: 100,
                height: 100,
                backgroundColor: "#9333EA",
                borderRadius: 50,
                justifyContent: "center",
                alignItems: "center",
                marginBottom: 24,
                shadowColor: "#9333EA",
                shadowOffset: { width: 0, height: 8 },
                shadowOpacity: 0.3,
                shadowRadius: 16,
              }}
            >
              <Briefcase size={50} color="white" />
            </View>

            <Text
              style={{
                fontSize: 32,
                fontWeight: "bold",
                color: "white",
                textAlign: "center",
                marginBottom: 12,
                lineHeight: 38,
              }}
            >
              Welcome to Pro Web Services
            </Text>
            <Text
              style={{
                fontSize: 18,
                color: "#ffffff80",
                textAlign: "center",
                lineHeight: 26,
                marginBottom: 32,
                paddingHorizontal: 10,
              }}
            >
              Your all-in-one platform for web development, mobile apps, AI
              automation, and digital marketing. Manage projects, track
              progress, and collaborate with our expert team.
            </Text>

            <TouchableOpacity
              onPress={() => signIn()}
              style={{
                backgroundColor: "#9333EA",
                paddingVertical: 18,
                paddingHorizontal: 40,
                borderRadius: 16,
                width: "100%",
                alignItems: "center",
                shadowColor: "#9333EA",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
              }}
            >
              <Text
                style={{
                  color: "white",
                  fontSize: 18,
                  fontWeight: "600",
                }}
              >
                Sign In to Get Started
              </Text>
            </TouchableOpacity>
          </View>

          {/* Features Preview */}
          <View style={{ paddingHorizontal: 20, marginBottom: 40 }}>
            <Text
              style={{
                fontSize: 24,
                fontWeight: "bold",
                color: "white",
                textAlign: "center",
                marginBottom: 8,
              }}
            >
              Powerful Features at Your Fingertips
            </Text>
            <Text
              style={{
                fontSize: 16,
                color: "#ffffff70",
                textAlign: "center",
                marginBottom: 32,
              }}
            >
              Everything you need to bring your digital vision to life
            </Text>

            {/* Feature Cards */}
            <View style={{ gap: 16 }}>
              {/* Projects Feature */}
              <View
                style={{
                  backgroundColor: "#ffffff10",
                  borderRadius: 20,
                  padding: 24,
                  borderWidth: 1,
                  borderColor: "#ffffff20",
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    marginBottom: 16,
                  }}
                >
                  <View
                    style={{
                      width: 48,
                      height: 48,
                      backgroundColor: "#9333EA",
                      borderRadius: 12,
                      justifyContent: "center",
                      alignItems: "center",
                      marginRight: 16,
                    }}
                  >
                    <Briefcase size={24} color="white" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        fontSize: 20,
                        fontWeight: "600",
                        color: "white",
                        marginBottom: 4,
                      }}
                    >
                      Project Dashboard
                    </Text>
                    <Text
                      style={{
                        fontSize: 14,
                        color: "#ffffff80",
                      }}
                    >
                      Track active and completed projects
                    </Text>
                  </View>
                </View>

                {/* Sample Project Card */}
                <View
                  style={{
                    backgroundColor: "#ffffff08",
                    borderRadius: 12,
                    padding: 16,
                    borderWidth: 1,
                    borderColor: "#ffffff10",
                  }}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: 8,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 16,
                        fontWeight: "600",
                        color: "white",
                      }}
                    >
                      E-commerce Website
                    </Text>
                    <View
                      style={{
                        backgroundColor: "#059669",
                        paddingHorizontal: 8,
                        paddingVertical: 4,
                        borderRadius: 6,
                      }}
                    >
                      <Text
                        style={{
                          color: "white",
                          fontSize: 10,
                          fontWeight: "500",
                        }}
                      >
                        Active
                      </Text>
                    </View>
                  </View>
                  <Text
                    style={{
                      color: "#ffffff60",
                      fontSize: 12,
                      marginBottom: 12,
                    }}
                  >
                    Custom online store with payment integration
                  </Text>
                  <View style={{ flexDirection: "row", alignItems: "center" }}>
                    <Calendar size={12} color="#9333EA" />
                    <Text
                      style={{
                        color: "#ffffff40",
                        fontSize: 11,
                        marginLeft: 4,
                      }}
                    >
                      Started 2 weeks ago
                    </Text>
                  </View>
                </View>
              </View>

              {/* Messages Feature */}
              <View
                style={{
                  backgroundColor: "#ffffff10",
                  borderRadius: 20,
                  padding: 24,
                  borderWidth: 1,
                  borderColor: "#ffffff20",
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    marginBottom: 16,
                  }}
                >
                  <View
                    style={{
                      width: 48,
                      height: 48,
                      backgroundColor: "#4F46E5",
                      borderRadius: 12,
                      justifyContent: "center",
                      alignItems: "center",
                      marginRight: 16,
                    }}
                  >
                    <MessageSquare size={24} color="white" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        fontSize: 20,
                        fontWeight: "600",
                        color: "white",
                        marginBottom: 4,
                      }}
                    >
                      Team Communication
                    </Text>
                    <Text
                      style={{
                        fontSize: 14,
                        color: "#ffffff80",
                      }}
                    >
                      Direct chat with your development team
                    </Text>
                  </View>
                </View>

                {/* Sample Message */}
                <View
                  style={{
                    backgroundColor: "#ffffff08",
                    borderRadius: 12,
                    padding: 16,
                    borderWidth: 1,
                    borderColor: "#ffffff10",
                  }}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      marginBottom: 8,
                    }}
                  >
                    <View
                      style={{
                        width: 24,
                        height: 24,
                        backgroundColor: "#10B981",
                        borderRadius: 12,
                        marginRight: 8,
                      }}
                    />
                    <Text
                      style={{
                        fontSize: 14,
                        fontWeight: "500",
                        color: "white",
                      }}
                    >
                      Development Team
                    </Text>
                  </View>
                  <Text
                    style={{
                      color: "#ffffff80",
                      fontSize: 14,
                      lineHeight: 20,
                    }}
                  >
                    "The homepage design is ready for review. We've implemented
                    the responsive layout you requested."
                  </Text>
                </View>
              </View>

              {/* Files Feature */}
              <View
                style={{
                  backgroundColor: "#ffffff10",
                  borderRadius: 20,
                  padding: 24,
                  borderWidth: 1,
                  borderColor: "#ffffff20",
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    marginBottom: 16,
                  }}
                >
                  <View
                    style={{
                      width: 48,
                      height: 48,
                      backgroundColor: "#059669",
                      borderRadius: 12,
                      justifyContent: "center",
                      alignItems: "center",
                      marginRight: 16,
                    }}
                  >
                    <FileText size={24} color="white" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        fontSize: 20,
                        fontWeight: "600",
                        color: "white",
                        marginBottom: 4,
                      }}
                    >
                      File Management
                    </Text>
                    <Text
                      style={{
                        fontSize: 14,
                        color: "#ffffff80",
                      }}
                    >
                      Upload and share project files securely
                    </Text>
                  </View>
                </View>

                {/* Sample Files */}
                <View style={{ gap: 8 }}>
                  {[
                    { name: "Design_Mockups.pdf", size: "2.4 MB" },
                    { name: "Brand_Guidelines.ai", size: "5.8 MB" },
                  ].map((file, index) => (
                    <View
                      key={index}
                      style={{
                        backgroundColor: "#ffffff08",
                        borderRadius: 8,
                        padding: 12,
                        flexDirection: "row",
                        alignItems: "center",
                        borderWidth: 1,
                        borderColor: "#ffffff10",
                      }}
                    >
                      <FileText size={16} color="#9333EA" />
                      <View style={{ flex: 1, marginLeft: 12 }}>
                        <Text
                          style={{
                            color: "white",
                            fontSize: 13,
                            fontWeight: "500",
                          }}
                        >
                          {file.name}
                        </Text>
                        <Text
                          style={{
                            color: "#ffffff60",
                            fontSize: 11,
                          }}
                        >
                          {file.size}
                        </Text>
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            </View>
          </View>

          {/* Bottom CTA */}
          <View style={{ paddingHorizontal: 20, marginBottom: 20 }}>
            <View
              style={{
                backgroundColor: "#9333EA20",
                borderRadius: 20,
                padding: 24,
                alignItems: "center",
                borderWidth: 1,
                borderColor: "#9333EA40",
              }}
            >
              <Text
                style={{
                  fontSize: 20,
                  fontWeight: "600",
                  color: "white",
                  textAlign: "center",
                  marginBottom: 12,
                }}
              >
                Ready to Transform Your Business?
              </Text>
              <Text
                style={{
                  fontSize: 16,
                  color: "#ffffff80",
                  textAlign: "center",
                  marginBottom: 24,
                  lineHeight: 22,
                }}
              >
                Sign in now to access your personalized project dashboard,
                communicate with our expert team, and watch your ideas come to
                life.
              </Text>

              <TouchableOpacity
                onPress={() => signIn()}
                style={{
                  backgroundColor: "#9333EA",
                  paddingVertical: 16,
                  paddingHorizontal: 32,
                  borderRadius: 12,
                  width: "100%",
                  alignItems: "center",
                }}
              >
                <Text
                  style={{
                    color: "white",
                    fontSize: 18,
                    fontWeight: "600",
                  }}
                >
                  Get Started Now
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>

        {/* Add Floating AI Button */}
        <FloatingAIButton />
      </View>
    );
  }

  const projects = dashboardData?.projects || [];
  const activeProjects = projects.filter((p) => p.status === "active");
  const completedProjects = projects.filter((p) => p.status === "completed");

  return (
    <View style={{ flex: 1, backgroundColor: "#0f0f25" }}>
      <StatusBar style="light" />

      {/* Header */}
      <View
        style={{
          paddingTop: insets.top + 20,
          paddingHorizontal: 20,
          paddingBottom: 20,
          backgroundColor: "#1a1a3e",
        }}
      >
        <Text
          style={{
            fontSize: 28,
            fontWeight: "bold",
            color: "white",
            marginBottom: 8,
          }}
        >
          Welcome back!
        </Text>
        <Text
          style={{
            fontSize: 16,
            color: "#ffffff80",
          }}
        >
          {user?.name || "Client"}
        </Text>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#9333EA"
            colors={["#9333EA"]}
          />
        }
      >
        {/* Quick Stats */}
        <View style={{ paddingHorizontal: 20, marginBottom: 24 }}>
          <Text
            style={{
              fontSize: 20,
              fontWeight: "600",
              color: "white",
              marginBottom: 16,
            }}
          >
            Quick Overview
          </Text>

          <View
            style={{
              flexDirection: "row",
              gap: 12,
            }}
          >
            <View
              style={{
                flex: 1,
                backgroundColor: "#ffffff10",
                borderRadius: 16,
                padding: 16,
                borderWidth: 1,
                borderColor: "#ffffff20",
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  marginBottom: 8,
                }}
              >
                <Briefcase size={20} color="#9333EA" />
                <Text
                  style={{
                    color: "#ffffff80",
                    fontSize: 14,
                    marginLeft: 8,
                  }}
                >
                  Active Projects
                </Text>
              </View>
              <Text
                style={{
                  fontSize: 24,
                  fontWeight: "bold",
                  color: "white",
                }}
              >
                {activeProjects.length}
              </Text>
            </View>

            <View
              style={{
                flex: 1,
                backgroundColor: "#ffffff10",
                borderRadius: 16,
                padding: 16,
                borderWidth: 1,
                borderColor: "#ffffff20",
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  marginBottom: 8,
                }}
              >
                <CheckCircle size={20} color="#10B981" />
                <Text
                  style={{
                    color: "#ffffff80",
                    fontSize: 14,
                    marginLeft: 8,
                  }}
                >
                  Completed
                </Text>
              </View>
              <Text
                style={{
                  fontSize: 24,
                  fontWeight: "bold",
                  color: "white",
                }}
              >
                {completedProjects.length}
              </Text>
            </View>
          </View>
        </View>

        {/* Recent Projects */}
        <View style={{ paddingHorizontal: 20, marginBottom: 24 }}>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 16,
            }}
          >
            <Text
              style={{
                fontSize: 20,
                fontWeight: "600",
                color: "white",
              }}
            >
              Recent Projects
            </Text>
            <TouchableOpacity
              onPress={() => {
                Alert.alert("Navigate", "Would navigate to Projects tab");
              }}
            >
              <Text
                style={{
                  color: "#9333EA",
                  fontSize: 16,
                  fontWeight: "500",
                }}
              >
                View All
              </Text>
            </TouchableOpacity>
          </View>

          {projects.slice(0, 3).map((project) => (
            <TouchableOpacity
              key={project.id}
              style={{
                backgroundColor: "#ffffff10",
                borderRadius: 16,
                padding: 16,
                marginBottom: 12,
                borderWidth: 1,
                borderColor: "#ffffff20",
              }}
              onPress={() => {
                Alert.alert("Project", `View ${project.name} details`);
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  marginBottom: 8,
                }}
              >
                <Text
                  style={{
                    fontSize: 18,
                    fontWeight: "600",
                    color: "white",
                    flex: 1,
                  }}
                >
                  {project.name}
                </Text>
                <View
                  style={{
                    backgroundColor:
                      project.status === "active" ? "#059669" : "#6B7280",
                    paddingHorizontal: 8,
                    paddingVertical: 4,
                    borderRadius: 8,
                  }}
                >
                  <Text
                    style={{
                      color: "white",
                      fontSize: 12,
                      fontWeight: "500",
                    }}
                  >
                    {project.status === "active" ? "Active" : "Completed"}
                  </Text>
                </View>
              </View>

              {project.description && (
                <Text
                  style={{
                    color: "#ffffff80",
                    fontSize: 14,
                    marginBottom: 12,
                    lineHeight: 20,
                  }}
                >
                  {project.description}
                </Text>
              )}

              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <Calendar size={16} color="#9333EA" />
                  <Text
                    style={{
                      color: "#ffffff60",
                      fontSize: 12,
                      marginLeft: 4,
                    }}
                  >
                    {project.created_at
                      ? new Date(project.created_at).toLocaleDateString()
                      : "Recent"}
                  </Text>
                </View>

                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <Users size={16} color="#9333EA" />
                  <Text
                    style={{
                      color: "#ffffff60",
                      fontSize: 12,
                      marginLeft: 4,
                    }}
                  >
                    Team Project
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}

          {projects.length === 0 && (
            <View
              style={{
                backgroundColor: "#ffffff10",
                borderRadius: 16,
                padding: 24,
                alignItems: "center",
                borderWidth: 1,
                borderColor: "#ffffff20",
              }}
            >
              <Briefcase size={48} color="#ffffff40" />
              <Text
                style={{
                  color: "#ffffff80",
                  fontSize: 16,
                  fontWeight: "500",
                  marginTop: 16,
                  marginBottom: 8,
                }}
              >
                No projects yet
              </Text>
              <Text
                style={{
                  color: "#ffffff60",
                  fontSize: 14,
                  textAlign: "center",
                }}
              >
                Your projects will appear here once they're created
              </Text>
            </View>
          )}
        </View>

        {/* Quick Actions */}
        <View style={{ paddingHorizontal: 20 }}>
          <Text
            style={{
              fontSize: 20,
              fontWeight: "600",
              color: "white",
              marginBottom: 16,
            }}
          >
            Quick Actions
          </Text>

          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              gap: 12,
            }}
          >
            <TouchableOpacity
              style={{
                backgroundColor: "#9333EA",
                flexDirection: "row",
                alignItems: "center",
                padding: 16,
                borderRadius: 12,
                flex: 1,
                minWidth: "45%",
              }}
              onPress={() => router.push("/(tabs)/messages")}
            >
              <MessageSquare size={20} color="white" />
              <Text
                style={{
                  color: "white",
                  fontSize: 14,
                  fontWeight: "500",
                  marginLeft: 8,
                }}
              >
                Messages
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={{
                backgroundColor: "#4F46E5",
                flexDirection: "row",
                alignItems: "center",
                padding: 16,
                borderRadius: 12,
                flex: 1,
                minWidth: "45%",
              }}
              onPress={() => router.push("/upload")}
            >
              <Plus size={20} color="white" />
              <Text
                style={{
                  color: "white",
                  fontSize: 14,
                  fontWeight: "500",
                  marginLeft: 8,
                }}
              >
                Upload Files
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
