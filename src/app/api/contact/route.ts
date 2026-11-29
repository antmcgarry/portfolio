import { Resend } from "resend";
import { contactSchema } from "@/lib/contact-form";
import { reserveContactSend } from "@/lib/contact-rate-limit";

const maxBodyBytes = 32 * 1024;

async function readContactBody(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return { error: "Missing request body", status: 400 } as const;

  let size = 0;
  let text = "";
  const decoder = new TextDecoder("utf-8", { fatal: true });

  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;

      size += value.byteLength;
      if (size > maxBodyBytes) {
        return { error: "Request body too large", status: 413 } as const;
      }
      text += decoder.decode(value, { stream: true });
    }
    const data: unknown = JSON.parse(text + decoder.decode());
    return { data };
  } catch {
    return { error: "Invalid JSON request body", status: 400 } as const;
  } finally {
    void reader.cancel().catch(() => undefined);
    reader.releaseLock();
  }
}

export async function POST(request: Request) {
  const mediaType = request.headers.get("content-type")?.split(";", 1)[0].trim().toLowerCase();
  if (mediaType !== "application/json") {
    return Response.json({ error: "Expected application/json" }, { status: 415 });
  }
  if (Number(request.headers.get("content-length")) > maxBodyBytes) {
    return Response.json({ error: "Request body too large" }, { status: 413 });
  }

  const body = await readContactBody(request);
  if ("error" in body) {
    return Response.json({ error: body.error }, { status: body.status });
  }

  const submission = contactSchema.safeParse(body.data);
  if (!submission.success) {
    return Response.json({ error: "Validation failed" }, { status: 400 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM;
  const to = process.env.RESEND_TO;
  if (!apiKey || !from || !to) {
    console.error("Contact email configuration is missing");
    return Response.json({ error: "Contact form temporarily unavailable" }, { status: 503 });
  }

  let retryAfter: number;
  try {
    retryAfter = await reserveContactSend(request);
  } catch {
    console.error("Contact rate limiter unavailable");
    return Response.json({ error: "Contact form temporarily unavailable" }, { status: 503 });
  }
  if (retryAfter > 0) {
    return Response.json({ error: "Too many requests" }, {
      status: 429,
      headers: { "Retry-After": String(retryAfter) },
    });
  }

  const { name, email, message } = submission.data;
  try {
    const { error } = await new Resend(apiKey).emails.send({
      from,
      to,
      subject: `Portfolio Contact: ${name}`,
      replyTo: email,
      text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
    });

    if (!error) {
      return Response.json({ success: true, message: "Email sent successfully" });
    }
    console.error("Contact email provider rejected the request", { code: error.name });
  } catch {
    console.error("Contact email provider request failed");
  }
  return Response.json({ error: "Failed to send email" }, { status: 502 });
}
