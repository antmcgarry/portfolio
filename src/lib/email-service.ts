import type { ContactFormData } from "./contact-form";

/**
 * Sends a contact form submission through the Next.js API route
 */
export async function sendContactEmail(
  formData: ContactFormData
): Promise<"success" | "rate-limited" | "error"> {
  try {
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formData),
    });

    if (response.status === 429) return "rate-limited";
    return response.ok ? "success" : "error";
  } catch {
    return "error";
  }
}
