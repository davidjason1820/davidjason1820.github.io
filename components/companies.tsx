import React from "react";
import { Subheading } from "./subheading";
import { Box } from "./box";
import {
  AntigravityMark,
  ChatGPTMark,
  ClaudeMark,
  GitHubMark,
  KlaviyoMark,
  MakeMark,
  N8nMark,
  OpenAIApiMark,
  ShopifyMark,
  SupabaseMark,
  WordPressMark,
  ZapierMark,
} from "./icons/custom";

const iconClass = "size-4 text-white drop-shadow-xl drop-shadow-black/40";

export const Companies = () => {
  const tools = [
    {
      title: "n8n",
      icon: <N8nMark className={iconClass} />,
      boxClassName:
        "bg-linear-to-b from-rose-400 to-rose-600 ring-offset-rose-500",
    },
    {
      title: "Claude",
      icon: <ClaudeMark className={iconClass} />,
      boxClassName:
        "bg-linear-to-b from-orange-400 to-orange-600 ring-offset-orange-500",
    },
    {
      title: "ChatGPT",
      icon: <ChatGPTMark className={iconClass} />,
      boxClassName:
        "bg-linear-to-b from-emerald-500 to-emerald-700 ring-offset-emerald-600",
    },
    {
      title: "OpenAI API",
      icon: <OpenAIApiMark className={iconClass} />,
      boxClassName:
        "bg-linear-to-b from-neutral-600 to-neutral-800 ring-offset-neutral-700",
    },
    {
      title: "Make",
      icon: <MakeMark className={iconClass} />,
      boxClassName:
        "bg-linear-to-b from-violet-400 to-violet-600 ring-offset-violet-500",
    },
    {
      title: "Zapier",
      icon: <ZapierMark className={iconClass} />,
      boxClassName:
        "bg-linear-to-b from-orange-400 to-orange-600 ring-offset-orange-500",
    },
    {
      title: "Antigravity",
      icon: <AntigravityMark className={iconClass} />,
      boxClassName:
        "bg-linear-to-b from-indigo-400 to-indigo-600 ring-offset-indigo-500",
    },
    {
      title: "Supabase",
      icon: <SupabaseMark className={iconClass} />,
      boxClassName:
        "bg-linear-to-b from-green-400 to-green-600 ring-offset-green-500",
    },
    {
      title: "GitHub",
      icon: <GitHubMark className={iconClass} />,
      boxClassName:
        "bg-linear-to-b from-slate-600 to-slate-800 ring-offset-slate-700",
    },
    {
      title: "Shopify",
      icon: <ShopifyMark className={iconClass} />,
      boxClassName:
        "bg-linear-to-b from-emerald-400 to-emerald-600 ring-offset-emerald-500",
    },
    {
      title: "Klaviyo",
      icon: <KlaviyoMark className={iconClass} />,
      boxClassName:
        "bg-linear-to-b from-violet-400 to-violet-600 ring-offset-violet-500",
    },
    {
      title: "WordPress",
      icon: <WordPressMark className={iconClass} />,
      boxClassName:
        "bg-linear-to-b from-slate-500 to-slate-700 ring-offset-slate-600",
    },
  ];

  return (
    <section>
      <Subheading>Tools I use</Subheading>
      <div className="mt-6 grid grid-cols-2 gap-6 md:grid-cols-3">
        {tools.map((tool) => (
          <div key={tool.title} className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Box className={tool.boxClassName}>{tool.icon}</Box>
              <p className="text-foreground text-sm font-medium">
                {tool.title}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
