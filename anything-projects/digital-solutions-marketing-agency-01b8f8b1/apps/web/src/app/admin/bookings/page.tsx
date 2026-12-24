// @ts-nocheck
"use client";

import { useState, useEffect } from "react";
import { Calendar, Clock, User, Mail, Phone, Search, Filter, ChevronLeft, ChevronRight, CheckCircle, X, Eye } from "lucide-react";
import useUser from "@/utils/useUser";

export default function AdminBookingsPage() {
  const { data: user, loading: userLoading } = useUser();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedBooking, setSelectedBooking] = useState(null);

  const statusOptions = [
    { value: "all", label: "All Bookings", color: "gray" },
    { value: "pending", label: "Pending", color: "yellow" },
    { value: "confirmed", label: "Confirmed", color: "green" },
    { value: "completed", label: "Completed", color: "blue" },
    { value: "cancelled", label: "Cancelled", color: "red" }
  ];

  // Fetch bookings
  const fetchBookings = async (page = 1, status = "all") => {
    setLoading(true);
    try {
      let url = `/api/bookings?page=${page}&limit=10`;
      if (status !== "all") {
        url += `&status=${status}`;
      }

      const response = await fetch(url);
      if (!response.ok) {
        throw new Error("Failed to fetch bookings");
      }

      const data = await response.json();
      setBookings(data.bookings || []);
      setTotalPages(data.pagination?.totalPages || 1);
    } catch (error) {
      console.error("Error fetching bookings:", error);
      setError("Failed to load bookings");
    } finally {
      setLoading(false);
    }
  };

  // Update booking status
  const updateBookingStatus = async (bookingId, newStatus) => {
    try {
      const response = await fetch(`/api/bookings/${bookingId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        throw new Error("Failed to update booking");
      }

      // Refresh bookings
      fetchBookings(currentPage, statusFilter);
      setSelectedBooking(null);
    } catch (error) {
      console.error("Error updating booking:", error);
      setError("Failed to update booking status");
    }
  };

  // Filter bookings by search term
  const filteredBookings = bookings.filter(booking =>
    booking.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    booking.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    booking.service.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (booking.company && booking.company.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  useEffect(() => {
    fetchBookings(currentPage, statusFilter);
  }, [currentPage, statusFilter]);

  // Check if user is admin (basic check - in production you'd have proper role management)
  if (userLoading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-[#0f0f25] via-[#1a1a3e] to-[#0f0f25] flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-linear-to-br from-[#0f0f25] via-[#1a1a3e] to-[#0f0f25] flex items-center justify-center">
        <div className="text-white text-center">
          <h1 className="text-2xl font-bold mb-4">Access Denied</h1>
          <p className="mb-4">You need to be signed in to access this page.</p>
          <a href="/account/signin" className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-6 py-3 rounded-lg font-semibold">
            Sign In
          </a>
        </div>
      </div>
    );
  }

  const getStatusColor = (status) => {
    switch (status) {
      case "pending": return "text-yellow-400 bg-yellow-400/20";
      case "confirmed": return "text-green-400 bg-green-400/20";
      case "completed": return "text-blue-400 bg-blue-400/20";
      case "cancelled": return "text-red-400 bg-red-400/20";
      default: return "text-gray-400 bg-gray-400/20";
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-[#0f0f25] via-[#1a1a3e] to-[#0f0f25] pt-20">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Booking Management</h1>
          <p className="text-white/70">Manage consultation bookings and appointments</p>
        </div>

        {/* Filters and Search */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/50 w-5 h-5" />
              <input
                type="text"
                placeholder="Search bookings..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-white/10 border border-white/20 rounded-lg pl-10 pr-4 py-3 text-white placeholder-white/50 focus:outline-hidden focus:ring-2 focus:ring-[#9333EA] focus:border-transparent"
              />
            </div>

            {/* Status Filter */}
            <div className="flex items-center space-x-2">
              <Filter className="text-white/50 w-5 h-5" />
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white focus:outline-hidden focus:ring-2 focus:ring-[#9333EA]"
              >
                {statusOptions.map(option => (
                  <option key={option.value} value={option.value} className="bg-[#1a1a3e] text-white">
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Bookings Table */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden">
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <div className="w-8 h-8 border-2 border-[#9333EA] border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : error ? (
            <div className="text-center py-12">
              <p className="text-red-400">{error}</p>
              <button
                onClick={() => fetchBookings(currentPage, statusFilter)}
                className="mt-4 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-6 py-2 rounded-lg font-semibold"
              >
                Retry
              </button>
            </div>
          ) : filteredBookings.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-white/60">No bookings found</p>
            </div>
          ) : (
            <>
              {/* Table Header */}
              <div className="hidden md:grid grid-cols-7 gap-4 p-6 border-b border-white/10 bg-white/5">
                <div className="text-white/70 font-medium">Name</div>
                <div className="text-white/70 font-medium">Service</div>
                <div className="text-white/70 font-medium">Date & Time</div>
                <div className="text-white/70 font-medium">Status</div>
                <div className="text-white/70 font-medium">Contact</div>
                <div className="text-white/70 font-medium">Created</div>
                <div className="text-white/70 font-medium">Actions</div>
              </div>

              {/* Table Body */}
              <div className="divide-y divide-white/10">
                {filteredBookings.map((booking) => (
                  <div key={booking.id} className="p-6 hover:bg-white/5 transition-colors">
                    {/* Mobile Layout */}
                    <div className="md:hidden space-y-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="text-white font-semibold">{booking.name}</h3>
                          <p className="text-white/70 text-sm">{booking.service}</p>
                        </div>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(booking.status)}`}>
                          {booking.status}
                        </span>
                      </div>
                      
                      {booking.preferred_date && booking.preferred_time && (
                        <div className="flex items-center text-white/70 text-sm">
                          <Calendar className="w-4 h-4 mr-2" />
                          {new Date(booking.preferred_date).toLocaleDateString()} at {booking.preferred_time}
                        </div>
                      )}
                      
                      <div className="flex items-center text-white/70 text-sm">
                        <Mail className="w-4 h-4 mr-2" />
                        {booking.email}
                      </div>
                      
                      <div className="flex space-x-2">
                        <button
                          onClick={() => setSelectedBooking(booking)}
                          className="flex items-center space-x-1 bg-white/10 text-white px-3 py-1.5 rounded-lg text-sm hover:bg-white/20 transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                          <span>View</span>
                        </button>
                        
                        {booking.status === "pending" && (
                          <>
                            <button
                              onClick={() => updateBookingStatus(booking.id, "confirmed")}
                              className="flex items-center space-x-1 bg-green-500/20 text-green-400 px-3 py-1.5 rounded-lg text-sm hover:bg-green-500/30 transition-colors"
                            >
                              <CheckCircle className="w-4 h-4" />
                              <span>Confirm</span>
                            </button>
                            <button
                              onClick={() => updateBookingStatus(booking.id, "cancelled")}
                              className="flex items-center space-x-1 bg-red-500/20 text-red-400 px-3 py-1.5 rounded-lg text-sm hover:bg-red-500/30 transition-colors"
                            >
                              <X className="w-4 h-4" />
                              <span>Cancel</span>
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Desktop Layout */}
                    <div className="hidden md:grid grid-cols-7 gap-4 items-center">
                      <div>
                        <div className="text-white font-medium">{booking.name}</div>
                        {booking.company && (
                          <div className="text-white/60 text-sm">{booking.company}</div>
                        )}
                      </div>
                      
                      <div className="text-white/80">{booking.service}</div>
                      
                      <div className="text-white/80 text-sm">
                        {booking.preferred_date && booking.preferred_time ? (
                          <>
                            <div>{new Date(booking.preferred_date).toLocaleDateString()}</div>
                            <div className="text-white/60">{booking.preferred_time}</div>
                          </>
                        ) : (
                          <span className="text-white/50">Not specified</span>
                        )}
                      </div>
                      
                      <div>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(booking.status)}`}>
                          {booking.status}
                        </span>
                      </div>
                      
                      <div className="text-white/80 text-sm">
                        <div>{booking.email}</div>
                        {booking.phone && (
                          <div className="text-white/60">{booking.phone}</div>
                        )}
                      </div>
                      
                      <div className="text-white/60 text-sm">
                        {new Date(booking.created_at).toLocaleDateString()}
                      </div>
                      
                      <div className="flex space-x-2">
                        <button
                          onClick={() => setSelectedBooking(booking)}
                          className="p-2 bg-white/10 text-white rounded-lg hover:bg-white/20 transition-colors"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        
                        {booking.status === "pending" && (
                          <>
                            <button
                              onClick={() => updateBookingStatus(booking.id, "confirmed")}
                              className="p-2 bg-green-500/20 text-green-400 rounded-lg hover:bg-green-500/30 transition-colors"
                              title="Confirm Booking"
                            >
                              <CheckCircle className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => updateBookingStatus(booking.id, "cancelled")}
                              className="p-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors"
                              title="Cancel Booking"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center space-x-4 mt-8">
            <button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="flex items-center space-x-2 px-4 py-2 bg-white/10 border border-white/20 text-white rounded-lg hover:bg-white/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>
            
            <span className="text-white">
              Page {currentPage} of {totalPages}
            </span>
            
            <button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="flex items-center space-x-2 px-4 py-2 bg-white/10 border border-white/20 text-white rounded-lg hover:bg-white/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Booking Details Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-xs" onClick={() => setSelectedBooking(null)} />
          <div className="relative bg-[#0f0f25] border border-white/20 rounded-2xl p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-6">
              <h2 className="text-2xl font-bold text-white">Booking Details</h2>
              <button
                onClick={() => setSelectedBooking(null)}
                className="p-2 text-white/70 hover:text-white transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-white font-semibold mb-3">Client Information</h3>
                  <div className="space-y-2 text-sm">
                    <div><span className="text-white/60">Name:</span> <span className="text-white">{selectedBooking.name}</span></div>
                    <div><span className="text-white/60">Email:</span> <span className="text-white">{selectedBooking.email}</span></div>
                    {selectedBooking.phone && (
                      <div><span className="text-white/60">Phone:</span> <span className="text-white">{selectedBooking.phone}</span></div>
                    )}
                    {selectedBooking.company && (
                      <div><span className="text-white/60">Company:</span> <span className="text-white">{selectedBooking.company}</span></div>
                    )}
                  </div>
                </div>
                
                <div>
                  <h3 className="text-white font-semibold mb-3">Booking Information</h3>
                  <div className="space-y-2 text-sm">
                    <div><span className="text-white/60">Service:</span> <span className="text-white">{selectedBooking.service}</span></div>
                    <div>
                      <span className="text-white/60">Status:</span> 
                      <span className={`ml-2 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(selectedBooking.status)}`}>
                        {selectedBooking.status}
                      </span>
                    </div>
                    {selectedBooking.budget && (
                      <div><span className="text-white/60">Budget:</span> <span className="text-white">{selectedBooking.budget}</span></div>
                    )}
                    {selectedBooking.preferred_date && (
                      <div><span className="text-white/60">Preferred Date:</span> <span className="text-white">{new Date(selectedBooking.preferred_date).toLocaleDateString()}</span></div>
                    )}
                    {selectedBooking.preferred_time && (
                      <div><span className="text-white/60">Preferred Time:</span> <span className="text-white">{selectedBooking.preferred_time}</span></div>
                    )}
                    <div><span className="text-white/60">Created:</span> <span className="text-white">{new Date(selectedBooking.created_at).toLocaleString()}</span></div>
                  </div>
                </div>
              </div>
              
              {selectedBooking.message && (
                <div>
                  <h3 className="text-white font-semibold mb-3">Project Details</h3>
                  <div className="bg-white/5 rounded-lg p-4">
                    <p className="text-white/80 text-sm whitespace-pre-wrap">{selectedBooking.message}</p>
                  </div>
                </div>
              )}
              
              {selectedBooking.status === "pending" && (
                <div className="flex space-x-4 pt-4 border-t border-white/10">
                  <button
                    onClick={() => updateBookingStatus(selectedBooking.id, "confirmed")}
                    className="flex items-center space-x-2 bg-green-500/20 text-green-400 px-4 py-2 rounded-lg hover:bg-green-500/30 transition-colors"
                  >
                    <CheckCircle className="w-4 h-4" />
                    <span>Confirm Booking</span>
                  </button>
                  <button
                    onClick={() => updateBookingStatus(selectedBooking.id, "cancelled")}
                    className="flex items-center space-x-2 bg-red-500/20 text-red-400 px-4 py-2 rounded-lg hover:bg-red-500/30 transition-colors"
                  >
                    <X className="w-4 h-4" />
                    <span>Cancel Booking</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}