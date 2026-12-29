// Grihox এর দলের API — সাধারণ user এর token কখনো যায় না, নিজের token আর নিজের ঘর
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { clearStaffToken, getStaffToken } from "@/lib/staffStorage";
import { SYSTEM } from "@/utils/url";

const rawBaseQuery = fetchBaseQuery({
  baseUrl: SYSTEM,
  prepareHeaders: (headers) => {
    const token = getStaffToken();
    if (token) headers.set("Authorization", `Bearer ${token}`);
    return headers;
  },
});

// মেয়াদ শেষ বা অনুমতি নেই — login পাতায়
const baseQuery = async (args, api, extraOptions) => {
  const token = getStaffToken();
  const result = await rawBaseQuery(args, api, extraOptions);
  if (result.error?.status === 401 && token) {
    clearStaffToken();
    window.location.replace("/system-access/login");
  }
  return result;
};

export const staffApi = createApi({
  reducerPath: "staffApi",
  baseQuery,
  tagTypes: ["Staff", "Overview", "Ticket", "Report", "Verification", "Billing", "User", "WorkType", "StaffLog"],
  endpoints: (builder) => ({
    staffLogin: builder.mutation({ query: (body) => ({ url: "/login", method: "POST", body }) }),
    staffVerify: builder.mutation({ query: (body) => ({ url: "/login/verify", method: "POST", body }) }),
    getStaffMe: builder.query({ query: () => "/me", providesTags: ["Staff"] }),
    // নিজের password বদল — ধাপ ১ email এ কোড, ধাপ ২ কোড দিয়ে বদল
    startStaffPassword: builder.mutation({ query: (body) => ({ url: "/password", method: "POST", body }) }),
    finishStaffPassword: builder.mutation({ query: (body) => ({ url: "/password/verify", method: "POST", body }) }),
    getStaffOverview: builder.query({ query: () => "/overview", providesTags: ["Overview"] }),
    // রিপোর্ট ও পোস্ট নিয়ন্ত্রণ — area: profiles | posts | reviews; action: clear, suspend, restore, dismiss, remove, hide, keep
    getStaffReports: builder.query({ query: (params) => ({ url: "/reports", params }), providesTags: ["Report"] }),
    getStaffReportCount: builder.query({ query: () => "/reports/count", providesTags: ["Report"] }),
    actOnReport: builder.mutation({ query: ({ area, kind, id, action, reason }) => ({ url: `/reports/${area}/${kind}/${id}/${action}`, method: "POST", body: { reason } }), invalidatesTags: ["Report", "Overview"] }),
    // কাগজ যাচাই — ফাইল আর নম্বর দেখা আলাদা অনুরোধে (দলের log এ লেখা হয়)
    getStaffVerifications: builder.query({ query: (params) => ({ url: "/verifications", params }), providesTags: ["Verification"] }),
    getStaffVerificationCount: builder.query({ query: () => "/verifications/count", providesTags: ["Verification"] }),
    getStaffVerification: builder.query({ query: (id) => `/verifications/${id}`, providesTags: ["Verification"] }),
    openVerificationFiles: builder.mutation({ query: (id) => ({ url: `/verifications/${id}/files`, method: "POST" }) }),
    showVerificationNumber: builder.mutation({ query: (id) => ({ url: `/verifications/${id}/number`, method: "POST" }) }),
    decideVerification: builder.mutation({ query: ({ id, action, ...body }) => ({ url: `/verifications/${id}/${action}`, method: "POST", body }), invalidatesTags: ["Verification", "Overview"] }),
    // Billing — switch দুই ধাপে (শব্দ, তারপর email কোড); payment দেখা support ও পারেন
    getBillingSwitch: builder.query({ query: () => "/billing/switch", providesTags: ["Billing"] }),
    startBillingSwitch: builder.mutation({ query: (body) => ({ url: "/billing/switch", method: "POST", body }) }),
    finishBillingSwitch: builder.mutation({ query: (body) => ({ url: "/billing/switch/verify", method: "POST", body }), invalidatesTags: ["Billing", "Overview"] }),
    getBillingRevenue: builder.query({ query: () => "/billing/revenue", providesTags: ["Billing"] }),
    getBillingPayments: builder.query({ query: (params) => ({ url: "/billing/payments", params }), providesTags: ["Billing"] }),
    checkBillingPayment: builder.mutation({ query: (id) => ({ url: `/billing/payments/${id}/check`, method: "POST" }), invalidatesTags: ["Billing", "Overview"] }),
    getBillingPlans: builder.query({ query: () => "/billing/plans", providesTags: ["Billing"] }),
    findBillingUsers: builder.query({ query: (q) => ({ url: "/billing/plans/users", params: { q } }), providesTags: ["Billing"] }),
    giftBillingTime: builder.mutation({ query: (body) => ({ url: "/billing/gift", method: "POST", body }), invalidatesTags: ["Billing", "User"] }),
    // Users — দেখা, বন্ধ/চালু (শুধু super)
    getStaffUsers: builder.query({ query: (params) => ({ url: "/users", params }), providesTags: ["User"] }),
    getStaffUser: builder.query({ query: (id) => `/users/${id}`, providesTags: ["User"] }),
    setUserActive: builder.mutation({ query: ({ id, action, reason }) => ({ url: `/users/${id}/${action}`, method: "POST", body: { reason } }), invalidatesTags: ["User", "Overview", "Report"] }),
    // মিস্ত্রির কাজের ধরন — শুধু super
    getWorkTypes: builder.query({ query: () => "/work-types", providesTags: ["WorkType"] }),
    addWorkType: builder.mutation({ query: (body) => ({ url: "/work-types", method: "POST", body }), invalidatesTags: ["WorkType"] }),
    updateWorkType: builder.mutation({ query: ({ id, ...body }) => ({ url: `/work-types/${id}`, method: "PATCH", body }), invalidatesTags: ["WorkType"] }),
    mergeWorkType: builder.mutation({ query: ({ id, into }) => ({ url: `/work-types/${id}/merge`, method: "POST", body: { into } }), invalidatesTags: ["WorkType"] }),
    deleteWorkType: builder.mutation({ query: (id) => ({ url: `/work-types/${id}`, method: "DELETE" }), invalidatesTags: ["WorkType"] }),
    // দলের কাজের খাতা — শুধু super; পাতা খুললেই নতুন করে আনে
    getStaffLog: builder.query({ query: (params) => ({ url: "/log", params }), keepUnusedDataFor: 0 }),
    getStaffLogFilters: builder.query({ query: () => "/log/filters" }),
    // Support ticket
    getStaffTickets: builder.query({ query: (params) => ({ url: "/tickets", params }), providesTags: ["Ticket"] }),
    getStaffTicketCount: builder.query({ query: () => "/tickets/count", providesTags: ["Ticket"] }),
    getStaffTicket: builder.query({ query: (code) => `/tickets/${code}`, providesTags: ["Ticket"] }),
    replyStaffTicket: builder.mutation({ query: ({ code, ...body }) => ({ url: `/tickets/${code}/reply`, method: "POST", body }), invalidatesTags: ["Ticket", "Overview"] }),
    closeStaffTicket: builder.mutation({ query: (code) => ({ url: `/tickets/${code}/close`, method: "POST" }), invalidatesTags: ["Ticket", "Overview"] }),
    reopenStaffTicket: builder.mutation({ query: (code) => ({ url: `/tickets/${code}/reopen`, method: "POST" }), invalidatesTags: ["Ticket", "Overview"] }),
  }),
});

export const { useStaffLoginMutation, useStaffVerifyMutation, useGetStaffMeQuery, useGetStaffOverviewQuery, useStartStaffPasswordMutation, useFinishStaffPasswordMutation, useGetStaffTicketsQuery, useGetStaffTicketCountQuery, useGetStaffTicketQuery, useReplyStaffTicketMutation, useCloseStaffTicketMutation, useReopenStaffTicketMutation, useGetStaffReportsQuery, useGetStaffReportCountQuery, useActOnReportMutation, useGetStaffVerificationsQuery, useGetStaffVerificationCountQuery, useGetStaffVerificationQuery, useOpenVerificationFilesMutation, useShowVerificationNumberMutation, useDecideVerificationMutation, useGetBillingSwitchQuery, useStartBillingSwitchMutation, useFinishBillingSwitchMutation, useGetBillingRevenueQuery, useGetBillingPaymentsQuery, useCheckBillingPaymentMutation, useGetBillingPlansQuery, useFindBillingUsersQuery, useGiftBillingTimeMutation, useGetStaffUsersQuery, useGetStaffUserQuery, useSetUserActiveMutation, useGetWorkTypesQuery, useAddWorkTypeMutation, useUpdateWorkTypeMutation, useMergeWorkTypeMutation, useDeleteWorkTypeMutation, useGetStaffLogQuery, useGetStaffLogFiltersQuery } = staffApi;
