// @ts-nocheck
import { benefits } from "@/app/services/mobile-apps/data";

export default function BenefitsSection() {
  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 relative">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-5xl font-bold text-white mb-6">
            Why Choose
            <span className="block bg-linear-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
              Mobile Apps?
            </span>
          </h2>
          <p className="text-lg sm:text-xl text-white/80 max-w-3xl mx-auto">
            Mobile apps provide unparalleled opportunities to connect with customers, 
            drive engagement, and grow your business in the mobile-first world.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {benefits.map((benefit, index) => {
            const Icon = benefit.icon;
            return (
              <div
                key={index}
                className="group backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6 hover:bg-white/20 transition-all duration-500 transform hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/10"
              >
                <div className="w-16 h-16 bg-linear-to-r from-purple-600 to-blue-600 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                  <Icon size={32} className="text-white" />
                </div>
                
                <h3 className="text-xl font-bold text-white mb-4 group-hover:text-transparent group-hover:bg-linear-to-r group-hover:from-purple-400 group-hover:to-blue-400 group-hover:bg-clip-text transition-all duration-300">
                  {benefit.title}
                </h3>
                
                <p className="text-white/70 leading-relaxed">
                  {benefit.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Mobile Statistics */}
        <div className="mt-20 backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8 lg:p-12">
          <h3 className="text-2xl sm:text-3xl font-bold text-white text-center mb-12">
            Mobile App Market Insights
          </h3>
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-3xl sm:text-4xl font-bold bg-linear-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent mb-2">
                6.8B
              </div>
              <div className="text-white/80">Global smartphone users</div>
            </div>
            
            <div className="text-center">
              <div className="text-3xl sm:text-4xl font-bold bg-linear-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent mb-2">
                88%
              </div>
              <div className="text-white/80">Mobile time spent in apps</div>
            </div>
            
            <div className="text-center">
              <div className="text-3xl sm:text-4xl font-bold bg-linear-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent mb-2">
                3x
              </div>
              <div className="text-white/80">Higher conversion rates</div>
            </div>
            
            <div className="text-center">
              <div className="text-3xl sm:text-4xl font-bold bg-linear-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent mb-2">
                230B
              </div>
              <div className="text-white/80">App downloads annually</div>
            </div>
          </div>
        </div>

        {/* Platform Features */}
        <div className="mt-20">
          <h3 className="text-2xl sm:text-3xl font-bold text-white text-center mb-12">
            Native Platform Advantages
          </h3>
          
          <div className="grid lg:grid-cols-2 gap-12">
            <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8">
              <div className="flex items-center space-x-4 mb-6">
                <div className="w-12 h-12 bg-linear-to-r from-gray-600 to-gray-800 rounded-xl flex items-center justify-center">
                  <span className="text-white font-bold text-lg">iOS</span>
                </div>
                <h4 className="text-xl font-bold text-white">iOS App Benefits</h4>
              </div>
              
              <ul className="space-y-3 text-white/80">
                <li className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-purple-400 rounded-full mt-2 shrink-0" />
                  <span>Higher user engagement and retention rates</span>
                </li>
                <li className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-purple-400 rounded-full mt-2 shrink-0" />
                  <span>Premium user base with higher spending power</span>
                </li>
                <li className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-purple-400 rounded-full mt-2 shrink-0" />
                  <span>Seamless integration with Apple ecosystem</span>
                </li>
                <li className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-purple-400 rounded-full mt-2 shrink-0" />
                  <span>Superior security and privacy features</span>
                </li>
              </ul>
            </div>
            
            <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8">
              <div className="flex items-center space-x-4 mb-6">
                <div className="w-12 h-12 bg-linear-to-r from-green-600 to-green-800 rounded-xl flex items-center justify-center">
                  <span className="text-white font-bold text-sm">AND</span>
                </div>
                <h4 className="text-xl font-bold text-white">Android App Benefits</h4>
              </div>
              
              <ul className="space-y-3 text-white/80">
                <li className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-blue-400 rounded-full mt-2 shrink-0" />
                  <span>Larger global market share and reach</span>
                </li>
                <li className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-blue-400 rounded-full mt-2 shrink-0" />
                  <span>More customization and flexibility options</span>
                </li>
                <li className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-blue-400 rounded-full mt-2 shrink-0" />
                  <span>Easier distribution and update process</span>
                </li>
                <li className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-blue-400 rounded-full mt-2 shrink-0" />
                  <span>Cost-effective development and maintenance</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}