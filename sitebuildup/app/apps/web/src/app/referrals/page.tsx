// @ts-nocheck
"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Gift, Copy, Mail, Users, TrendingUp, Award, CheckCircle, Share2, Share2 as Facebook, AtSign as Twitter, MessageCircle } from "lucide-react";
import useUser from "@/utils/useUser";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function ReferralsPage() {
  const { data: user, loading: userLoading } = useUser();
  const [email, setEmail] = useState("");
  const [copied, setCopied] = useState(false);
  const queryClient = useQueryClient();

  // Fetch referral data
  const { data, isLoading } = useQuery({
    queryKey: ["referrals"],
    queryFn: async () => {
      const response = await fetch("/api/referrals");
      if (!response.ok) throw new Error("Failed to fetch referrals");
      return response.json();
    },
    enabled: !!user,
  });

  // Create referral mutation
  const createReferral = useMutation({
    mutationFn: async (email) => {
      const response = await fetch("/api/referrals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to create referral");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["referrals"]);
      setEmail("");
      alert("Referral invitation sent!");
    },
    onError: (error) => {
      alert(error.message);
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (email) {
      createReferral.mutate(email);
    }
  };

  const copyReferralLink = () => {
    const link = `${window.location.origin}?ref=${data?.referralCode}`;
    navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareToSocial = (platform) => {
    const link = `${window.location.origin}?ref=${data?.referralCode}`;
    const text = "Get £100 off your first project with SiteBuildUp!";

    const urls = {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link)}`,
      twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(link)}`,
      whatsapp: `https://wa.me/?text=${encodeURIComponent(text + " " + link)}`,
    };

    window.open(urls[platform], "_blank", "width=600,height=400");
  };

  if (userLoading || isLoading) {
    return (
      <div className="min-h-screen bg-[#050510] flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#050510]">
        <Header />
        <div className="max-w-4xl mx-auto px-4 py-20 text-center">
          <h1 className="text-4xl font-bold text-white mb-4">
            Sign in to access referrals
          </h1>
          <a href="/account/signin" className="text-[#9333EA] hover:underline">
            Sign in here
          </a>
        </div>
        <Footer />
      </div>
    );
  }

  const stats = data?.stats || {
    pending_referrals: 0,
    completed_referrals: 0,
    total_earned: 0,
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30]">
      <Header />

      <div className="max-w-7xl mx-auto px-4 py-20">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-[#9333EA]/10 border border-[#9333EA]/20 rounded-full px-4 py-2 mb-6">
            <Gift size={16} className="text-[#9333EA]" />
            <span className="text-[#9333EA] text-sm font-semibold">
              Refer & Earn
            </span>
          </div>

          <h1 className="text-5xl font-bold text-white mb-6">
            Earn £100 for Every Referral
          </h1>
          <p className="text-xl text-white/70 max-w-2xl mx-auto">
            Share SiteBuildUp with your network and earn rewards when they
            become clients. Your friends get £100 off their first project too!
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <Users className="text-[#9333EA]" size={24} />
              <span className="text-3xl font-bold text-white">
                {stats.completed_referrals}
              </span>
            </div>
            <div className="text-white/70 text-sm">Successful Referrals</div>
          </div>

          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <TrendingUp className="text-green-400" size={24} />
              <span className="text-3xl font-bold text-white">
                {stats.pending_referrals}
              </span>
            </div>
            <div className="text-white/70 text-sm">Pending Referrals</div>
          </div>

          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <Award className="text-yellow-400" size={24} />
              <span className="text-3xl font-bold text-white">
                £{stats.total_earned}
              </span>
            </div>
            <div className="text-white/70 text-sm">Total Earned</div>
          </div>
        </div>

        {/* Referral Code Section */}
        <div className="bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 border border-[#9333EA]/30 rounded-2xl p-8 mb-12">
          <h2 className="text-2xl font-bold text-white mb-6">
            Your Referral Code
          </h2>

          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1 bg-white/5 border border-white/10 rounded-xl p-4 flex items-center justify-between">
              <code className="text-2xl font-mono text-white">
                {data?.referralCode}
              </code>
              <button
                onClick={copyReferralLink}
                className="flex items-center gap-2 bg-[#9333EA] hover:bg-[#7C3AED] text-white px-4 py-2 rounded-lg transition-colors"
              >
                {copied ? (
                  <>
                    <CheckCircle size={16} />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy size={16} />
                    <span>Copy Link</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Social Share Buttons */}
          <div className="flex gap-3">
            <button
              onClick={() => shareToSocial("facebook")}
              className="flex items-center gap-2 bg-[#1877F2] hover:bg-[#1565D8] text-white px-4 py-2 rounded-lg transition-colors"
            >
              <Facebook size={16} />
              <span>Share</span>
            </button>
            <button
              onClick={() => shareToSocial("twitter")}
              className="flex items-center gap-2 bg-[#1DA1F2] hover:bg-[#1A8CD8] text-white px-4 py-2 rounded-lg transition-colors"
            >
              <Twitter size={16} />
              <span>Tweet</span>
            </button>
            <button
              onClick={() => shareToSocial("whatsapp")}
              className="flex items-center gap-2 bg-[#25D366] hover:bg-[#20BA5A] text-white px-4 py-2 rounded-lg transition-colors"
            >
              <MessageCircle size={16} />
              <span>WhatsApp</span>
            </button>
          </div>
        </div>

        {/* Invite by Email */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8 mb-12">
          <h2 className="text-2xl font-bold text-white mb-6">
            Invite by Email
          </h2>
          <form onSubmit={handleSubmit} className="flex gap-4">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="friend@example.com"
              className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/40 focus:outline-hidden focus:border-[#9333EA]"
              required
            />
            <button
              type="submit"
              disabled={createReferral.isPending}
              className="flex items-center gap-2 bg-[#9333EA] hover:bg-[#7C3AED] text-white px-6 py-3 rounded-xl transition-colors disabled:opacity-50"
            >
              <Mail size={16} />
              <span>
                {createReferral.isPending ? "Sending..." : "Send Invite"}
              </span>
            </button>
          </form>
        </div>

        {/* How It Works */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8 mb-12">
          <h2 className="text-2xl font-bold text-white mb-6">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="w-12 h-12 bg-[#9333EA] rounded-full flex items-center justify-center mx-auto mb-4 text-white font-bold text-xl">
                1
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">
                Share Your Link
              </h3>
              <p className="text-white/70 text-sm">
                Send your unique referral link to friends and colleagues
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-[#9333EA] rounded-full flex items-center justify-center mx-auto mb-4 text-white font-bold text-xl">
                2
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">
                They Sign Up
              </h3>
              <p className="text-white/70 text-sm">
                Your friend signs up and gets £100 off their first project
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-[#9333EA] rounded-full flex items-center justify-center mx-auto mb-4 text-white font-bold text-xl">
                3
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">
                You Both Win
              </h3>
              <p className="text-white/70 text-sm">
                You earn £100 credit after they complete their first project
              </p>
            </div>
          </div>
        </div>

        {/* Referral History */}
        {data?.referrals && data.referrals.length > 0 && (
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8">
            <h2 className="text-2xl font-bold text-white mb-6">
              Your Referrals
            </h2>
            <div className="space-y-4">
              {data.referrals.map((referral) => (
                <div
                  key={referral.id}
                  className="bg-white/5 border border-white/10 rounded-xl p-4 flex items-center justify-between"
                >
                  <div>
                    <div className="text-white font-medium">
                      {referral.referred_email}
                    </div>
                    <div className="text-white/60 text-sm">
                      {new Date(referral.created_at).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-[#9333EA] font-semibold">
                      £{referral.reward_amount}
                    </span>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        referral.status === "completed"
                          ? "bg-green-500/20 text-green-400"
                          : "bg-yellow-500/20 text-yellow-400"
                      }`}
                    >
                      {referral.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
