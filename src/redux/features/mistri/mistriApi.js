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
    getMistriVerification: builder.query({ query: () => `${MISTRI}/verification`, providesTags: ["Mistri"] }),
    submitMistriDocument: builder.mutation({ query: ({ doc, ...body }) => ({ url: `${MISTRI}/verification/${doc}`, method: "PUT", body }), invalidatesTags: ["Mistri"] }),
    withdrawMistriDocument: builder.mutation({ query: (doc) => ({ url: `${MISTRI}/verification/${doc}`, method: "DELETE" }), invalidatesTags: ["Mistri"] }),
    getMistriInsights: builder.query({ query: (days) => ({ url: `${MISTRI}/me/insights`, params: { days } }), providesTags: ["Mistri", "Job"] }),
    getMistriPlan: builder.query({ query: () => `${MISTRI}/me/plan`, providesTags: ["Mistri"] }),
    getMistriDashboard: builder.query({ query: () => `${MISTRI}/me/dashboard`, providesTags: ["Mistri", "Job", "Badge"] }),
    getMistriStats: builder.query({ query: () => `${MISTRI}/me/stats`, providesTags: ["Mistri"] }),
    getMyMistriReviews: builder.query({ query: (cursor) => ({ url: `${MISTRI}/me/reviews`, params: cursor ? { cursor } : {} }), providesTags: ["Mistri"] }),
    replyMistriReview: builder.mutation({ query: ({ id, text }) => ({ url: `${MISTRI}/me/reviews/${id}/reply`, method: "POST", body: { text } }), invalidatesTags: ["Mistri"] }),
    // menu এর লাল সংখ্যা
    getMistriBadges: builder.query({ query: () => `${MISTRI}/badges`, providesTags: ["Badge"] }),
    markMistriSeen: builder.mutation({ query: (key) => ({ url: `${MISTRI}/badges/seen`, method: "POST", body: { key } }), invalidatesTags: ["Badge"] }),
    flagMistriReview: builder.mutation({ query: ({ id, note }) => ({ url: `${MISTRI}/me/reviews/${id}/flag`, method: "POST", body: { note } }), invalidatesTags: ["Mistri"] }),
    suggestWorkTypes: builder.query({ query: (q) => ({ url: `${MISTRI}/work-types`, params: { q } }) }),
    createWorkType: builder.mutation({ query: (body) => ({ url: `${MISTRI}/work-types`, method: "POST", body }) }),
  }),
});

export const { useGetMyMistriProfileQuery, useSaveMistriProfileMutation, useSetMistriBusyMutation, useSaveMistriPhotosMutation, useGetMistriDashboardQuery, useGetMistriPlanQuery, useGetMistriInsightsQuery, useGetMistriVerificationQuery, useSubmitMistriDocumentMutation, useWithdrawMistriDocumentMutation, useGetMistriStatsQuery, useLazyGetMyMistriReviewsQuery, useReplyMistriReviewMutation, useFlagMistriReviewMutation, useSuggestWorkTypesQuery, useCreateWorkTypeMutation, useGetMistriBadgesQuery, useMarkMistriSeenMutation } = mistriApi;
