// @ts-nocheck
import { Check, Star, ArrowRight } from "lucide-react";
import { packages } from "@/app/services/mobile-apps/data";

export default function PackagesSection() {
  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 relative">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-5xl font-bold text-white mb-6">
            Mobile App Development
            <span className="block bg-linear-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
              Packages
            </span>
          </h2>
          <p className="text-lg sm:text-xl text-white/80 max-w-3xl mx-auto">
            Choose the perfect package for your mobile app project. From simple MVP apps 
            to complex enterprise solutions, we have the right fit for your needs.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {packages.map((pkg, index) => (
            <div
              key={index}
              className={`relative backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8 transition-all duration-500 hover:bg-white/20 hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/20 ${
                pkg.popular
                  ? "ring-2 ring-purple-500/50 bg-linear-to-br from-purple-500/10 to-blue-500/10"
                  : ""
              }`}
            >
              {pkg.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <div className="bg-linear-to-r from-purple-600 to-blue-600 text-white px-4 py-2 rounded-full text-sm font-semibold flex items-center space-x-1 shadow-lg">
                    <Star size={14} className="fill-current" />
                    <span>Most Popular</span>
                  </div>
                </div>
              )}

              <div className="text-center mb-8">
                <h3 className="text-2xl font-bold text-white mb-2">{pkg.name}</h3>
                <div className="text-3xl font-bold bg-linear-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent mb-2">
                  {pkg.price}
                </div>
                <div className="text-white/60 text-sm mb-4">{pkg.setup}</div>
                <p className="text-white/80">{pkg.description}</p>
              </div>

              <div className="space-y-4 mb-8">
                {pkg.features.map((feature, featureIndex) => (
                  <div key={featureIndex} className="flex items-start space-x-3">
                    <div className="w-5 h-5 bg-linear-to-r from-purple-500 to-blue-500 rounded-full flex items-center justify-center shrink-0 mt-0.5">
                      <Check size={12} className="text-white" />
                    </div>
                    <span className="text-white/80 text-sm">{feature}</span>
                  </div>
                ))}
              </div>

              <div className="mb-8">
                <h4 className="text-white font-semibold mb-3">Ideal for:</h4>
                <div className="flex flex-wrap gap-2">
                  {pkg.ideal.map((item, itemIndex) => (
                    <span
                      key={itemIndex}
                      className="px-3 py-1 bg-white/10 backdrop-blur-xl border border-white/20 rounded-full text-white/80 text-xs"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              <button
                className={`w-full py-3 px-6 rounded-lg font-semibold transition-all duration-200 flex items-center justify-center space-x-2 ${
                  pkg.popular
                    ? "bg-linear-to-r from-purple-600 to-blue-600 text-white hover:from-purple-700 hover:to-blue-700 shadow-lg"
                    : "bg-white/10 backdrop-blur-xl border border-white/20 text-white hover:bg-white/20"
                }`}
              >
                <span>Get Started</span>
                <ArrowRight size={16} />
              </button>
            </div>
          ))}
        </div>

        {/* Additional Information */}
        <div className="mt-16 grid md:grid-cols-2 gap-8">
          <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8">
            <h3 className="text-xl font-bold text-white mb-6">What's Included in All Packages</h3>
            <div className="space-y-3">
              {[
                "Free consultation and project planning",
                "Professional UI/UX design",
                "Quality assurance and testing",
                "App Store submission assistance",
                "Source code ownership",
                "Post-launch support period",
              ].map((item, index) => (
                <div key={index} className="flex items-start space-x-3">
                  <Check size={16} className="text-green-400 mt-1 shrink-0" />
                  <span className="text-white/80">{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8">
            <h3 className="text-xl font-bold text-white mb-6">Additional Services</h3>
            <div className="space-y-4">
              {[
                { service: "App maintenance (monthly)", price: "From £299/month" },
                { service: "Feature updates and enhancements", price: "From £495" },
                { service: "Analytics and monitoring setup", price: "From £395" },
                { service: "App Store optimization (ASO)", price: "From £595" },
                { service: "User onboarding and tutorials", price: "From £795" },
                { service: "Advanced integrations", price: "Custom quote" },
              ].map((item, index) => (
                <div key={index} className="flex justify-between items-center">
                  <span className="text-white/80">{item.service}</span>
                  <span className="text-purple-400 font-semibold text-sm">{item.price}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Custom Quote CTA */}
        <div className="mt-16 text-center">
          <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8 lg:p-12 max-w-4xl mx-auto">
            <h3 className="text-2xl sm:text-3xl font-bold text-white mb-4">
              Need Something Custom?
            </h3>
            <p className="text-white/80 mb-8 max-w-2xl mx-auto">
              Have specific requirements or a unique app idea? We offer custom development 
              packages tailored to your exact needs and budget.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-6">
              <button className="bg-linear-to-r from-purple-600 to-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-blue-700 transition-all duration-200">
                Get Custom Quote
              </button>
              <button className="text-white hover:text-purple-300 transition-colors font-medium">
                Schedule Free Consultation
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}