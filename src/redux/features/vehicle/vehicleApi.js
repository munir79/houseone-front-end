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
} = vehicleApi;
