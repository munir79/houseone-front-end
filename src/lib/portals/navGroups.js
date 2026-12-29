import { portalText } from "@/lib/portals/portalText";

// সেবাদাতার menu এর ভাগ — রোজের কাজ আগে, account শেষে; তিন portal এ একই (নাম portal এর ভাষায়)

// পরপর একই ভাগের menu একসাথে — ভাগ ছাড়া (ড্যাশবোর্ড) আলাদা; খালি ভাগ আসেই না
export const groupNav = (items, lang) =>
  items.reduce((groups, item) => {
    const last = groups[groups.length - 1];
    if (last && last.key === (item.group ?? null)) last.items.push(item);
    else groups.push({ key: item.group ?? null, label: portalText(lang).groups[item.group] ?? "", items: [item] });
    return groups;
  }, []);
