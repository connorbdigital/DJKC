// @ts-nocheck
import { Star } from "lucide-react";

export default function TestimonialsSection({ testimonials }) {
  return (
    <section className="py-16 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            What Our
            <span className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
              {" "}
              Clients Say
            </span>
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((testimonial, index) => (
            <div
              key={index}
              className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-1">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star
                      key={i}
                      size={16}
                      className="text-yellow-400 fill-current"
                    />
                  ))}
                </div>
                <span className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-2 py-1 rounded-full text-xs font-semibold">
                  {testimonial.appType}
                </span>
              </div>
              <blockquote className="text-white/80 mb-4 italic leading-relaxed">
                "{testimonial.text}"
              </blockquote>
              <div>
                <div className="font-semibold text-white">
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
