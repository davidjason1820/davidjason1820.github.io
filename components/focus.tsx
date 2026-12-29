import React from "react";
import { Subheading } from "./subheading";
import { Box } from "./box";
import { AiCodeMark, AutomationMark, StoreMark } from "./icons/custom";

export const Focus = () => {
  const focus = [
    {
      title: "Lead intake and follow-up",
      description:
        "I look for manual copying, slow replies, and missed follow-ups.",
      skeleton: (
        <StoreMark className="size-4 text-white drop-shadow-xl drop-shadow-black/40" />
      ),
      boxClassName:
        "bg-linear-to-b from-lime-400 to-lime-600 ring-offset-lime-500",
    },
    {
      title: "Support and operations",
      description:
        "I look for repeat questions and handoffs AI can handle, with human checks.",
      skeleton: (
        <AiCodeMark className="size-4 text-white drop-shadow-xl drop-shadow-black/40" />
      ),
      boxClassName:
        "bg-linear-to-b from-rose-400 to-rose-600 ring-offset-rose-500",
    },
    {
      title: "A practical first step",
      description: "I suggest a small workflow to test and what it may need.",
      skeleton: (
        <AutomationMark className="size-4 text-white drop-shadow-xl drop-shadow-black/40" />
      ),
      boxClassName:
        "bg-linear-to-b from-fuchsia-400 to-fuchsia-600 ring-offset-fuchsia-500",
    },
  ];
  return (
    <section>
      <Subheading>What I focus on</Subheading>
      <div className="mt-4 flex flex-col gap-4">
        {focus.map((item) => (
          <div key={item.title} className="flex flex-col">
            <div className="flex flex-row items-center gap-2">
              <Box className={item.boxClassName}>{item.skeleton}</Box>
              <p className="text-foreground font-medium text-balance">
                {item.title}
              </p>
            </div>
            <p className="text-foreground/70 mt-2 text-sm">
              {item.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
};
