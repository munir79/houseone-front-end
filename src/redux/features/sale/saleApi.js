'use client';

import { apiSlice } from "@/redux/api/apiSlice";
import { SALE } from "@/utils/url";

// কেনা-বেচা — মালিকের নিজের পোস্ট (তালিকা, নতুন, বদল, আবার চালু, বিক্রি, মোছা)
export const saleApi = apiSlice.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    getMySales: builder.query({ query: () => SALE, providesTags: ["Sale"] }),
    createSale: builder.mutation({ query: (body) => ({ url: SALE, method: "POST", body }), invalidatesTags: ["Sale"] }),
    updateSale: builder.mutation({ query: ({ id, ...body }) => ({ url: `${SALE}/${id}`, method: "PATCH", body }), invalidatesTags: ["Sale"] }),
    renewSale: builder.mutation({ query: (id) => ({ url: `${SALE}/${id}/renew`, method: "POST" }), invalidatesTags: ["Sale"] }),
    markSaleSold: builder.mutation({ query: (id) => ({ url: `${SALE}/${id}/sold`, method: "POST" }), invalidatesTags: ["Sale"] }),
    deleteSale: builder.mutation({ query: (id) => ({ url: `${SALE}/${id}`, method: "DELETE" }), invalidatesTags: ["Sale"] }),
  }),
});

export const { useGetMySalesQuery, useCreateSaleMutation, useUpdateSaleMutation, useRenewSaleMutation, useMarkSaleSoldMutation, useDeleteSaleMutation } = saleApi;
