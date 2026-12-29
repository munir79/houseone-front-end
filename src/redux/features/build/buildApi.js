'use client';

import { apiSlice } from "@/redux/api/apiSlice";
import { BUILD, ENGINEER } from "@/utils/url";

// প্রকল্প পোস্ট — গ্রাহকের দিক (পোস্ট, সাড়া, যোগাযোগ, কাজ দেওয়া) আর ইঞ্জিনিয়ারের দিক (নতুন প্রকল্প, "আমি আগ্রহী")
const post = (code) => [{ type: "Build", id: code }, "Build", "Badge"];

export const buildApi = apiSlice.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    getMyBuildPosts: builder.query({ query: () => BUILD, providesTags: ["Build"] }),
    getMyBuildPost: builder.query({ query: (code) => `${BUILD}/${code}`, providesTags: (result, error, code) => [{ type: "Build", id: code }] }),
    createBuildPost: builder.mutation({ query: (body) => ({ url: BUILD, method: "POST", body }), invalidatesTags: ["Build"] }),
    contactBuildProvider: builder.mutation({ query: ({ code, responseId }) => ({ url: `${BUILD}/${code}/responses/${responseId}/contact`, method: "POST" }), invalidatesTags: (result, error, { code }) => post(code) }),
    hireBuildProvider: builder.mutation({ query: ({ code, responseId }) => ({ url: `${BUILD}/${code}/responses/${responseId}/hire`, method: "POST" }), invalidatesTags: (result, error, { code }) => post(code) }),
    // সরাসরি অনুরোধ — সবার কাছে পাঠানো
    openBuildToAll: builder.mutation({ query: (code) => ({ url: `${BUILD}/${code}/open-to-all`, method: "POST" }), invalidatesTags: (result, error, code) => post(code) }),
    closeBuildPost: builder.mutation({ query: (code) => ({ url: `${BUILD}/${code}/close`, method: "POST" }), invalidatesTags: (result, error, code) => post(code) }),
    rateBuildPost: builder.mutation({ query: ({ code, ...body }) => ({ url: `${BUILD}/${code}/rate`, method: "POST", body }), invalidatesTags: (result, error, { code }) => post(code) }),
    // ইঞ্জিনিয়ার
    getBuildFeed: builder.query({ query: () => `${ENGINEER}/posts`, providesTags: ["Build"] }),
    getBuildPostForProvider: builder.query({ query: (code) => `${ENGINEER}/posts/${code}`, providesTags: (result, error, code) => [{ type: "Build", id: code }] }),
    respondToBuildPost: builder.mutation({ query: ({ code, ...body }) => ({ url: `${ENGINEER}/posts/${code}/respond`, method: "POST", body }), invalidatesTags: (result, error, { code }) => post(code) }),
    withdrawBuildResponse: builder.mutation({ query: (code) => ({ url: `${ENGINEER}/posts/${code}/withdraw`, method: "POST" }), invalidatesTags: (result, error, code) => post(code) }),
    reportFakeBuildPost: builder.mutation({ query: (code) => ({ url: `${ENGINEER}/posts/${code}/fake`, method: "POST" }), invalidatesTags: (result, error, code) => post(code) }),
    getMyBuildResponses: builder.query({ query: () => `${ENGINEER}/responses`, providesTags: ["Build"] }),
    // "আমার সাড়া" — ট্যাব, খোঁজা, filter, পাতা; শেষ হওয়াগুলো সরানো
    getEngineerResponseBoard: builder.query({ query: (params) => ({ url: `${ENGINEER}/responses/board`, params }), providesTags: ["Build"] }),
    hideEngineerResponses: builder.mutation({ query: (body) => ({ url: `${ENGINEER}/responses/hide`, method: "POST", body }), invalidatesTags: ["Build"] }),
  }),
});

export const {
  useGetMyBuildPostsQuery,
  useGetMyBuildPostQuery,
  useCreateBuildPostMutation,
  useContactBuildProviderMutation,
  useHireBuildProviderMutation,
  useCloseBuildPostMutation,
  useOpenBuildToAllMutation,
  useRateBuildPostMutation,
  useGetBuildFeedQuery,
  useGetBuildPostForProviderQuery,
  useRespondToBuildPostMutation,
  useWithdrawBuildResponseMutation,
  useReportFakeBuildPostMutation,
  useGetMyBuildResponsesQuery,
  useGetEngineerResponseBoardQuery,
  useHideEngineerResponsesMutation,
} = buildApi;
