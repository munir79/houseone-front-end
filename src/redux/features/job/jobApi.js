'use client';

import { apiSlice } from "@/redux/api/apiSlice";
import { JOB, MISTRI } from "@/utils/url";

// মিস্ত্রির কাজ পোস্ট — গ্রাহকের দিক (পোস্ট, সাড়া দেখা, যোগাযোগ, কাজ দেওয়া) আর মিস্ত্রির দিক (কাছের কাজ, "আমি পারব")
const job = (code) => [{ type: "Job", id: code }, "Job", "Badge"];

export const jobApi = apiSlice.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    getMyJobPosts: builder.query({ query: () => JOB, providesTags: ["Job"] }),
    getMyJobPost: builder.query({ query: (code) => `${JOB}/${code}`, providesTags: (result, error, code) => [{ type: "Job", id: code }] }),
    createJobPost: builder.mutation({ query: (body) => ({ url: JOB, method: "POST", body }), invalidatesTags: ["Job"] }),
    contactJobMistri: builder.mutation({ query: ({ code, responseId }) => ({ url: `${JOB}/${code}/responses/${responseId}/contact`, method: "POST" }), invalidatesTags: (result, error, { code }) => job(code) }),
    hireJobMistri: builder.mutation({ query: ({ code, responseId }) => ({ url: `${JOB}/${code}/responses/${responseId}/hire`, method: "POST" }), invalidatesTags: (result, error, { code }) => job(code) }),
    reportJobNoShow: builder.mutation({ query: ({ code, responseId }) => ({ url: `${JOB}/${code}/responses/${responseId}/no-show`, method: "POST" }), invalidatesTags: (result, error, { code }) => job(code) }),
    // সরাসরি অনুরোধ — সবার কাছে পাঠানো
    openJobToAll: builder.mutation({ query: (code) => ({ url: `${JOB}/${code}/open-to-all`, method: "POST" }), invalidatesTags: (result, error, code) => job(code) }),
    closeJobPost: builder.mutation({ query: (code) => ({ url: `${JOB}/${code}/close`, method: "POST" }), invalidatesTags: (result, error, code) => job(code) }),
    rateJobPost: builder.mutation({ query: ({ code, ...body }) => ({ url: `${JOB}/${code}/rate`, method: "POST", body }), invalidatesTags: (result, error, { code }) => job(code) }),
    // মিস্ত্রি
    getNearbyJobs: builder.query({ query: () => `${MISTRI}/jobs`, providesTags: ["Job"] }),
    getJobForMistri: builder.query({ query: (code) => `${MISTRI}/jobs/${code}`, providesTags: (result, error, code) => [{ type: "Job", id: code }] }),
    respondToJob: builder.mutation({ query: ({ code, ...body }) => ({ url: `${MISTRI}/jobs/${code}/respond`, method: "POST", body }), invalidatesTags: (result, error, { code }) => job(code) }),
    withdrawJobResponse: builder.mutation({ query: (code) => ({ url: `${MISTRI}/jobs/${code}/withdraw`, method: "POST" }), invalidatesTags: (result, error, code) => job(code) }),
    reportFakeJob: builder.mutation({ query: (code) => ({ url: `${MISTRI}/jobs/${code}/fake`, method: "POST" }), invalidatesTags: (result, error, code) => job(code) }),
    getMyJobResponses: builder.query({ query: () => `${MISTRI}/responses`, providesTags: ["Job"] }),
    // "আমার সাড়া" — ট্যাব, খোঁজা, filter, পাতা; শেষ হওয়াগুলো সরানো
    getMistriResponseBoard: builder.query({ query: (params) => ({ url: `${MISTRI}/responses/board`, params }), providesTags: ["Job"] }),
    hideMistriResponses: builder.mutation({ query: (body) => ({ url: `${MISTRI}/responses/hide`, method: "POST", body }), invalidatesTags: ["Job"] }),
  }),
});

export const {
  useGetMyJobPostsQuery,
  useGetMyJobPostQuery,
  useCreateJobPostMutation,
  useContactJobMistriMutation,
  useHireJobMistriMutation,
  useReportJobNoShowMutation,
  useCloseJobPostMutation,
  useOpenJobToAllMutation,
  useRateJobPostMutation,
  useGetNearbyJobsQuery,
  useGetJobForMistriQuery,
  useRespondToJobMutation,
  useWithdrawJobResponseMutation,
  useReportFakeJobMutation,
  useGetMyJobResponsesQuery,
  useGetMistriResponseBoardQuery,
  useHideMistriResponsesMutation,
} = jobApi;
