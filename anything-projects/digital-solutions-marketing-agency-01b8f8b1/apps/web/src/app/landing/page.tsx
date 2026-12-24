// @ts-nocheck
'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  MessageCircle, 
  ArrowRight, 
  CheckCircle, 
  Star, 
  Clock, 
  Users, 
  Zap,
  Shield,
  Award,
  Phone,
  Calendar,
  ChevronDown,
  PlayCircle,
  Quote
} from 'lucide-react';

export default function HighConvertingLanding() {
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedProblem, setSelectedProblem] = useState('');
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [visitorCount, setVisitorCount] = useState(847);

  // Simulate real-time visitor count
  useEffect(() => {
    const interval = setInterval(() => {
      setVisitorCount(prev => prev + Math.floor(Math.random() * 3));
    }, 8000);
    return () => clearInterval(interval);
  }, []);

  const problemOptions = [
    {
      id: 'traffic',
      title: "I'm not getting enough website traffic",
      subtitle: "SEO & Marketing Solutions",
      icon: "📈",
      solution: "Our proven SEO strategies have increased client traffic by 340% on average"
    },
    {
      id: 'converts',
      title: "My website doesn't convert visitors",
      subtitle: "Conversion Optimization",
      icon: "🎯",
      solution: "We'll redesign your site with conversion psychology to turn visitors into customers"
    },
    {
      id: 'outdated',
      title: "My website looks outdated and unprofessional",
      subtitle: "Modern Web Design",
      icon: "✨",
      solution: "Get a stunning, modern website that builds trust and credibility instantly"
    },
    {
      id: 'manual',
      title: "I'm spending too much time on manual tasks",
      subtitle: "Business Automation",
      icon: "⚡",
      solution: "Automate repetitive tasks and save 20+ hours per week with our AI solutions"
    }
  ];

  const conversationSteps = [
    {
      question: "What's your biggest business challenge right now?",
      options: problemOptions
    },
    {
      question: "How much revenue are you losing because of this?",
      type: "revenue-impact"
    },
    {
      question: "When do you need this solved?",
      type: "urgency"
    }
  ];

  const testimonials = [
    {
      name: "Sarah Mitchell",
      company: "TechStart Solutions",
      result: "+340% qualified leads",
      quote: "We went from 12 leads per month to over 50. The ROI has been incredible.",
      avatar: "https://images.unsplash.com/photo-1494790108755-2616b612b547?w=100&h=100&fit=crop&crop=face&q=80"
    },
    {
      name: "James Parker",
      company: "Green Garden Centre",
      result: "+120% revenue growth",
      quote: "The new website and automation saved our business during lockdown.",
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face&q=80"
    },
    {
      name: "Lisa Morgan",
      company: "Morgan Consulting",
      result: "+85% conversion rate",
      quote: "Professional, fast delivery, and the results speak for themselves.",
      avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face&q=80"
    }
  ];

  const trustIndicators = [
    { icon: Award, text: "500+ Successful Projects" },
    { icon: Star, text: "4.9/5 Client Rating" },
    { icon: Shield, text: "Money-Back Guarantee" },
    { icon: Clock, text: "48hr Response Time" }
  ];

  return (
    <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30]">
      {/* Urgency Bar */}
      <div className="bg-linear-to-r from-red-600 to-orange-600 text-white py-2 px-4 text-center text-sm font-medium">
        🔥 Limited Time: Free Strategy Session Worth £497 - Only {visitorCount} people have seen this today
      </div>

      {/* Hero Section - Conversation Starter */}
      <section className="pt-20 pb-12 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex items-center justify-center mb-6">
              <MessageCircle className="w-8 h-8 text-[#9333EA] mr-3" />
              <span className="bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 border border-[#9333EA]/30 rounded-full px-4 py-2 text-white/80 text-sm">
                Let's have a quick conversation...
              </span>
            </div>

            <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight">
              What if I could solve your
              <span className="block bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
                biggest business problem
              </span>
              in the next 30 days?
            </h1>

            <p className="text-xl md:text-2xl text-white/80 mb-8 max-w-3xl mx-auto leading-relaxed">
              I know you're here because something isn't working. Maybe your website isn't converting, 
              you're not getting enough leads, or you're drowning in manual work.
            </p>

            <p className="text-lg text-white/70 mb-12">
              Let me guess what brought you here today...
            </p>
          </motion.div>

          {/* Problem Selection */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="grid md:grid-cols-2 gap-4 mb-12"
          >
            {problemOptions.map((problem, index) => (
              <motion.button
                key={problem.id}
                onClick={() => setSelectedProblem(problem.id)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`p-6 rounded-xl border-2 transition-all duration-300 text-left ${
                  selectedProblem === problem.id
                    ? 'bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 border-[#9333EA] shadow-lg shadow-[#9333EA]/20'
                    : 'bg-white/5 border-white/20 hover:border-white/40 hover:bg-white/10'
                }`}
              >
                <div className="flex items-start space-x-4">
                  <span className="text-3xl">{problem.icon}</span>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-white mb-2">
                      {problem.title}
                    </h3>
                    <p className="text-[#9333EA] text-sm font-medium mb-2">
                      {problem.subtitle}
                    </p>
                    {selectedProblem === problem.id && (
                      <motion.p
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="text-white/70 text-sm"
                      >
                        {problem.solution}
                      </motion.p>
                    )}
                  </div>
                  {selectedProblem === problem.id && (
                    <CheckCircle className="w-6 h-6 text-[#9333EA] mt-1" />
                  )}
                </div>
              </motion.button>
            ))}
          </motion.div>

          {/* Next Step CTA */}
          <AnimatePresence>
            {selectedProblem && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8 mb-12"
              >
                <h3 className="text-2xl font-bold text-white mb-4">
                  I can help you solve this. Here's how...
                </h3>
                <p className="text-white/80 mb-6">
                  {problemOptions.find(p => p.id === selectedProblem)?.solution}
                </p>
                <button
                  onClick={() => document.querySelector('#consultation').scrollIntoView({ behavior: 'smooth' })}
                  className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-8 py-4 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200 flex items-center space-x-2 mx-auto group"
                >
                  <span>Show Me The Solution</span>
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Social Proof Video */}
      <section className="py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Don't just take my word for it...
            </h2>
            <p className="text-xl text-white/80">
              See what happened when I solved these exact problems for other businesses
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mb-12">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6"
              >
                <div className="flex items-center space-x-4 mb-4">
                  <img 
                    src={testimonial.avatar} 
                    alt={testimonial.name}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  <div>
                    <h4 className="text-white font-semibold">{testimonial.name}</h4>
                    <p className="text-white/60 text-sm">{testimonial.company}</p>
                  </div>
                </div>
                
                <div className="bg-linear-to-r from-green-500/20 to-emerald-500/20 border border-green-500/30 rounded-lg p-3 mb-4">
                  <p className="text-green-400 font-bold text-lg">{testimonial.result}</p>
                </div>
                
                <blockquote className="text-white/80 italic">
                  "{testimonial.quote}"
                </blockquote>
                
                <div className="flex text-yellow-400 mt-3">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Video Testimonial */}
          <div className="relative max-w-3xl mx-auto">
            <div className="relative bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 rounded-2xl p-8 border border-[#9333EA]/30">
              <div className="aspect-video bg-black/50 rounded-xl flex items-center justify-center relative overflow-hidden">
                <img 
                  src="https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=800&h=450&fit=crop&q=80"
                  alt="Client Success Story"
                  className="absolute inset-0 w-full h-full object-cover opacity-70"
                />
                <button
                  onClick={() => setShowVideoModal(true)}
                  className="relative z-10 bg-white/20 backdrop-blur-xs rounded-full p-6 hover:bg-white/30 transition-all duration-200 group"
                >
                  <PlayCircle className="w-12 h-12 text-white group-hover:scale-110 transition-transform" />
                </button>
              </div>
              <div className="text-center mt-6">
                <p className="text-white/80 mb-2">
                  "Watch how we transformed Sarah's business in just 6 weeks"
                </p>
                <p className="text-[#9333EA] font-semibold">Case Study: £2.3M Revenue Increase</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Objection Handling */}
      <section className="py-16 px-4">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-white text-center mb-12">
            "But wait... I've heard this before"
          </h2>

          <div className="space-y-8">
            <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8">
              <h3 className="text-xl font-bold text-white mb-4 flex items-center">
                <Quote className="w-6 h-6 text-[#9333EA] mr-3" />
                "I've tried other agencies and been disappointed"
              </h3>
              <p className="text-white/80 mb-4">
                I get it. 73% of my clients have been burned by other agencies before. That's why I offer:
              </p>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="flex items-center space-x-3">
                  <CheckCircle className="w-5 h-5 text-green-400" />
                  <span className="text-white/80">30-day money-back guarantee</span>
                </div>
                <div className="flex items-center space-x-3">
                  <CheckCircle className="w-5 h-5 text-green-400" />
                  <span className="text-white/80">Weekly progress reports</span>
                </div>
                <div className="flex items-center space-x-3">
                  <CheckCircle className="w-5 h-5 text-green-400" />
                  <span className="text-white/80">Direct access to me (not a junior)</span>
                </div>
                <div className="flex items-center space-x-3">
                  <CheckCircle className="w-5 h-5 text-green-400" />
                  <span className="text-white/80">Results guaranteed in writing</span>
                </div>
              </div>
            </div>

            <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8">
              <h3 className="text-xl font-bold text-white mb-4 flex items-center">
                <Quote className="w-6 h-6 text-[#9333EA] mr-3" />
                "This sounds expensive"
              </h3>
              <p className="text-white/80 mb-4">
                Actually, it's expensive NOT to fix this. My average client sees a 4.2x ROI within 90 days. 
                Here's what inaction is really costing you:
              </p>
              <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
                <p className="text-red-400 font-semibold">
                  £10,000+ per month in lost revenue (average for a £1M business with these problems)
                </p>
              </div>
            </div>

            <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8">
              <h3 className="text-xl font-bold text-white mb-4 flex items-center">
                <Quote className="w-6 h-6 text-[#9333EA] mr-3" />
                "I don't have time for this right now"
              </h3>
              <p className="text-white/80">
                That's exactly why you need this. The consultation takes 30 minutes. 
                The implementation is done FOR you. You'll actually SAVE 20+ hours per week once we're done.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Urgency & Scarcity */}
      <section id="consultation" className="py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="backdrop-blur-xl bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 border-2 border-[#9333EA]/50 rounded-2xl p-8 mb-8">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
              Here's what happens next...
            </h2>
            
            <div className="grid md:grid-cols-3 gap-6 mb-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-white text-xl font-bold">1</span>
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">Book Your Call</h3>
                <p className="text-white/70 text-sm">30-minute strategy session (normally £497, free today)</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-white text-xl font-bold">2</span>
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">Get Your Plan</h3>
                <p className="text-white/70 text-sm">Custom strategy tailored to your specific situation</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-white text-xl font-bold">3</span>
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">See Results</h3>
                <p className="text-white/70 text-sm">Start seeing improvements within 30 days</p>
              </div>
            </div>

            <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 mb-6">
              <p className="text-red-400 font-semibold mb-2">⚠️ WARNING: Limited Availability</p>
              <p className="text-white/80 text-sm">
                I only take on 3 new clients per month to ensure quality. 
                <strong> Only 1 spot remaining for December 2024.</strong>
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-8 py-4 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200 flex items-center space-x-2 group">
                <Calendar className="w-5 h-5" />
                <span>Book My Free Strategy Session</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              
              <button className="backdrop-blur-xl bg-white/10 border border-white/20 text-white px-8 py-4 rounded-lg font-semibold hover:bg-white/20 transition-all duration-200 flex items-center space-x-2">
                <Phone className="w-5 h-5" />
                <span>Call Me Now</span>
              </button>
            </div>

            <p className="text-white/60 text-sm mt-4">
              🔒 No spam, no hard sell. Just actionable advice you can use immediately.
            </p>
          </div>

          {/* Trust Indicators */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {trustIndicators.map((indicator, index) => {
              const IconComponent = indicator.icon;
              return (
                <div key={index} className="flex flex-col items-center text-center">
                  <IconComponent className="w-8 h-8 text-[#9333EA] mb-2" />
                  <span className="text-white/70 text-sm">{indicator.text}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Final urgency footer */}
      <div className="bg-linear-to-r from-red-600 to-orange-600 text-white py-4 px-4 text-center">
        <p className="font-semibold">
          🚨 This offer expires in 48 hours. Don't let another month go by without solving this.
        </p>
      </div>

      {/* Video Modal */}
      <AnimatePresence>
        {showVideoModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
            onClick={() => setShowVideoModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="bg-white rounded-xl p-6 max-w-3xl w-full aspect-video relative"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setShowVideoModal(false)}
                className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
              <div className="w-full h-full bg-gray-200 rounded-lg flex items-center justify-center">
                <p className="text-gray-600">Video Player Placeholder</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}