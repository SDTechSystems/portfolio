// Stands in for the service in worker/ so that no test uses the network or the free AI of the day.
const HEADERS = { "access-control-allow-origin": "*", "access-control-allow-headers": "*" };
/** `answer(path, body)` returns what the service would say; without it, the service is down. Returns what was asked. */
async function service(page, answer) {
  const asked = [];
  await page.route(/sdtech-chatbots\..*workers\.dev/, (route) => {
    const request = route.request(), body = request.method() === "POST" ? request.postDataJSON() : null, path = new URL(request.url()).pathname;
    if (body) asked.push({ path, body });
    const said = body && answer?.(path, body);
    return route.fulfill(!body ? { status: 204, headers: HEADERS } : said ? { headers: HEADERS, json: said } : { status: 429, headers: HEADERS, json: { error: "quota" } });
  });
  return asked;
}
const ours = (url) => /sdtech-chatbots\..*workers\.dev/.test(url);
module.exports = { service, ours };
