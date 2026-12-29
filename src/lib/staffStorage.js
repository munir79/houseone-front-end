// Grihox এর দলের token — শুধু এই tab এ (sessionStorage); tab বন্ধ হলে আবার login
const STAFF_KEY = "grihox.staffToken";

export const getStaffToken = () => {
  try {
    return sessionStorage.getItem(STAFF_KEY);
  } catch {
    return null;
  }
};

export const setStaffToken = (token) => {
  try {
    sessionStorage.setItem(STAFF_KEY, token);
  } catch {
    // storage বন্ধ — শুধু এই পাতায় থাকে না
  }
};

export const clearStaffToken = () => {
  try {
    sessionStorage.removeItem(STAFF_KEY);
  } catch {
    // কিছু করার নেই
  }
};
