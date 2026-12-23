// @ts-nocheck
import { Workflow, ArrowRight, Play } from "lucide-react";

export default function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8 overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-linear-to-br from-slate-900 via-indigo-900 to-slate-900" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(99,102,241,0.3),transparent_50%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_80%,rgba(59,130,246,0.3),transparent_50%)]" />
      
      {/* Floating Elements */}
      <div className="absolute top-20 left-10 w-32 h-32 bg-indigo-500/10 rounded-full blur-xl animate-pulse" />
      <div className="absolute bottom-32 right-16 w-40 h-40 bg-blue-500/10 rounded-full blur-xl animate-pulse delay-1000" />
      
      <div className="relative z-10 max-w-7xl mx-auto text-center">
        <div className="mb-8">
          <div className="inline-flex items-center space-x-2 bg-white/10 backdrop-blur-xl border border-white/20 rounded-full px-4 py-2 text-white/80 text-sm">
            <Workflow size={16} />
            <span>Business Automation Specialists</span>
          </div>
        </div>

        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold text-white mb-6 leading-tight">
          Automate Your
          <span className="block bg-linear-to-r from-indigo-400 to-blue-400 bg-clip-text text-transparent">
            Business Processes
          </span>
          and Scale Effortlessly
        </h1>

        <p className="text-lg sm:text-xl text-white/80 mb-8 max-w-3xl mx-auto leading-relaxed">
          Transform your business with intelligent automation. From CRM systems to workflow 
          optimization, we eliminate manual tasks and boost productivity by up to 70%.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-6 mb-12">
          <button className="group bg-linear-to-r from-indigo-600 to-blue-600 text-white px-8 py-4 rounded-lg font-semibold hover:from-indigo-700 hover:to-blue-700 transition-all duration-200 flex items-center space-x-2 shadow-lg">
            <span>Start Your Automation</span>
            <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
          </button>
          
          <button className="group flex items-center space-x-2 text-white hover:text-indigo-300 transition-colors">
            <div className="w-12 h-12 bg-white/10 backdrop-blur-xl border border-white/20 rounded-full flex items-center justify-center group-hover:bg-white/20 transition-all">
              <Play size={16} className="ml-1" />
            </div>
            <span className="font-medium">See Automation in Action</span>
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 max-w-4xl mx-auto">
          <div className="text-center">
            <div className="text-2xl sm:text-3xl font-bold text-white mb-1">200+</div>
            <div className="text-white/60 text-sm">Businesses Automated</div>
          </div>
          <div className="text-center">
            <div className="text-2xl sm:text-3xl font-bold text-white mb-1">70%</div>
            <div className="text-white/60 text-sm">Average Time Saved</div>
          </div>
          <div className="text-center">
            <div className="text-2xl sm:text-3xl font-bold text-white mb-1">£2.5M</div>
            <div className="text-white/60 text-sm">Client Savings Generated</div>
          </div>
          <div className="text-center">
            <div className="text-2xl sm:text-3xl font-bold text-white mb-1">8 Weeks</div>
            <div className="text-white/60 text-sm">Average Implementation</div>
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
        <div className="w-6 h-10 border-2 border-white/30 rounded-full flex justify-center">
          <div className="w-1 h-3 bg-white/60 rounded-full mt-2 animate-pulse" />
        </div>
      </div>
    </section>
  );
}