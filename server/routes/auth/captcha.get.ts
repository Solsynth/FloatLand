export default defineEventHandler((event) => {
  const reqUrl = getRequestURL(event);
  const target = new URL("/auth/captcha", "https://id.solian.app");
  target.search = reqUrl.search;
  return sendRedirect(event, target.toString(), 302);
});
