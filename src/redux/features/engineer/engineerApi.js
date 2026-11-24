'use client';

import { apiSlice } from "@/redux/api/apiSlice";
import { ENGINEER } from "@/utils/url";

// ইঞ্জিনিয়ার ও নির্মাণের নিজের portal — প্রোফাইল, প্রকল্প, সেরা কাজ, গ্রাহকের মতামত, রেটিং, হিসাব
export const engineerApi = apiSlice.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    getMyEngineerProfile: builder.query({ query: () => `${ENGINEER}/me`, providesTags: ["Engineer"] }),
    saveEngineerProfile: builder.mutation({ query: (body) => ({ url: `${ENGINEER}/me`, method: "PUT", body }), invalidatesTags: ["Engineer"] }),
    setEngineerBusy: builder.mutation({ query: (isBusy) => ({ url: `${ENGINEER}/me/busy`, method: "PATCH", body: { isBusy } }), invalidatesTags: ["Engineer"] }),
    setEngineerFeatured: builder.mutation({ query: (projects) => ({ url: `${ENGINEER}/me/featured`, method: "PUT", body: { projects } }), invalidatesTags: ["Engineer"] }),
    getEngineerStats: builder.query({ query: () => `${ENGINEER}/me/stats`, providesTags: ["Engineer"] }),
    getMyEngineerReviews: builder.query({ query: (cursor) => ({ url: `${ENGINEER}/me/reviews`, params: cursor ? { cursor } : {} }), providesTags: ["Engineer"] }),
    replyEngineerReview: builder.mutation({ query: ({ id, text }) => ({ url: `${ENGINEER}/me/reviews/${id}/reply`, method: "POST", body: { text } }), invalidatesTags: ["Engineer"] }),
    flagEngineerReview: builder.mutation({ query: ({ id, note }) => ({ url: `${ENGINEER}/me/reviews/${id}/flag`, method: "POST", body: { note } }), invalidatesTags: ["Engineer"] }),
    getMyProjects: builder.query({ query: () => `${ENGINEER}/projects`, providesTags: ["Engineer"] }),
    getMyProject: builder.query({ query: (id) => `${ENGINEER}/projects/${id}`, providesTags: ["Engineer"] }),
    createProject: builder.mutation({ query: (body) => ({ url: `${ENGINEER}/projects`, method: "POST", body }), invalidatesTags: ["Engineer"] }),
    updateProject: builder.mutation({ query: ({ id, ...body }) => ({ url: `${ENGINEER}/projects/${id}`, method: "PUT", body }), invalidatesTags: ["Engineer"] }),
    deleteProject: builder.mutation({ query: (id) => ({ url: `${ENGINEER}/projects/${id}`, method: "DELETE" }), invalidatesTags: ["Engineer"] }),
    requestProjectFeedback: builder.mutation({ query: ({ id, ...body }) => ({ url: `${ENGINEER}/projects/${id}/feedback`, method: "POST", body }), invalidatesTags: ["Engineer"] }),
  }),
});

export const {
  useGetMyEngineerProfileQuery,
  useSaveEngineerProfileMutation,
  useSetEngineerBusyMutation,
  useSetEngineerFeaturedMutation,
  useGetEngineerStatsQuery,
  useLazyGetMyEngineerReviewsQuery,
  useReplyEngineerReviewMutation,
  useFlagEngineerReviewMutation,
  useGetMyProjectsQuery,
  useGetMyProjectQuery,
  useCreateProjectMutation,
  useUpdateProjectMutation,
  useDeleteProjectMutation,
  useRequestProjectFeedbackMutation,
} = engineerApi;
