'use client';

import { apiSlice } from "@/redux/api/apiSlice";
import { API_BASE_URL, BOOKING } from "@/utils/url";

// গ্রাহকের শিফটিং বুকিং — অনুরোধ, বিড দেখা, প্রশ্ন, বাছা; আর password ছাড়া ইমেইল কোডে login
export const bookingApi = apiSlice.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    requestEmailCode: builder.mutation({ query: (body) => ({ url: `${API_BASE_URL}user/email-code`, method: "POST", body }) }),
    verifyEmailCode: builder.mutation({ query: (body) => ({ url: `${API_BASE_URL}user/email-code/verify`, method: "POST", body }) }),
    getMyBookings: builder.query({ query: () => BOOKING, providesTags: ["Booking"] }),
    getMyBooking: builder.query({ query: (code) => `${BOOKING}/${code}`, providesTags: (result, error, code) => [{ type: "Booking", id: code }] }),
    createBooking: builder.mutation({ query: (body) => ({ url: BOOKING, method: "POST", body }), invalidatesTags: ["Booking"] }),
    askBidQuestion: builder.mutation({ query: ({ code, bidId, text }) => ({ url: `${BOOKING}/${code}/bids/${bidId}/question`, method: "POST", body: { text } }), invalidatesTags: (result, error, { code }) => [{ type: "Booking", id: code }] }),
    chooseBid: builder.mutation({ query: ({ code, bidId }) => ({ url: `${BOOKING}/${code}/bids/${bidId}/choose`, method: "POST" }), invalidatesTags: ["Booking"] }),
    // সরাসরি অনুরোধ — সবার কাছে পাঠানো
    openBookingToAll: builder.mutation({ query: (code) => ({ url: `${BOOKING}/${code}/open-to-all`, method: "POST" }), invalidatesTags: ["Booking"] }),
    cancelBooking: builder.mutation({ query: (code) => ({ url: `${BOOKING}/${code}/cancel`, method: "POST" }), invalidatesTags: ["Booking"] }),
    // পাকা হওয়ার পরে
    changeMind: builder.mutation({ query: (code) => ({ url: `${BOOKING}/${code}/change-mind`, method: "POST" }), invalidatesTags: ["Booking"] }),
    cancelBooked: builder.mutation({ query: ({ code, ...body }) => ({ url: `${BOOKING}/${code}/cancel-booking`, method: "POST", body }), invalidatesTags: ["Booking"] }),
    askDateChange: builder.mutation({ query: ({ code, ...body }) => ({ url: `${BOOKING}/${code}/date-change`, method: "POST", body }), invalidatesTags: ["Booking"] }),
    reportVendorNoShow: builder.mutation({ query: (code) => ({ url: `${BOOKING}/${code}/no-show`, method: "POST" }), invalidatesTags: ["Booking"] }),
    rateBooking: builder.mutation({ query: ({ code, ...body }) => ({ url: `${BOOKING}/${code}/rate`, method: "POST", body }), invalidatesTags: ["Booking"] }),
  }),
});

export const { useRequestEmailCodeMutation, useVerifyEmailCodeMutation, useGetMyBookingsQuery, useGetMyBookingQuery, useCreateBookingMutation, useAskBidQuestionMutation, useChooseBidMutation, useCancelBookingMutation, useOpenBookingToAllMutation, useChangeMindMutation, useCancelBookedMutation, useAskDateChangeMutation, useReportVendorNoShowMutation, useRateBookingMutation } = bookingApi;
