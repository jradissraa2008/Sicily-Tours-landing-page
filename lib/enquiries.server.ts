import type { TourEnquiryInput } from "./enquiries";

const tourNames: Record<TourEnquiryInput["tour"], string> = {
  etna: "Etna at first light",
  taormina: "Taormina, slowly",
  siracusa: "A taste of Siracusa",
  custom: "Something custom",
};

async function notifyOwnerWebhook(input: TourEnquiryInput, enquiryId: string): Promise<void> {
  const webhookUrl = process.env["OWNER_NOTIFICATION_WEBHOOK_URL"];
  if (!webhookUrl) return;

  try {
    await fetch(webhookUrl, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        subject: `New Sicily Tours enquiry: ${tourNames[input.tour]}`,
        text: [
          `Name: ${input.name}`,
          `Email: ${input.email}`,
          `Tour: ${tourNames[input.tour]}`,
          `Preferred date: ${input.preferredDate || "Not specified"}`,
          `Guests: ${input.guests}`,
          "",
          input.message || "No additional message.",
        ].join("\n"),
        replyTo: input.email,
        enquiryId,
      }),
    });
  } catch (error) {
    console.error("Owner notification webhook failed", error);
  }
}

export async function saveTourEnquiry(input: TourEnquiryInput) {
  const isBot = input.trap.length > 0;
  const { supabaseAdmin } = await import("@/hook/subbase/client.server");
  const { data, error } = await supabaseAdmin
    .from("tour_enquiries")
    .insert({
      name: input.name,
      email: input.email,
      tour: input.tour,
      preferred_date: input.preferredDate || null,
      guests: input.guests,
      message: input.message || null,
      is_bot: isBot,
    })
    .select("id")
    .single();

  if (error) {
    console.error("Tour enquiry insert failed", { code: error.code, message: error.message });
    return { ok: false as const, error: "We couldn’t save your enquiry. Please try again." };
  }

  if (!isBot) {
    await notifyOwnerWebhook(input, data.id);
  }

  return { ok: true as const, id: data.id };
}
