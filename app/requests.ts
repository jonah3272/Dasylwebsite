import { z } from "zod";
import { callDetails, isProject } from "./inquiry";

const client = z.object({
  id: z.string().uuid(),
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(254),
  language: z.enum(["en", "es"]),
  website: z.literal(""),
  references: z.string().trim().max(800),
  project: z.string().max(100).refine(isProject),
});

export const brief = client.extend({
  company: z.string().trim().max(150),
  country: z.string().trim().max(100),
  description: z.string().trim().min(1).max(3500),
  budget: z.string().trim().max(75),
  launch: z.string().trim().max(70),
});

export const call = client.extend({
  kind: z.literal("call"),
  description: z.string().trim().max(600),
  time: z.string().datetime().refine(value=>{
    const date=new Date(value);
    return +date>Date.now() && date.toISOString()===value;
  }),
  zone: z.string().trim().min(1).max(80).refine(zone=>{
    try { new Intl.DateTimeFormat("en",{timeZone:zone}); return true; }
    catch { return false; }
  }),
}).transform(({kind, zone, time, project, description, ...other})=>({
  ...other,
  project: "Intro call" + (project==="Other" ? "" : " · " + project),
  description: [callDetails(time,zone,other.language==="es"), description].filter(Boolean).join("\n\n"),
}));

export function parseRequest(input:unknown) {
  return input && typeof input==="object" && "kind" in input
    ? call.safeParse(input)
    : brief.safeParse(input);
}

