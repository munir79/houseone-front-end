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
    // ড্যাশবোর্ড — একটা request এ সব; lead দেখা (Badge), সাড়া (Build) বা প্রোফাইল বদলালে নতুন করে
    getEngineerDashboard: builder.query({ query: () => `${ENGINEER}/me/dashboard`, providesTags: ["Engineer", "Badge", "Build"] }),
    // Plan & Rules — package, ব্যবহার, score
    getEngineerPlan: builder.query({ query: () => `${ENGINEER}/me/plan`, providesTags: ["Engineer", "Build"] }),
    // Insights — ৭ / ৩০ / ৯০ দিন, আগের সময়ের সাথে, funnel
    getEngineerInsights: builder.query({ query: (days) => ({ url: `${ENGINEER}/me/insights`, params: { days } }), providesTags: ["Engineer", "Build"] }),
    getEngineerStats: builder.query({ query: () => `${ENGINEER}/me/stats`, providesTags: ["Engineer"] }),
    getMyEngineerReviews: builder.query({ query: (cursor) => ({ url: `${ENGINEER}/me/reviews`, params: cursor ? { cursor } : {} }), providesTags: ["Engineer"] }),
    replyEngineerReview: builder.mutation({ query: ({ id, text }) => ({ url: `${ENGINEER}/me/reviews/${id}/reply`, method: "POST", body: { text } }), invalidatesTags: ["Engineer"] }),
    flagEngineerReview: builder.mutation({ query: ({ id, note }) => ({ url: `${ENGINEER}/me/reviews/${id}/flag`, method: "POST", body: { note } }), invalidatesTags: ["Engineer"] }),
    getMyProjects: builder.query({ query: (params) => ({ url: `${ENGINEER}/projects`, params: params ?? {} }), providesTags: ["Engineer"] }),
    getMyProject: builder.query({ query: (id) => `${ENGINEER}/projects/${id}`, providesTags: ["Engineer"] }),
    // প্রথম প্রকল্প যোগ বা শেষটা মোছায় lead এ সাড়া দেওয়া যায় কি না বদলায় — তাই lead (Build) ও
    createProject: builder.mutation({ query: (body) => ({ url: `${ENGINEER}/projects`, method: "POST", body }), invalidatesTags: ["Engineer", "Build"] }),
    updateProject: builder.mutation({ query: ({ id, ...body }) => ({ url: `${ENGINEER}/projects/${id}`, method: "PUT", body }), invalidatesTags: ["Engineer"] }),
    deleteProject: builder.mutation({ query: (id) => ({ url: `${ENGINEER}/projects/${id}`, method: "DELETE" }), invalidatesTags: ["Engineer", "Build"] }),
    // কাগজ যাচাই — NID আর পেশার কাগজ; যাচাই হলে প্রোফাইল আর score ও বদলায়
    getEngineerVerification: builder.query({ query: () => `${ENGINEER}/verification`, providesTags: ["Engineer"] }),
    submitEngineerDocument: builder.mutation({ query: ({ doc, ...body }) => ({ url: `${ENGINEER}/verification/${doc}`, method: "PUT", body }), invalidatesTags: ["Engineer"] }),
    withdrawEngineerDocument: builder.mutation({ query: (doc) => ({ url: `${ENGINEER}/verification/${doc}`, method: "DELETE" }), invalidatesTags: ["Engineer"] }),
    // Client Book — নিজের গ্রাহকের খাতা
    getEngineerClients: builder.query({ query: (params) => ({ url: `${ENGINEER}/clients`, params: params ?? {} }), providesTags: ["EngineerClient"] }),
    getEngineerClient: builder.query({ query: (id) => `${ENGINEER}/clients/${id}`, providesTags: ["EngineerClient"] }),
    createEngineerClient: builder.mutation({ query: (body) => ({ url: `${ENGINEER}/clients`, method: "POST", body }), invalidatesTags: ["EngineerClient"] }),
    updateEngineerClient: builder.mutation({ query: ({ id, ...body }) => ({ url: `${ENGINEER}/clients/${id}`, method: "PUT", body }), invalidatesTags: ["EngineerClient"] }),
    addEngineerClientNote: builder.mutation({ query: ({ id, text }) => ({ url: `${ENGINEER}/clients/${id}/notes`, method: "POST", body: { text } }), invalidatesTags: ["EngineerClient"] }),
    doneEngineerFollowUp: builder.mutation({ query: ({ id, ...body }) => ({ url: `${ENGINEER}/clients/${id}/follow-up`, method: "POST", body }), invalidatesTags: ["EngineerClient"] }),
    deleteEngineerClient: builder.mutation({ query: (id) => ({ url: `${ENGINEER}/clients/${id}`, method: "DELETE" }), invalidatesTags: ["EngineerClient"] }),
    // প্রতিষ্ঠানের দল — শুধু company
    getEngineerTeam: builder.query({ query: () => `${ENGINEER}/team`, providesTags: ["Engineer"] }),
    addTeamMember: builder.mutation({ query: (body) => ({ url: `${ENGINEER}/team`, method: "POST", body }), invalidatesTags: ["Engineer"] }),
    updateTeamMember: builder.mutation({ query: ({ id, ...body }) => ({ url: `${ENGINEER}/team/${id}`, method: "PUT", body }), invalidatesTags: ["Engineer"] }),
    removeTeamMember: builder.mutation({ query: (id) => ({ url: `${ENGINEER}/team/${id}`, method: "DELETE" }), invalidatesTags: ["Engineer"] }),
    moveTeamMember: builder.mutation({ query: ({ id, position }) => ({ url: `${ENGINEER}/team/${id}/position`, method: "PUT", body: { position } }), invalidatesTags: ["Engineer"] }),
    createTeamDesignation: builder.mutation({ query: (name) => ({ url: `${ENGINEER}/team/designations`, method: "POST", body: { name } }), invalidatesTags: ["Engineer"] }),
    deleteTeamDesignation: builder.mutation({ query: (name) => ({ url: `${ENGINEER}/team/designations`, method: "DELETE", body: { name } }), invalidatesTags: ["Engineer"] }),
    // Company profile PDF এর তথ্য
    getEngineerBrochure: builder.query({ query: () => `${ENGINEER}/me/brochure`, providesTags: ["Engineer"] }),
    // মতামত চাওয়ার হিসাব — তালিকা, মনে করানো, বাতিল
    getFeedbackRequests: builder.query({ query: (params) => ({ url: `${ENGINEER}/feedback-requests`, params: params ?? {} }), providesTags: ["Engineer"] }),
    remindFeedbackRequest: builder.mutation({ query: (id) => ({ url: `${ENGINEER}/feedback-requests/${id}/remind`, method: "POST" }), invalidatesTags: ["Engineer"] }),
    cancelFeedbackRequest: builder.mutation({ query: (id) => ({ url: `${ENGINEER}/feedback-requests/${id}/cancel`, method: "POST" }), invalidatesTags: ["Engineer"] }),
    // সাড়ার জমানো লেখা — সর্বোচ্চ ৫টা
    getResponseTemplates: builder.query({ query: () => `${ENGINEER}/templates`, providesTags: ["EngineerTemplate"] }),
    createResponseTemplate: builder.mutation({ query: (body) => ({ url: `${ENGINEER}/templates`, method: "POST", body }), invalidatesTags: ["EngineerTemplate"] }),
    updateResponseTemplate: builder.mutation({ query: ({ id, ...body }) => ({ url: `${ENGINEER}/templates/${id}`, method: "PUT", body }), invalidatesTags: ["EngineerTemplate"] }),
    deleteResponseTemplate: builder.mutation({ query: (id) => ({ url: `${ENGINEER}/templates/${id}`, method: "DELETE" }), invalidatesTags: ["EngineerTemplate"] }),
    // menu এর লাল সংখ্যা
    getEngineerBadges: builder.query({ query: () => `${ENGINEER}/badges`, providesTags: ["Badge"] }),
    markEngineerSeen: builder.mutation({ query: (key) => ({ url: `${ENGINEER}/badges/seen`, method: "POST", body: { key } }), invalidatesTags: ["Badge"] }),
    requestProjectFeedback: builder.mutation({ query: ({ id, ...body }) => ({ url: `${ENGINEER}/projects/${id}/feedback`, method: "POST", body }), invalidatesTags: ["Engineer"] }),
  }),
});

export const {
  useGetMyEngineerProfileQuery,
  useSaveEngineerProfileMutation,
  useSetEngineerBusyMutation,
  useSetEngineerFeaturedMutation,
  useGetEngineerDashboardQuery,
  useGetEngineerPlanQuery,
  useGetEngineerInsightsQuery,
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
  useGetEngineerBadgesQuery,
  useMarkEngineerSeenMutation,
  useGetEngineerVerificationQuery,
  useSubmitEngineerDocumentMutation,
  useWithdrawEngineerDocumentMutation,
  useGetResponseTemplatesQuery,
  useGetFeedbackRequestsQuery,
  useGetEngineerBrochureQuery,
  useGetEngineerTeamQuery,
  useGetEngineerClientsQuery,
  useGetEngineerClientQuery,
  useCreateEngineerClientMutation,
  useUpdateEngineerClientMutation,
  useAddEngineerClientNoteMutation,
  useDoneEngineerFollowUpMutation,
  useDeleteEngineerClientMutation,
  useAddTeamMemberMutation,
  useUpdateTeamMemberMutation,
  useRemoveTeamMemberMutation,
  useMoveTeamMemberMutation,
  useCreateTeamDesignationMutation,
  useDeleteTeamDesignationMutation,
  useRemindFeedbackRequestMutation,
  useCancelFeedbackRequestMutation,
  useCreateResponseTemplateMutation,
  useUpdateResponseTemplateMutation,
  useDeleteResponseTemplateMutation,
} = engineerApi;
