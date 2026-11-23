'use client';

import { apiSlice } from "@/redux/api/apiSlice";
import { API_BASE_URL } from "@/utils/url";

const SAMITY = API_BASE_URL + "samity";
const at = (id, path = "") => `${SAMITY}/${id}${path}`;

// সমিতির সংগঠন (কমিটি, পদ) বদলালে "Samity"; টাকার কিছু বদলালে "SamityMoney" — Realtime এও একই tag
const ORG = ["Samity"];
const MONEY = ["Samity", "SamityMoney"];

export const samityApi = apiSlice.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    // ===== সমিতি ও দাওয়াত =====
    getMySamities: builder.query({ query: () => SAMITY, providesTags: ORG }),
    getSamityInvites: builder.query({ query: () => `${SAMITY}/invites`, providesTags: ORG }),
    createSamity: builder.mutation({ query: (body) => ({ url: SAMITY, method: "POST", body }), invalidatesTags: [...ORG, "User"] }),
    answerSamityInvite: builder.mutation({ query: ({ id, accept }) => ({ url: `${SAMITY}/invites/${id}/${accept ? "accept" : "decline"}`, method: "POST" }), invalidatesTags: [...ORG, "User"] }),
    getSamity: builder.query({ query: (id) => at(id), providesTags: ORG }),
    updateSamity: builder.mutation({ query: ({ id, ...body }) => ({ url: at(id), method: "PATCH", body }), invalidatesTags: MONEY }),
    getSamityLogs: builder.query({ query: (id) => at(id, "/logs"), providesTags: MONEY }),

    // ===== কমিটি ও পদ =====
    inviteSamityMember: builder.mutation({ query: ({ id, ...body }) => ({ url: at(id, "/members"), method: "POST", body }), invalidatesTags: ORG }),
    resendSamityInvite: builder.mutation({ query: ({ id, memberId }) => ({ url: at(id, `/members/${memberId}/resend`), method: "POST" }), invalidatesTags: ORG }),
    updateSamityMember: builder.mutation({ query: ({ id, memberId, roles }) => ({ url: at(id, `/members/${memberId}`), method: "PATCH", body: { roles } }), invalidatesTags: ORG }),
    removeSamityMember: builder.mutation({ query: ({ id, memberId }) => ({ url: at(id, `/members/${memberId}`), method: "DELETE" }), invalidatesTags: ORG }),
    createSamityRole: builder.mutation({ query: ({ id, ...body }) => ({ url: at(id, "/roles"), method: "POST", body }), invalidatesTags: ORG }),
    updateSamityRole: builder.mutation({ query: ({ id, roleId, ...body }) => ({ url: at(id, `/roles/${roleId}`), method: "PATCH", body }), invalidatesTags: ORG }),
    deleteSamityRole: builder.mutation({ query: ({ id, roleId, moveTo }) => ({ url: at(id, `/roles/${roleId}/delete`), method: "POST", body: { moveTo } }), invalidatesTags: ORG }),

    // ===== দোকান =====
    getSamityShops: builder.query({ query: (id) => at(id, "/shops"), providesTags: MONEY }),
    getSamityShop: builder.query({ query: ({ id, shopId }) => at(id, `/shops/${shopId}`), providesTags: MONEY }),
    createSamityShop: builder.mutation({ query: ({ id, ...body }) => ({ url: at(id, "/shops"), method: "POST", body }), invalidatesTags: MONEY }),
    createSamityShops: builder.mutation({ query: ({ id, ...body }) => ({ url: at(id, "/shops/bulk"), method: "POST", body }), invalidatesTags: MONEY }),
    updateSamityShop: builder.mutation({ query: ({ id, shopId, ...body }) => ({ url: at(id, `/shops/${shopId}`), method: "PATCH", body }), invalidatesTags: MONEY }),
    deleteSamityShop: builder.mutation({ query: ({ id, shopId }) => ({ url: at(id, `/shops/${shopId}`), method: "DELETE" }), invalidatesTags: MONEY }),
    removeSamityShopPerson: builder.mutation({ query: ({ id, shopId, ...body }) => ({ url: at(id, `/shops/${shopId}/remove`), method: "POST", body }), invalidatesTags: MONEY }),
    addSamityShopPerson: builder.mutation({ query: ({ id, shopId, ...body }) => ({ url: at(id, `/shops/${shopId}/add`), method: "POST", body }), invalidatesTags: MONEY }),

    // ===== দেখার link ও নোটিশ =====
    createSamityPublicLink: builder.mutation({ query: (id) => ({ url: at(id, "/public-link"), method: "POST" }), invalidatesTags: ORG }),
    removeSamityPublicLink: builder.mutation({ query: (id) => ({ url: at(id, "/public-link"), method: "DELETE" }), invalidatesTags: ORG }),
    getSamityNotices: builder.query({ query: (id) => at(id, "/notices"), providesTags: ORG }),
    createSamityNotice: builder.mutation({ query: ({ id, ...body }) => ({ url: at(id, "/notices"), method: "POST", body }), invalidatesTags: ORG }),
    updateSamityNotice: builder.mutation({ query: ({ id, noticeId, ...body }) => ({ url: at(id, `/notices/${noticeId}`), method: "PATCH", body }), invalidatesTags: ORG }),
    hideSamityNotice: builder.mutation({ query: ({ id, noticeId, hidden }) => ({ url: at(id, `/notices/${noticeId}/hide`), method: "POST", body: { hidden } }), invalidatesTags: ORG }),
    // login ছাড়া — সদস্যদের দেখার পাতা, দোকান মালিকের পাতা, রসিদ যাচাই
    getPublicSamity: builder.query({ query: (token) => `${API_BASE_URL}public/samity/${token}` }),
    getPublicSamityShop: builder.query({ query: (token) => `${API_BASE_URL}public/samity/shop/${token}` }),
    verifySamityReceipt: builder.query({ query: (code) => `${API_BASE_URL}public/samity/receipt/${code}` }),

    // ===== রিপোর্ট ও link =====
    getSamityYearReport: builder.query({ query: ({ id, year }) => ({ url: at(id, "/year-report"), params: { year } }), providesTags: MONEY }),
    createSamityShopLink: builder.mutation({ query: ({ id, shopId }) => ({ url: at(id, `/shops/${shopId}/link`), method: "POST" }), invalidatesTags: MONEY }),
    getSamityReceiptCode: builder.mutation({ query: ({ id, receiptId }) => ({ url: at(id, `/receipts/${receiptId}/code`), method: "POST" }) }),

    // ===== চাঁদা, রসিদ, খরচ =====
    getSamityBills: builder.query({ query: ({ id, month }) => ({ url: at(id, "/bills"), params: { month } }), providesTags: MONEY }),
    generateSamityBills: builder.mutation({ query: ({ id, month }) => ({ url: at(id, "/bills"), method: "POST", body: { month } }), invalidatesTags: MONEY }),
    getSamityDues: builder.query({ query: (id) => at(id, "/dues"), providesTags: MONEY }),
    getSamityReceipts: builder.query({ query: ({ id, month }) => ({ url: at(id, "/receipts"), params: { month } }), providesTags: MONEY }),
    collectSamityFee: builder.mutation({ query: ({ id, ...body }) => ({ url: at(id, "/receipts"), method: "POST", body }), invalidatesTags: MONEY }),
    voidSamityReceipt: builder.mutation({ query: ({ id, receiptId, reason }) => ({ url: at(id, `/receipts/${receiptId}/void`), method: "POST", body: { reason } }), invalidatesTags: MONEY }),
    getSamityExpenses: builder.query({ query: ({ id, month }) => ({ url: at(id, "/expenses"), params: { month } }), providesTags: MONEY }),
    addSamityExpense: builder.mutation({ query: ({ id, ...body }) => ({ url: at(id, "/expenses"), method: "POST", body }), invalidatesTags: MONEY }),
    voidSamityExpense: builder.mutation({ query: ({ id, expenseId, reason }) => ({ url: at(id, `/expenses/${expenseId}/void`), method: "POST", body: { reason } }), invalidatesTags: MONEY }),

    // ===== বিশেষ চাঁদা =====
    getSamityLevies: builder.query({ query: (id) => at(id, "/levies"), providesTags: MONEY }),
    getSamityLevy: builder.query({ query: ({ id, levyId }) => at(id, `/levies/${levyId}`), providesTags: MONEY }),
    createSamityLevy: builder.mutation({ query: ({ id, ...body }) => ({ url: at(id, "/levies"), method: "POST", body }), invalidatesTags: MONEY }),
    deleteSamityLevy: builder.mutation({ query: ({ id, levyId }) => ({ url: at(id, `/levies/${levyId}`), method: "DELETE" }), invalidatesTags: MONEY }),

    // ===== account ও টাকা সরানো =====
    createSamityAccount: builder.mutation({ query: ({ id, ...body }) => ({ url: at(id, "/accounts"), method: "POST", body }), invalidatesTags: MONEY }),
    updateSamityAccount: builder.mutation({ query: ({ id, accountId, ...body }) => ({ url: at(id, `/accounts/${accountId}`), method: "PATCH", body }), invalidatesTags: MONEY }),
    deleteSamityAccount: builder.mutation({ query: ({ id, accountId }) => ({ url: at(id, `/accounts/${accountId}`), method: "DELETE" }), invalidatesTags: MONEY }),
    getSamityTransfers: builder.query({ query: ({ id, month }) => ({ url: at(id, "/transfers"), params: { month } }), providesTags: MONEY }),
    moveSamityMoney: builder.mutation({ query: ({ id, ...body }) => ({ url: at(id, "/transfers"), method: "POST", body }), invalidatesTags: MONEY }),
    voidSamityTransfer: builder.mutation({ query: ({ id, transferId, reason }) => ({ url: at(id, `/transfers/${transferId}/void`), method: "POST", body: { reason } }), invalidatesTags: MONEY }),
    getSamityPlaceLedger: builder.query({ query: ({ id, place, month }) => ({ url: at(id, "/places/ledger"), params: { place, month } }), providesTags: MONEY }),

    // ===== তহবিল ও মাস =====
    getSamityOverview: builder.query({ query: (id) => at(id, "/overview"), providesTags: MONEY }),
    getSamityMonths: builder.query({ query: (id) => at(id, "/months"), providesTags: MONEY }),
    getSamityMonth: builder.query({ query: ({ id, month }) => at(id, `/months/${month}`), providesTags: MONEY }),
    closeSamityMonth: builder.mutation({ query: ({ id, month }) => ({ url: at(id, `/months/${month}/close`), method: "POST" }), invalidatesTags: MONEY }),
    reopenSamityMonth: builder.mutation({ query: ({ id, month, reason }) => ({ url: at(id, `/months/${month}/reopen`), method: "POST", body: { reason } }), invalidatesTags: MONEY }),
    getSamityFeeBook: builder.query({ query: ({ id, year }) => ({ url: at(id, "/fee-book"), params: { year } }), providesTags: MONEY }),
  }),
});

export const {
  useGetMySamitiesQuery,
  useGetSamityInvitesQuery,
  useCreateSamityMutation,
  useAnswerSamityInviteMutation,
  useGetSamityQuery,
  useUpdateSamityMutation,
  useGetSamityLogsQuery,
  useInviteSamityMemberMutation,
  useResendSamityInviteMutation,
  useUpdateSamityMemberMutation,
  useRemoveSamityMemberMutation,
  useCreateSamityRoleMutation,
  useUpdateSamityRoleMutation,
  useDeleteSamityRoleMutation,
  useGetSamityShopsQuery,
  useGetSamityShopQuery,
  useCreateSamityShopMutation,
  useCreateSamityShopsMutation,
  useUpdateSamityShopMutation,
  useDeleteSamityShopMutation,
  useRemoveSamityShopPersonMutation,
  useAddSamityShopPersonMutation,
  useCreateSamityPublicLinkMutation,
  useRemoveSamityPublicLinkMutation,
  useGetSamityNoticesQuery,
  useCreateSamityNoticeMutation,
  useUpdateSamityNoticeMutation,
  useHideSamityNoticeMutation,
  useGetPublicSamityQuery,
  useGetPublicSamityShopQuery,
  useVerifySamityReceiptQuery,
  useGetSamityYearReportQuery,
  useCreateSamityShopLinkMutation,
  useGetSamityReceiptCodeMutation,
  useGetSamityBillsQuery,
  useGenerateSamityBillsMutation,
  useGetSamityDuesQuery,
  useGetSamityReceiptsQuery,
  useCollectSamityFeeMutation,
  useVoidSamityReceiptMutation,
  useGetSamityExpensesQuery,
  useAddSamityExpenseMutation,
  useVoidSamityExpenseMutation,
  useGetSamityLeviesQuery,
  useGetSamityLevyQuery,
  useCreateSamityLevyMutation,
  useDeleteSamityLevyMutation,
  useCreateSamityAccountMutation,
  useUpdateSamityAccountMutation,
  useDeleteSamityAccountMutation,
  useGetSamityTransfersQuery,
  useMoveSamityMoneyMutation,
  useVoidSamityTransferMutation,
  useGetSamityPlaceLedgerQuery,
  useGetSamityOverviewQuery,
  useGetSamityMonthsQuery,
  useGetSamityMonthQuery,
  useCloseSamityMonthMutation,
  useReopenSamityMonthMutation,
  useGetSamityFeeBookQuery,
} = samityApi;
