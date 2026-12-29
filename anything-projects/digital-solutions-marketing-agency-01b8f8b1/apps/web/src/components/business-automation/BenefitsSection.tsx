// @ts-nocheck
import { benefits } from "@/app/services/business-automation/data";

export default function BenefitsSection() {
  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 relative">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-5xl font-bold text-white mb-6">
            Why Choose
            <span className="block bg-linear-to-r from-indigo-400 to-blue-400 bg-clip-text text-transparent">
              Business Automation?
            </span>
          </h2>
          <p className="text-lg sm:text-xl text-white/80 max-w-3xl mx-auto">
            Transform your operations, eliminate bottlenecks, and unlock your 
            business potential with intelligent automation solutions.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {benefits.map((benefit, index) => {
            const Icon = benefit.icon;
            return (
              <div
                key={index}
                className="group backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6 hover:bg-white/20 transition-all duration-500 transform hover:scale-105 hover:shadow-2xl hover:shadow-indigo-500/10"
              >
                <div className="w-16 h-16 bg-linear-to-r from-indigo-600 to-blue-600 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                  <Icon size={32} className="text-white" />
                </div>
                
                <h3 className="text-xl font-bold text-white mb-4 group-hover:text-transparent group-hover:bg-linear-to-r group-hover:from-indigo-400 group-hover:to-blue-400 group-hover:bg-clip-text transition-all duration-300">
                  {benefit.title}
                </h3>
                
                <p className="text-white/70 leading-relaxed">
                  {benefit.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Automation ROI Calculator */}
        <div className="mt-20 backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8 lg:p-12">
          <h3 className="text-2xl sm:text-3xl font-bold text-white text-center mb-12">
            Automation ROI Calculator
          </h3>
          
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h4 className="text-xl font-semibold text-white mb-6">
                Calculate Your Potential Savings
              </h4>
              <div className="space-y-6">
                <div>
                  <label className="block text-white/80 mb-2">Number of employees</label>
                  <input 
                    type="number" 
                    className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-white/50 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                    placeholder="e.g. 25"
                  />
                </div>
                <div>
                  <label className="block text-white/80 mb-2">Hours spent on manual tasks per week (per employee)</label>
                  <input 
                    type="number" 
                    className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-white/50 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                    placeholder="e.g. 8"
                  />
                </div>
                <div>
                  <label className="block text-white/80 mb-2">Average hourly rate (£)</label>
                  <input 
                    type="number" 
                    className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-white/50 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                    placeholder="e.g. 25"
                  />
                </div>
                <button className="w-full bg-linear-to-r from-indigo-600 to-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:from-indigo-700 hover:to-blue-700 transition-all duration-200">
                  Calculate Savings
                </button>
              </div>
            </div>
            
            <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-xl p-8">
              <h4 className="text-xl font-semibold text-white mb-6">Potential Annual Savings</h4>
              <div className="space-y-4">
                <div className="flex justify-between items-center py-3 border-b border-white/10">
                  <span className="text-white/80">Time saved (70% automation)</span>
                  <span className="text-indigo-400 font-semibold">3,640 hours</span>
                </div>
                <div className="flex justify-between items-center py-3 border-b border-white/10">
                  <span className="text-white/80">Cost savings</span>
                  <span className="text-indigo-400 font-semibold">£91,000</span>
                </div>
                <div className="flex justify-between items-center py-3 border-b border-white/10">
                  <span className="text-white/80">Productivity increase</span>
                  <span className="text-indigo-400 font-semibold">£182,000</span>
                </div>
                <div className="flex justify-between items-center py-3 text-lg font-semibold">
                  <span className="text-white">Total annual benefit</span>
                  <span className="text-green-400">£273,000</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}