import { NextRequest, NextResponse } from "next/server";
import twilio from "twilio";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";

const MAX_BODY_SIZE = 16 * 1024;

function twiml(message: string) {
  return new NextResponse(
    `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say>${message}</Say>
  <Hangup/>
</Response>`,
    {
      status: 200,
      headers: { "Content-Type": "text/xml; charset=utf-8" },
    }
  );
}

export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get("content-type") || "";

    if (!contentType.includes("application/x-www-form-urlencoded")) {
      return NextResponse.json(
        { error: "Unsupported content type" },
        { status: 415 }
      );
    }

    const length = Number(request.headers.get("content-length") || 0);

    if (length > MAX_BODY_SIZE) {
      return NextResponse.json(
        { error: "Request body too large" },
        { status: 413 }
      );
    }

    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const webhookUrl = process.env.TWILIO_WEBHOOK_URL;
    const signature = request.headers.get("X-Twilio-Signature");

    if (!authToken || !webhookUrl || !signature) {
      return NextResponse.json(
        { error: "Webhook authentication unavailable" },
        { status: 503 }
      );
    }

    const formData = await request.formData();
    const params: Record<string, string> = {};

    formData.forEach((value, key) => {
      if (typeof value === "string") params[key] = value;
    });

    const validSignature = twilio.validateRequest(
      authToken,
      signature,
      webhookUrl,
      params
    );

    if (!validSignature) {
      console.warn("Twilio webhook rejected: invalid signature");
      return NextResponse.json(
        { error: "Invalid webhook signature" },
        { status: 403 }
      );
    }

    const callSid = params.CallSid;
    const from = params.From || "";
    const to = params.To || "";

    if (
      !callSid ||
      !/^CA[a-fA-F0-9]{32}$/.test(callSid) ||
      !from ||
      !to
    ) {
      return NextResponse.json(
        { error: "Missing or invalid required fields" },
        { status: 400 }
      );
    }

    const phoneSuffix = from.replace(/\D/g, "").slice(-4);
    const eventType = "incoming_call";

    const { error } = await supabaseAdmin
      .from("telephony_webhook_events")
      .insert({
        provider: "twilio",
        provider_event_id: callSid,
        event_type: eventType,
        status: "received",
        caller_phone_suffix: phoneSuffix,
      });

    if (error?.code === "23505") {
      console.info("Duplicate Twilio event ignored", {
        eventType,
        callerSuffix: phoneSuffix,
      });
      return twiml("Your request has already been received.");
    }

    if (error) {
  console.error("Webhook event could not be stored", {
    code: error.code,
  });
  return twiml("We are sorry. The service is temporarily unavailable.");
}

    console.info("Twilio call event received", {
      eventType,
      callerSuffix: phoneSuffix,
    });

    return twiml("Thank you for calling. Your request has been received.");
  } catch {
    console.error("Unexpected Twilio webhook error");
    return twiml("We are sorry. The service is temporarily unavailable.");
  }
}
