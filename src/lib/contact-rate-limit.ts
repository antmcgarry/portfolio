import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { Redis } from "@upstash/redis";

// Check and reserve both quotas atomically across all function instances.
const reserveSend = `
  local retryAfter = 0
  for i, key in ipairs(KEYS) do
    local count = tonumber(redis.call('GET', key) or '0')
    if count >= tonumber(ARGV[i]) then
      retryAfter = math.max(retryAfter, redis.call('TTL', key), 1)
    end
  end
  if retryAfter > 0 then return retryAfter end

  for i, key in ipairs(KEYS) do
    if redis.call('INCR', key) == 1 then
      redis.call('EXPIRE', key, ARGV[#KEYS + i])
    end
  end
  return 0
`;

export async function reserveContactSend(request: Request) {
  const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;
  if (!url || !token) throw new Error("Missing contact rate limiter configuration");

  const clientIp = process.env.VERCEL === "1"
    ? request.headers.get("x-vercel-forwarded-for") ?? ""
    : "";
  const client = isIP(clientIp)
    ? createHmac("sha256", token).update(clientIp).digest("hex")
    : "unknown";
  const prefix = `{portfolio-contact:${process.env.VERCEL_ENV ?? "local"}}`;
  const redis = new Redis({
    url,
    token,
    retry: false,
    enableAutoPipelining: false,
    signal: () => AbortSignal.timeout(2_000),
  });

  const retryAfter = await redis.eval(
    reserveSend,
    [`${prefix}:client:${client}`, `${prefix}:total`],
    [5, 50, 600, 86_400],
  );
  if (typeof retryAfter !== "number" || !Number.isSafeInteger(retryAfter) || retryAfter < 0) {
    throw new Error("Invalid contact rate limiter response");
  }
  return retryAfter;
}
