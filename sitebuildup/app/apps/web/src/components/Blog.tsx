// @ts-nocheck
"use client";
import {
  Calendar,
  ArrowRight,
  User,
  Clock,
  TrendingUp,
  Eye,
  BookOpen,
} from "lucide-react";

export default function Blog() {
  const blogPosts = [
    {
      title:
        "AI Integration in Web Development: 2024 Trends and Best Practices",
      excerpt:
        "Discover how artificial intelligence is revolutionising web development in 2024, from automated code generation to intelligent user personalisation and performance optimisation.",
      image:
        "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=600&h=400&fit=crop&q=80",
      author: "Sarah Chen",
      date: "15 October 2024",
      readTime: "8 min read",
      category: "AI Technology",
      views: "2.4K",
      trending: true,
    },
    {
      title: "PWA vs Native Apps: The 2024 Mobile Strategy Guide",
      excerpt:
        "Progressive Web Apps are gaining massive traction. Learn when to choose PWAs over native apps and how they're driving £10.4B market growth by 2027.",
      image:
        "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=600&h=400&fit=crop&q=80",
      author: "Michael Rodriguez",
      date: "10 October 2024",
      readTime: "12 min read",
      category: "Mobile Development",
      views: "1.8K",
      trending: false,
    },
    {
      title: "Cybersecurity in 2024: Essential Protection for UK Businesses",
      excerpt:
        "With cyber attacks increasing by 45% this year, discover the latest security measures every UK business needs to implement to protect their digital assets.",
      image:
        "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=600&h=400&fit=crop&q=80",
      author: "Emily Watson",
      date: "5 October 2024",
      readTime: "10 min read",
      category: "Cybersecurity",
      views: "3.1K",
      trending: true,
    },
    {
      title: "5G and Web Performance: Optimising for the Next Generation",
      excerpt:
        "As 1.4 billion devices connect to 5G networks by 2025, learn how to optimise your web applications for ultra-fast connectivity and enhanced user experiences.",
      image:
        "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&h=400&fit=crop&q=80",
      author: "James Parker",
      date: "1 October 2024",
      readTime: "7 min read",
      category: "Performance",
      views: "1.5K",
      trending: false,
    },
    {
      title:
        "UK Digital Transformation: Government Initiatives and Business Impact",
      excerpt:
        "Explore how the UK's digital transformation initiatives are creating new opportunities for businesses and the technologies driving this £50 billion investment.",
      image:
        "https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?w=600&h=400&fit=crop&q=80",
      author: "David Thompson",
      date: "28 September 2024",
      readTime: "15 min read",
      category: "Digital Strategy",
      views: "2.9K",
      trending: true,
    },
    {
      title: "Conversion Rate Optimisation: Data-Driven Strategies for 2024",
      excerpt:
        "Discover the latest CRO techniques that are driving 340% increases in conversion rates, backed by real data and case studies from successful UK businesses.",
      image:
        "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&h=400&fit=crop&q=80",
      author: "Lisa Morgan",
      date: "25 September 2024",
      readTime: "9 min read",
      category: "Marketing",
      views: "2.2K",
      trending: false,
    },
  ];

  const categories = [
    { name: "All", count: blogPosts.length },
    { name: "AI Technology", count: 1 },
    { name: "Mobile Development", count: 1 },
    { name: "Cybersecurity", count: 1 },
    { name: "Performance", count: 1 },
    { name: "Digital Strategy", count: 1 },
    { name: "Marketing", count: 1 },
  ];

  const trendingPosts = blogPosts.filter((post) => post.trending);

  return (
    <section
      id="blog"
      className="py-12 sm:py-20 px-4 sm:px-6 relative overflow-hidden"
    >
      {/* Background decoration */}
      <div className="absolute inset-0 bg-linear-to-br from-[#9333EA]/5 to-[#4F46E5]/5 pointer-events-none" />
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#9333EA]/10 rounded-full blur-3xl pointer-events-none animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#4F46E5]/10 rounded-full blur-3xl pointer-events-none animate-pulse delay-1000" />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <div className="text-center mb-12 sm:mb-16">
          <div className="inline-flex items-center bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 border border-[#9333EA]/30 rounded-full px-4 py-2 mb-6">
            <BookOpen className="w-4 h-4 text-[#9333EA] mr-2" />
            <span className="text-sm text-white/90 font-medium">
              Latest Technology Insights
            </span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-6xl font-bold text-white mb-4 sm:mb-6">
            Expert{" "}
            <span className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
              Insights
            </span>
          </h2>
          <p className="text-lg sm:text-xl text-white/80 max-w-3xl mx-auto mb-6 sm:mb-8 px-4">
            Stay ahead of the curve with our latest insights on technology
            trends, digital transformation, and industry developments shaping
            2024 and beyond.
          </p>
        </div>

        {/* Categories */}
        <div className="flex flex-wrap justify-center gap-3 mb-12">
          {categories.map((category, index) => (
            <button
              key={index}
              className={`px-4 py-2 rounded-full border transition-all duration-300 ${
                index === 0
                  ? "bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white border-[#9333EA]"
                  : "bg-white/10 text-white/80 border-white/20 hover:bg-white/20 hover:text-white"
              }`}
            >
              {category.name} ({category.count})
            </button>
          ))}
        </div>

        {/* Featured/Trending Posts */}
        <div className="mb-16">
          <div className="flex items-center mb-8">
            <TrendingUp className="w-6 h-6 text-[#9333EA] mr-3" />
            <h3 className="text-2xl font-bold text-white">Trending Now</h3>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {trendingPosts.slice(0, 3).map((post, index) => (
              <article
                key={index}
                className="group backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl overflow-hidden hover:bg-white/20 transition-all duration-300 transform hover:scale-105 relative"
              >
                {/* Trending Badge */}
                <div className="absolute top-4 left-4 z-10">
                  <div className="flex items-center space-x-1 bg-linear-to-r from-red-500 to-orange-500 text-white px-3 py-1 rounded-full text-xs font-semibold">
                    <TrendingUp size={12} />
                    <span>Trending</span>
                  </div>
                </div>

                {/* Post Image */}
                <div className="relative overflow-hidden">
                  <img
                    src={post.image}
                    alt={post.title}
                    className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-300" loading="lazy" decoding="async" />
                  <div className="absolute inset-0 bg-linear-to-t from-black/50 to-transparent"></div>

                  {/* Category Badge */}
                  <div className="absolute bottom-4 right-4">
                    <span className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-3 py-1 rounded-full text-sm font-semibold">
                      {post.category}
                    </span>
                  </div>
                </div>

                {/* Post Content */}
                <div className="p-6">
                  {/* Meta Info */}
                  <div className="flex items-center justify-between text-white/60 text-xs mb-3">
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-1">
                        <User size={12} />
                        <span>{post.author}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Calendar size={12} />
                        <span>{post.date}</span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Eye size={12} />
                      <span>{post.views}</span>
                    </div>
                  </div>

                  <h3 className="text-lg font-bold text-white mb-3 group-hover:text-transparent group-hover:bg-linear-to-r group-hover:from-[#9333EA] group-hover:to-[#4F46E5] group-hover:bg-clip-text transition-all duration-300 line-clamp-2 leading-snug">
                    {post.title}
                  </h3>

                  <p className="text-white/80 mb-4 line-clamp-3 text-sm leading-relaxed">
                    {post.excerpt}
                  </p>

                  {/* Read More & Read Time */}
                  <div className="flex items-center justify-between">
                    <button className="flex items-center space-x-2 text-white group-hover:text-[#9333EA] transition-colors duration-300">
                      <span className="font-semibold text-sm">Read More</span>
                      <ArrowRight
                        size={14}
                        className="group-hover:translate-x-1 transition-transform duration-300"
                      />
                    </button>
                    <div className="flex items-center space-x-1 text-white/60 text-xs">
                      <Clock size={12} />
                      <span>{post.readTime}</span>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* All Posts Grid */}
        <div className="mb-16">
          <h3 className="text-2xl font-bold text-white mb-8">
            Latest Articles
          </h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {blogPosts.slice(3).map((post, index) => (
              <article
                key={index}
                className="group backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl overflow-hidden hover:bg-white/20 transition-all duration-300 transform hover:scale-105"
              >
                {/* Post Image */}
                <div className="relative overflow-hidden">
                  <img
                    src={post.image}
                    alt={post.title}
                    className="w-full h-40 object-cover group-hover:scale-110 transition-transform duration-300" loading="lazy" decoding="async" />
                  <div className="absolute inset-0 bg-linear-to-t from-black/50 to-transparent"></div>

                  {/* Category Badge */}
                  <div className="absolute top-4 left-4">
                    <span className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-3 py-1 rounded-full text-xs font-semibold">
                      {post.category}
                    </span>
                  </div>
                </div>

                {/* Post Content */}
                <div className="p-6">
                  {/* Meta Info */}
                  <div className="flex items-center justify-between text-white/60 text-xs mb-3">
                    <div className="flex items-center space-x-1">
                      <User size={12} />
                      <span>{post.author}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Eye size={12} />
                      <span>{post.views}</span>
                    </div>
                  </div>

                  <h3 className="text-lg font-bold text-white mb-3 group-hover:text-transparent group-hover:bg-linear-to-r group-hover:from-[#9333EA] group-hover:to-[#4F46E5] group-hover:bg-clip-text transition-all duration-300 line-clamp-2">
                    {post.title}
                  </h3>

                  <p className="text-white/80 mb-4 line-clamp-2 text-sm">
                    {post.excerpt}
                  </p>

                  {/* Read More & Read Time */}
                  <div className="flex items-center justify-between">
                    <button className="flex items-center space-x-2 text-white group-hover:text-[#9333EA] transition-colors duration-300">
                      <span className="font-semibold text-sm">Read More</span>
                      <ArrowRight
                        size={14}
                        className="group-hover:translate-x-1 transition-transform duration-300"
                      />
                    </button>
                    <div className="flex items-center space-x-1 text-white/60 text-xs">
                      <Clock size={12} />
                      <span>{post.readTime}</span>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Newsletter Signup */}
        <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8 text-center max-w-3xl mx-auto mb-8">
          <h3 className="text-2xl font-bold text-white mb-4">
            Stay Updated with Our Tech Insights
          </h3>
          <p className="text-white/80 mb-6">
            Get the latest articles on AI, cybersecurity, and digital
            transformation delivered to your inbox weekly.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
            <input
              type="email"
              placeholder="Enter your email address"
              className="flex-1 px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-hidden focus:ring-2 focus:ring-[#9333EA] focus:border-transparent"
            />
            <button className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-6 py-3 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200 whitespace-nowrap">
              Subscribe
            </button>
          </div>
        </div>

        {/* View All Posts CTA */}
        <div className="text-center">
          <button className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-8 py-4 rounded-xl font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200 transform hover:scale-105 flex items-center space-x-2 mx-auto shadow-lg shadow-[#9333EA]/25">
            <BookOpen size={20} />
            <span>View All Articles</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </div>

      <style jsx>{`
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .line-clamp-3 {
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>
    </section>
  );
}
