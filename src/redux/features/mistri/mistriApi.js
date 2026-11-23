'use client';

import { apiSlice } from "@/redux/api/apiSlice";
import { MISTRI } from "@/utils/url";

// মিস্ত্রির নিজের portal — প্রোফাইল, এখন ব্যস্ত কি না, কাজের ধরন
export const mistriApi = apiSlice.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    getMyMistriProfile: builder.query({ query: () => `${MISTRI}/me`, providesTags: ["Mistri"] }),
    saveMistriProfile: builder.mutation({ query: (body) => ({ url: `${MISTRI}/me`, method: "PUT", body }), invalidatesTags: ["Mistri"] }),
    setMistriBusy: builder.mutation({ query: (isBusy) => ({ url: `${MISTRI}/me/busy`, method: "PATCH", body: { isBusy } }), invalidatesTags: ["Mistri"] }),
    saveMistriPhotos: builder.mutation({ query: (photos) => ({ url: `${MISTRI}/me/photos`, method: "PUT", body: { photos } }), invalidatesTags: ["Mistri"] }),
    getMistriStats: builder.query({ query: () => `${MISTRI}/me/stats`, providesTags: ["Mistri"] }),
    getMyMistriReviews: builder.query({ query: (cursor) => ({ url: `${MISTRI}/me/reviews`, params: cursor ? { cursor } : {} }), providesTags: ["Mistri"] }),
    replyMistriReview: builder.mutation({ query: ({ id, text }) => ({ url: `${MISTRI}/me/reviews/${id}/reply`, method: "POST", body: { text } }), invalidatesTags: ["Mistri"] }),
    flagMistriReview: builder.mutation({ query: ({ id, note }) => ({ url: `${MISTRI}/me/reviews/${id}/flag`, method: "POST", body: { note } }), invalidatesTags: ["Mistri"] }),
    suggestWorkTypes: builder.query({ query: (q) => ({ url: `${MISTRI}/work-types`, params: { q } }) }),
    createWorkType: builder.mutation({ query: (body) => ({ url: `${MISTRI}/work-types`, method: "POST", body }) }),
  }),
});

export const { useGetMyMistriProfileQuery, useSaveMistriProfileMutation, useSetMistriBusyMutation, useSaveMistriPhotosMutation, useGetMistriStatsQuery, useLazyGetMyMistriReviewsQuery, useReplyMistriReviewMutation, useFlagMistriReviewMutation, useSuggestWorkTypesQuery, useCreateWorkTypeMutation } = mistriApi;
