'use client';

import { apiSlice } from "@/redux/api/apiSlice";
import { BILLING_CHECKOUT, BILLING_KEPT, BILLING_OUTSIDE, BILLING_PAYMENTS, MY_BILLING, PUBLIC_BILLING_PLANS } from "@/utils/url";

export const billingApi = apiSlice.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    //1. MY PACKAGES — বাড়িওয়ালার বাড়ি আর মার্কেট, provider দের নিজের portal
    getMyBilling: builder.query({
      query: () => MY_BILLING,
      providesTags: ["Billing"],
    }),

    //2. START bKash PAYMENT — উত্তরে bkashURL, সেখানে পাঠানো হয়
    startCheckout: builder.mutation({
      query: (body) => ({ url: BILLING_CHECKOUT, method: "POST", body }),
    }),

    //3. PAYMENT HISTORY
    getBillingPayments: builder.query({
      query: () => BILLING_PAYMENTS,
      providesTags: ["Billing"],
    }),

    //4. OUTSIDE YOUR PLAN — কোন বাড়ি আর ফ্ল্যাট package এর বাইরে (চিহ্ন দেখাতে)
    getPlanOutside: builder.query({
      query: () => BILLING_OUTSIDE,
      providesTags: ["Billing", "Property", "Unit", "Tenancy"],
    }),

    //6. KEEP THESE PLACES — সীমার বেশি বাড়ি থাকলে কোনগুলো চালু
    setKeptPlaces: builder.mutation({
      query: (body) => ({ url: BILLING_KEPT, method: "PUT", body }),
      invalidatesTags: ["Billing"],
    }),

    //7. ALL PRICES — public দামের তালিকা ("My Plan" এ হিসাব)
    getBillingPlans: builder.query({
      query: () => PUBLIC_BILLING_PLANS,
    }),

    //5. ONE PAYMENT — ফলাফল পাতা ও রসিদ
    getBillingPayment: builder.query({
      query: (invoice) => `${BILLING_PAYMENTS}/${encodeURIComponent(invoice)}`,
      providesTags: ["Billing"],
    }),
  }),
});

export const { useGetMyBillingQuery, useStartCheckoutMutation, useGetBillingPaymentsQuery, useGetBillingPaymentQuery, useGetPlanOutsideQuery, useSetKeptPlacesMutation, useGetBillingPlansQuery } = billingApi;
