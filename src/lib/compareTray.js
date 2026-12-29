"use client";

import { useSyncExternalStore } from "react";

// ============================================================
// তুলনার তালিকা — login ছাড়া, এই browser এ (localStorage); সর্বোচ্চ ৫ জন
// শুধু একই ধরনের মধ্যে — groups: যাঁর যে ধরন (ইঞ্জিনিয়ারের একাধিক হতে পারে)
// তালিকায় সবার মিলে যাওয়া অন্তত একটা ধরন থাকতে হয়
// kind — "engineer", "mistri", "tolet"; প্রতিটার আলাদা তালিকা
// ============================================================
export const MAX_COMPARE = 5;
const EVENT = "houseone-compare";
const keyOf = (kind) => `houseone_compare_${kind}`;
const EMPTY = "[]";

const readRaw = (kind) => {
  try {
    return window.localStorage.getItem(keyOf(kind)) || EMPTY;
  } catch {
    return EMPTY;
  }
};

const parse = (raw) => {
  try {
    const list = JSON.parse(raw);
    return Array.isArray(list) ? list.filter((item) => item && typeof item.code === "string").slice(0, MAX_COMPARE) : [];
  } catch {
    return [];
  }
};

const write = (kind, list) => {
  try {
    window.localStorage.setItem(keyOf(kind), JSON.stringify(list));
  } catch {
    // private window — এই পাতায় থাকা পর্যন্তও না থাকলে কিছু করার নেই
  }
  window.dispatchEvent(new Event(EVENT));
};

// অন্য tab এ বদলালেও এখানে বদলায়
const subscribe = (onChange) => {
  window.addEventListener("storage", onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(EVENT, onChange);
  };
};

// একই লেখা হলে একই তালিকা — React বারবার নতুন render না করে
const cache = new Map();
const listOf = (raw) => {
  if (!cache.has(raw)) cache.set(raw, parse(raw));
  return cache.get(raw);
};

export const commonGroups = (list) => (list.length ? list.slice(1).reduce((common, item) => common.filter((group) => item.groups?.includes(group)), list[0].groups ?? []) : []);

// add → "added" | "full" | "mismatch"
export const useCompareTray = (kind) => {
  const raw = useSyncExternalStore(subscribe, () => readRaw(kind), () => EMPTY);
  const list = listOf(raw);
  const has = (code) => list.some((item) => item.code === code);
  const add = (item) => {
    const current = parse(readRaw(kind));
    if (current.some(({ code }) => code === item.code)) return "added";
    if (current.length >= MAX_COMPARE) return "full";
    if (current.length && !item.groups.some((group) => commonGroups(current).includes(group))) return "mismatch";
    write(kind, [...current, item]);
    return "added";
  };
  const remove = (code) => write(kind, parse(readRaw(kind)).filter((item) => item.code !== code));
  const startWith = (item) => write(kind, [item]);
  const clear = () => write(kind, []);
  return { list, has, add, remove, startWith, clear };
};
