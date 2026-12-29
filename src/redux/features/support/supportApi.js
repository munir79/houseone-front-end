'use client';

import { apiSlice } from "@/redux/api/apiSlice";
import { SUPPORT_TICKETS } from "@/utils/url";

export const supportApi = apiSlice.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    //1. MY TICKETS
    getMyTickets: builder.query({
      query: () => SUPPORT_TICKETS,
      providesTags: ["Support"],
    }),

    //2. ONE TICKET — কথোপকথন
    getMyTicket: builder.query({
      query: (code) => `${SUPPORT_TICKETS}/${encodeURIComponent(code)}`,
      providesTags: ["Support"],
    }),

    //3. REPORT A PROBLEM
    createTicket: builder.mutation({
      query: (body) => ({ url: SUPPORT_TICKETS, method: "POST", body }),
      invalidatesTags: ["Support"],
    }),

    //4. ADD A MESSAGE
    replyTicket: builder.mutation({
      query: ({ code, message }) => ({ url: `${SUPPORT_TICKETS}/${encodeURIComponent(code)}/reply`, method: "POST", body: { message } }),
      invalidatesTags: ["Support"],
    }),

    //5. CLOSE
    closeTicket: builder.mutation({
      query: (code) => ({ url: `${SUPPORT_TICKETS}/${encodeURIComponent(code)}/close`, method: "POST" }),
      invalidatesTags: ["Support"],
    }),
  }),
});

export const { useGetMyTicketsQuery, useGetMyTicketQuery, useCreateTicketMutation, useReplyTicketMutation, useCloseTicketMutation } = supportApi;
