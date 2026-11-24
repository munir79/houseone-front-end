'use client';

import { apiSlice } from "@/redux/api/apiSlice";
import { VEHICLE } from "@/utils/url";

// গাড়িওয়ালার নিজের portal — প্রোফাইল, গাড়ি, ব্যস্ত কি না, রেটিং, হিসাব
export const vehicleApi = apiSlice.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    getMyVehicleProfile: builder.query({ query: () => `${VEHICLE}/me`, providesTags: ["Vehicle"] }),
    saveVehicleProfile: builder.mutation({ query: (body) => ({ url: `${VEHICLE}/me`, method: "PUT", body }), invalidatesTags: ["Vehicle"] }),
    setVehicleBusy: builder.mutation({ query: (isBusy) => ({ url: `${VEHICLE}/me/busy`, method: "PATCH", body: { isBusy } }), invalidatesTags: ["Vehicle"] }),
    saveVehiclePhotos: builder.mutation({ query: (photos) => ({ url: `${VEHICLE}/me/photos`, method: "PUT", body: { photos } }), invalidatesTags: ["Vehicle"] }),
    getVehicleStats: builder.query({ query: () => `${VEHICLE}/me/stats`, providesTags: ["Vehicle"] }),
    getMyVehicleReviews: builder.query({ query: (cursor) => ({ url: `${VEHICLE}/me/reviews`, params: cursor ? { cursor } : {} }), providesTags: ["Vehicle"] }),
    replyVehicleReview: builder.mutation({ query: ({ id, text }) => ({ url: `${VEHICLE}/me/reviews/${id}/reply`, method: "POST", body: { text } }), invalidatesTags: ["Vehicle"] }),
    // বুকিং আর বিড
    getVehicleRequests: builder.query({ query: () => `${VEHICLE}/requests`, providesTags: ["Booking"] }),
    getVehicleRequest: builder.query({ query: (code) => `${VEHICLE}/requests/${code}`, providesTags: (result, error, code) => [{ type: "Booking", id: code }] }),
    placeBid: builder.mutation({ query: ({ code, ...body }) => ({ url: `${VEHICLE}/requests/${code}/bid`, method: "POST", body }), invalidatesTags: ["Booking"] }),
    withdrawBid: builder.mutation({ query: (code) => ({ url: `${VEHICLE}/requests/${code}/withdraw`, method: "POST" }), invalidatesTags: ["Booking"] }),
    answerBidQuestion: builder.mutation({ query: ({ code, text }) => ({ url: `${VEHICLE}/requests/${code}/answer`, method: "POST", body: { text } }), invalidatesTags: ["Booking"] }),
    assignBookingVehicle: builder.mutation({ query: ({ code, vehicleId }) => ({ url: `${VEHICLE}/requests/${code}/assign`, method: "POST", body: { vehicleId } }), invalidatesTags: ["Booking"] }),
    vendorCancelBooking: builder.mutation({ query: ({ code, ...body }) => ({ url: `${VEHICLE}/requests/${code}/cancel`, method: "POST", body }), invalidatesTags: ["Booking"] }),
    answerDateChange: builder.mutation({ query: ({ code, accept }) => ({ url: `${VEHICLE}/requests/${code}/date-change`, method: "POST", body: { accept } }), invalidatesTags: ["Booking"] }),
    reportCustomerNoShow: builder.mutation({ query: (code) => ({ url: `${VEHICLE}/requests/${code}/no-show`, method: "POST" }), invalidatesTags: ["Booking"] }),
    markJobDone: builder.mutation({ query: (code) => ({ url: `${VEHICLE}/requests/${code}/done`, method: "POST" }), invalidatesTags: ["Booking"] }),
    getMyVehicleBids: builder.query({ query: (status) => ({ url: `${VEHICLE}/bids`, params: status ? { status } : {} }), providesTags: ["Booking"] }),
    flagVehicleReview: builder.mutation({ query: ({ id, note }) => ({ url: `${VEHICLE}/me/reviews/${id}/flag`, method: "POST", body: { note } }), invalidatesTags: ["Vehicle"] }),
  }),
});

export const {
  useGetMyVehicleProfileQuery,
  useSaveVehicleProfileMutation,
  useSetVehicleBusyMutation,
  useSaveVehiclePhotosMutation,
  useGetVehicleStatsQuery,
  useLazyGetMyVehicleReviewsQuery,
  useReplyVehicleReviewMutation,
  useFlagVehicleReviewMutation,
  useGetVehicleRequestsQuery,
  useGetVehicleRequestQuery,
  usePlaceBidMutation,
  useWithdrawBidMutation,
  useAnswerBidQuestionMutation,
  useAssignBookingVehicleMutation,
  useGetMyVehicleBidsQuery,
  useVendorCancelBookingMutation,
  useAnswerDateChangeMutation,
  useReportCustomerNoShowMutation,
  useMarkJobDoneMutation,
} = vehicleApi;
