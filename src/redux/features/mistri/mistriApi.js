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
    suggestWorkTypes: builder.query({ query: (q) => ({ url: `${MISTRI}/work-types`, params: { q } }) }),
    createWorkType: builder.mutation({ query: (body) => ({ url: `${MISTRI}/work-types`, method: "POST", body }) }),
  }),
});

export const { useGetMyMistriProfileQuery, useSaveMistriProfileMutation, useSetMistriBusyMutation, useSaveMistriPhotosMutation, useSuggestWorkTypesQuery, useCreateWorkTypeMutation } = mistriApi;
