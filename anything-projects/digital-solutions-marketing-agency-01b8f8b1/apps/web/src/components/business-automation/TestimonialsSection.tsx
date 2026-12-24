// @ts-nocheck
import { Star, Quote } from "lucide-react";
import { testimonials } from "@/app/services/business-automation/data";

export default function TestimonialsSection() {
  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 relative">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-5xl font-bold text-white mb-6">
            What Our Clients
            <span className="block bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
              Say About Us
            </span>
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <div
              key={index}
              className="group backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8 hover:bg-white/20 transition-all duration-500 transform hover:scale-105 hover:shadow-2xl hover:shadow-indigo-500/10 relative"
            >
              <div className="absolute -top-4 -left-4 w-8 h-8 bg-linear-to-r from-indigo-600 to-blue-600 rounded-full flex items-center justify-center shadow-lg">
                <Quote size={16} className="text-white" />
              </div>

              <div className="flex items-center space-x-1 mb-6">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star
                    key={i}
                    size={16}
                    className="text-yellow-400 fill-current"
                  />
                ))}
              </div>

              <blockquote className="text-white/90 text-lg leading-relaxed mb-6 italic">
                "{testimonial.text}"
              </blockquote>

              <div className="border-t border-white/10 pt-6">
                <div className="font-semibold text-white mb-1">
                  {testimonial.author}
                </div>
                <div className="text-white/60 text-sm">
                  {testimonial.company}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
