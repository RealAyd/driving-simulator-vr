/** A route as the app asks its questions (src/app/main.ts): its car at its lines, and whoever is waited for brought nearer than the route has them written, by
 * some 30% of the way to where they have gone by. Every check of where somebody is as a question comes takes them from here: 62 m off as written was 39 m in
 * the app. (Nobody has gone by already: `()=>1`.) `kit`: askedKit's. */
export const asAsked=({withStops,withPassedTraffic},place,route,path)=>withPassedTraffic(withStops(place,route,path),()=>1,path);
export async function askedKit(E){return {withStops:(await E.L('/src/decision/stopLines.ts')).withStops,withPassedTraffic:(await E.L('/src/decision/passing.ts')).withPassedTraffic}}
