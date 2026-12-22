// @ts-nocheck
import {
  Users,
  CheckCircle,
  FolderOpen,
  Activity,
  BarChart3,
  FileText,
} from "lucide-react";

export default function UnauthenticatedTeamsPage() {
  return (
    <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30] pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="text-center mb-16">
          <div className="inline-flex items-center space-x-2 bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 border border-[#9333EA]/30 rounded-full px-4 py-2 mb-6">
            <Users size={16} className="text-[#9333EA]" />
            <span className="text-white/80 text-sm">
              Team Collaboration Platform
            </span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6">
            Your Project
            <span className="block bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
              Command Center
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-white/80 max-w-3xl mx-auto mb-8">
            Manage teams, track projects, and collaborate seamlessly with
            powerful tools designed for modern businesses.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <a
              href="/account/signin"
              className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-8 py-4 rounded-xl font-semibold text-lg hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200 transform hover:scale-105 shadow-lg"
            >
              Access Your Dashboard
            </a>
            <a
              href="/book-consultation"
              className="backdrop-blur-xl bg-white/10 border border-white/20 text-white px-8 py-4 rounded-xl font-semibold text-lg hover:bg-white/20 transition-all duration-200"
            >
              Schedule Demo
            </a>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-8 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="text-2xl sm:text-3xl font-bold text-white mb-1">
                500+
              </div>
              <div className="text-white/60 text-sm">Teams Active</div>
            </div>
            <div className="text-center">
              <div className="text-2xl sm:text-3xl font-bold text-white mb-1">
                2,000+
              </div>
              <div className="text-white/60 text-sm">Projects Managed</div>
            </div>
            <div className="text-center">
              <div className="text-2xl sm:text-3xl font-bold text-white mb-1">
                98%
              </div>
              <div className="text-white/60 text-sm">Client Satisfaction</div>
            </div>
            <div className="text-center">
              <div className="text-2xl sm:text-3xl font-bold text-white mb-1">
                24/7
              </div>
              <div className="text-white/60 text-sm">Support</div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 mb-16">
          <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-12 h-12 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-xl flex items-center justify-center">
                <Users size={24} className="text-white" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-white">
                  Team Management
                </h3>
                <p className="text-white/60">Organize and manage your teams</p>
              </div>
            </div>
            <div className="space-y-3">
              <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-linear-to-r from-[#10B981] to-[#059669] rounded-full flex items-center justify-center">
                      <span className="text-white text-sm font-semibold">
                        D
                      </span>
                    </div>
                    <div>
                      <span className="text-white font-medium">
                        Development Team
                      </span>
                      <div className="text-white/60 text-sm">
                        8 members • 12 active projects
                      </div>
                    </div>
                  </div>
                  <div
                    className="w-4 h-4 bg-yellow-400 rounded-full"
                    title="Team Owner"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-green-300 text-sm">Active</span>
                  <span className="text-white/60 text-sm">
                    Professional Plan
                  </span>
                </div>
              </div>
              <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-linear-to-r from-[#3B82F6] to-[#1D4ED8] rounded-full flex items-center justify-center">
                      <span className="text-white text-sm font-semibold">
                        M
                      </span>
                    </div>
                    <div>
                      <span className="text-white font-medium">
                        Marketing Team
                      </span>
                      <div className="text-white/60 text-sm">
                        5 members • 6 active projects
                      </div>
                    </div>
                  </div>
                  <div
                    className="w-4 h-4 bg-gray-400 rounded-full"
                    title="Team Member"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-green-300 text-sm">Active</span>
                  <span className="text-white/60 text-sm">Starter Plan</span>
                </div>
              </div>
            </div>
          </div>

          <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-12 h-12 bg-linear-to-r from-[#4F46E5] to-[#9333EA] rounded-xl flex items-center justify-center">
                <FolderOpen size={24} className="text-white" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-white">
                  Project Dashboard
                </h3>
                <p className="text-white/60">
                  Track project progress and tasks
                </p>
              </div>
            </div>

            <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-lg p-4 mb-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-white font-semibold">
                  E-commerce Platform Redesign
                </span>
                <span className="bg-green-500/20 text-green-300 px-2 py-1 rounded-sm text-xs">
                  Active
                </span>
              </div>
              <p className="text-white/60 text-sm mb-4">
                Complete overhaul of the existing e-commerce platform with
                modern UI/UX
              </p>
              <div className="grid grid-cols-4 gap-4 mb-4">
                <div className="text-center">
                  <div className="text-lg font-bold text-white">18</div>
                  <div className="text-white/60 text-xs">Total Tasks</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-green-400">12</div>
                  <div className="text-white/60 text-xs">Completed</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-orange-400">4</div>
                  <div className="text-white/60 text-xs">In Progress</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-[#9333EA]">67%</div>
                  <div className="text-white/60 text-xs">Complete</div>
                </div>
              </div>

              <div className="w-full bg-white/10 rounded-full h-2 mb-2">
                <div
                  className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] h-2 rounded-full"
                  style={{ width: "67%" }}
                ></div>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-white/60">Due: Dec 15, 2024</span>
                <span className="text-orange-400 font-medium">
                  High Priority
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="text-center backdrop-blur-xl bg-white/5 rounded-lg p-3">
                <div className="text-lg font-bold text-white">$45K</div>
                <div className="text-white/60 text-xs">Project Budget</div>
              </div>
              <div className="text-center backdrop-blur-xl bg-white/5 rounded-lg p-3">
                <div className="text-lg font-bold text-white">6</div>
                <div className="text-white/60 text-xs">Team Members</div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-16">
          <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-linear-to-r from-[#059669] to-[#10B981] rounded-lg flex items-center justify-center">
                <Activity size={20} className="text-white" />
              </div>
              <h3 className="text-lg font-semibold text-white">
                Real-time Updates
              </h3>
            </div>
            <p className="text-white/60 text-sm mb-4">
              Stay informed with instant notifications and live activity feeds
            </p>

            <div className="space-y-2">
              <div className="flex items-center space-x-2 text-sm">
                <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                <span className="text-white/80">
                  Sarah completed "UI Design Review"
                </span>
              </div>
              <div className="flex items-center space-x-2 text-sm">
                <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                <span className="text-white/80">
                  New task assigned to Development
                </span>
              </div>
              <div className="flex items-center space-x-2 text-sm">
                <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                <span className="text-white/80">
                  Budget updated for Q4 projects
                </span>
              </div>
            </div>
          </div>

          <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-linear-to-r from-[#F59E0B] to-[#D97706] rounded-lg flex items-center justify-center">
                <BarChart3 size={20} className="text-white" />
              </div>
              <h3 className="text-lg font-semibold text-white">
                Analytics Dashboard
              </h3>
            </div>
            <p className="text-white/60 text-sm mb-4">
              Get insights into team performance and project metrics
            </p>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-white/70 text-sm">
                  Team Productivity
                </span>
                <span className="text-green-400 font-semibold">+23%</span>
              </div>
              <div className="w-full bg-white/10 rounded-full h-2">
                <div
                  className="bg-linear-to-r from-[#F59E0B] to-[#D97706] h-2 rounded-full"
                  style={{ width: "78%" }}
                ></div>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-white/60">This Month</span>
                <span className="text-white/60">78% vs target</span>
              </div>
            </div>
          </div>

          <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-linear-to-r from-[#8B5CF6] to-[#7C3AED] rounded-lg flex items-center justify-center">
                <FileText size={20} className="text-white" />
              </div>
              <h3 className="text-lg font-semibold text-white">
                File Management
              </h3>
            </div>
            <p className="text-white/60 text-sm mb-4">
              Secure file sharing and version control for all team assets
            </p>

            <div className="space-y-2">
              <div className="flex items-center space-x-2 backdrop-blur-xl bg-white/5 rounded-sm p-2">
                <FileText size={14} className="text-[#9333EA]" />
                <div className="flex-1">
                  <div className="text-white text-sm">Project_Brief_v3.pdf</div>
                  <div className="text-white/60 text-xs">
                    2.4 MB • Updated 2h ago
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-2 backdrop-blur-xl bg-white/5 rounded-sm p-2">
                <FileText size={14} className="text-[#4F46E5]" />
                <div className="flex-1">
                  <div className="text-white text-sm">Design_System.sketch</div>
                  <div className="text-white/60 text-xs">
                    18.7 MB • Updated 1d ago
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to Transform Your
            <span className="block bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
              Team Collaboration?
            </span>
          </h2>
          <p className="text-lg text-white/80 mb-8 max-w-2xl mx-auto">
            Join thousands of teams who have streamlined their workflow and
            increased productivity with our platform.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
            <a
              href="/account/signin"
              className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-8 py-4 rounded-xl font-semibold text-lg hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200 transform hover:scale-105"
            >
              Sign In to Dashboard
            </a>
            <a
              href="/account/signup"
              className="backdrop-blur-xl bg-white/10 border border-white/20 text-white px-8 py-4 rounded-xl font-semibold text-lg hover:bg-white/20 transition-all duration-200"
            >
              Create Free Account
            </a>
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <div className="flex items-center space-x-3">
              <CheckCircle
                size={20}
                className="text-green-400 shrink-0"
              />
              <span className="text-white/80">Unlimited projects & teams</span>
            </div>
            <div className="flex items-center space-x-3">
              <CheckCircle
                size={20}
                className="text-green-400 shrink-0"
              />
              <span className="text-white/80">
                Real-time collaboration tools
              </span>
            </div>
            <div className="flex items-center space-x-3">
              <CheckCircle
                size={20}
                className="text-green-400 shrink-0"
              />
              <span className="text-white/80">
                Advanced analytics & reporting
              </span>
            </div>
            <div className="flex items-center space-x-3">
              <CheckCircle
                size={20}
                className="text-green-400 shrink-0"
              />
              <span className="text-white/80">Secure file management</span>
            </div>
            <div className="flex items-center space-x-3">
              <CheckCircle
                size={20}
                className="text-green-400 shrink-0"
              />
              <span className="text-white/80">Mobile & desktop apps</span>
            </div>
            <div className="flex items-center space-x-3">
              <CheckCircle
                size={20}
                className="text-green-400 shrink-0"
              />
              <span className="text-white/80">24/7 customer support</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
