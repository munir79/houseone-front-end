'use client';

import { apiSlice } from "@/redux/api/apiSlice";
import { PUBLIC_DRIVER, VEHICLE } from "@/utils/url";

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
    // কোম্পানির টিম — ম্যানেজার আর চালকের link
    getVehicleTeam: builder.query({ query: () => `${VEHICLE}/team`, providesTags: ["VehicleTeam"] }),
    inviteVehicleManager: builder.mutation({ query: (email) => ({ url: `${VEHICLE}/team`, method: "POST", body: { email } }), invalidatesTags: ["VehicleTeam"] }),
    removeVehicleManager: builder.mutation({ query: (id) => ({ url: `${VEHICLE}/team/${id}`, method: "DELETE" }), invalidatesTags: ["VehicleTeam"] }),
    getVehicleInvites: builder.query({ query: () => `${VEHICLE}/invites`, providesTags: ["VehicleTeam"] }),
    answerVehicleInvite: builder.mutation({ query: ({ id, accept }) => ({ url: `${VEHICLE}/invites/${id}/${accept ? "accept" : "decline"}`, method: "POST" }), invalidatesTags: ["VehicleTeam", "Vehicle", "Booking"] }),
    leaveVehicleTeam: builder.mutation({ query: () => ({ url: `${VEHICLE}/team/leave`, method: "POST" }), invalidatesTags: ["VehicleTeam", "Vehicle", "Booking"] }),
    createDriverLink: builder.mutation({ query: (vehicleId) => ({ url: `${VEHICLE}/drivers/${vehicleId}/link`, method: "POST" }), invalidatesTags: ["VehicleTeam"] }),
    revokeDriverLink: builder.mutation({ query: (vehicleId) => ({ url: `${VEHICLE}/drivers/${vehicleId}/link`, method: "DELETE" }), invalidatesTags: ["VehicleTeam"] }),
    // চালকের পাতা — login ছাড়া
    getDriverJobs: builder.query({ query: (token) => PUBLIC_DRIVER(token), providesTags: ["DriverJobs"] }),
    driverJobDone: builder.mutation({ query: ({ token, code }) => ({ url: `${PUBLIC_DRIVER(token)}/jobs/${code}/done`, method: "POST" }), invalidatesTags: ["DriverJobs"] }),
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
  useGetVehicleTeamQuery,
  useInviteVehicleManagerMutation,
  useRemoveVehicleManagerMutation,
  useGetVehicleInvitesQuery,
  useAnswerVehicleInviteMutation,
  useLeaveVehicleTeamMutation,
  useCreateDriverLinkMutation,
  useRevokeDriverLinkMutation,
  useGetDriverJobsQuery,
  useDriverJobDoneMutation,
} = vehicleApi;
