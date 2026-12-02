import { n } from "../congress-war-powers-2026-12-01-rubio-war-powers-libya-iran.mjs";

export const subject = {
  title: "Congress and war powers",
  dek: "Who decides when the United States is at war. In 2011 Senator Marco Rubio faulted Obama for saying U.S. forces in Libya were not in hostilities under the War Powers Act; 60 days after notifying Congress of the Iran war, the White House said Iran's hostilities had ended, and Secretary of State Rubio backed it. Congress has not authorized the war; the Senate rejected a withdrawal resolution 48-51 on November 19.",
  current: [
    { label: "Days the War Powers Act allows without Congress's approval", value: String(n.clockDays), unit: "days", as_of: "2026-05-01", record_id: "cbs-terminated-2026-05-01", source_value: "60", source_unit: "days", source_sentence: "That 60-day clock, triggered by the president's notification to lawmakers on March 2, reached its deadline on Friday" },
    { label: "Senate vote on the Iran withdrawal resolution, Nov. 19 (yes)", value: String(n.nov19Yes), unit: "votes", as_of: "2026-11-19", record_id: "rollcall-2026-11-19", source_value: "48", source_unit: "votes", source_sentence: "Senators voted 48-51 against adopting the Iran war powers resolution that the House previously adopted in mid-September" },
  ],
};

// How the series is listed on the homepage and /events/; lower rank lists first.
export const listing = {
  title: "Congress and war powers",
  topic: "Congress",
  keywords: "war powers resolution War Powers Act Rubio Libya Iran hostilities 60 days Congress authorization Kaine Massie",
  description: "In 2011 Senator Rubio faulted Obama for saying U.S. forces in Libya were not in hostilities. Sixty days after notifying Congress of the Iran war, the White House said Iran's hostilities had ended, and Rubio backed it.",
  rank: 19,
};
