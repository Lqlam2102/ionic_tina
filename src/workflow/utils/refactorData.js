// refactorData.js
import { fetchWithCache } from "@/helpers/cache/cache";
import { isUUID } from "@/helpers/utils/stringHandle";
// const endpointMap = {
//   tags: "/tags",
//   topics: "/topics",
//   category: "/categories",
//   author_user: "/users",
// };

async function fetchFields(rawData, endpointMap, useProxy = true) {
  const enriched = { ...rawData };

  for (const key of Object.keys(rawData)) {
    const endpoint = endpointMap[key];
    if (!endpoint) continue;

    console.log("endpoint", endpoint);

    const value = rawData[key];

    if (Array.isArray(value)) {
      enriched[key] = await Promise.all(
        value.map((item) => {
          if (isUUID(item.id)) {
            return fetchWithCache(endpoint, item.id, useProxy);
          }
          return item;
        })
      );
    } else {
      if (!value || !isUUID(value)) continue;
      enriched[key] = await fetchWithCache(endpoint, value, useProxy);
    }
  }
  return enriched;
}
export { fetchFields };
