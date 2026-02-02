export { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";

// Redirect to custom branded login page instead of directly to OAuth portal
export const getLoginUrl = () => {
  return `${window.location.origin}/login`;
};
