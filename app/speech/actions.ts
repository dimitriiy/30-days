"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { createSpeechSession, speechCookie, speechSessionMaxAge } from "@/server/speech/access";

export async function loginSpeech(_previousError: string, form: FormData): Promise<string> {
  const password = form.get("password");
  const session = createSpeechSession(typeof password === "string" ? password : "");
  if ("error" in session) return session.error;

  (await cookies()).set(speechCookie, session.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/speech",
    maxAge: speechSessionMaxAge,
  });
  redirect("/speech");
}
