/* /api/alerts: every current National Park Service alert, grouped by park code.
   Netlify keeps each answer for 30 minutes, so visitors share it and the park service gets about two requests an hour.
   Set NPS_API_KEY in Netlify (Site configuration > Environment variables). Keys are free:
   https://www.nps.gov/subjects/developer/get-started.htm. Without one it uses the shared demo key, which often runs out. */
export const config = { path: '/api/alerts' };

export default async () => {
  const fail = why => Response.json({ error: why }, { status: 502, headers: { 'Cache-Control': 'no-store' } });
  try {
    const answer = await fetch('https://developer.nps.gov/api/v1/alerts?limit=2000', {
      headers: { 'X-Api-Key': process.env.NPS_API_KEY || 'DEMO_KEY' },
      signal: AbortSignal.timeout(8000),
    });
    if (!answer.ok) return fail(`The park service answered ${answer.status}`);
    const { data } = await answer.json();
    if (!Array.isArray(data) || !data.length) return fail('The park service sent no alerts');
    const parks = {};
    for (const { parkCode, title, description, category, url, lastIndexedDate } of data) {
      (parks[parkCode] ||= []).push({ title, description, category, url, lastIndexedDate });
    }
    return Response.json({ at: Date.now(), parks }, {
      headers: { 'Cache-Control': 'public, max-age=300', 'Netlify-CDN-Cache-Control': 'public, durable, s-maxage=1800, stale-while-revalidate=1800' },
    });
  } catch (e) { return fail('The park service didn’t answer'); }
};
