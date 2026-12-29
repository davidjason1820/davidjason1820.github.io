import React from "react";
import { Box } from "./box";
import Link from "next/link";
import { Subheading } from "./subheading";
import {
  AutomationMark,
  FhgMark,
  NeoLifeMark,
  SubstackMark,
} from "./icons/custom";

type WorkItem = {
  href?: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  boxClassName: string;
};

const workItems: WorkItem[] = [
  {
    title: "AI automations",
    description: "I build workflows that save people time.",
    icon: (
      <AutomationMark className="size-4 text-white drop-shadow-xl drop-shadow-black/40" />
    ),
    boxClassName:
      "bg-linear-to-b from-violet-400 to-violet-600 ring-offset-violet-500",
  },
  {
    href: "https://faithheroicgeneration.com/",
    title: "Fhg",
    description: "I lead a team helping young people build skills.",
    icon: (
      <FhgMark className="size-4 text-white drop-shadow-xl drop-shadow-black/40" />
    ),
    boxClassName: "",
  },
  {
    href: "https://shopneolife.com/davidjason1820",
    title: "NeoLife",
    description: "I market NeoLife wellness products.",
    icon: (
      <NeoLifeMark className="size-4 text-white drop-shadow-xl drop-shadow-black/40" />
    ),
    boxClassName:
      "bg-linear-to-b from-orange-400 to-orange-600 ring-offset-orange-500",
  },
  {
    href: "https://davidjason1820.substack.com/",
    title: "Substack",
    description: "I write about AI, automation, and growth.",
    icon: (
      <SubstackMark className="size-4 text-white drop-shadow-xl drop-shadow-black/40" />
    ),
    boxClassName: "bg-linear-to-b from-red-400 to-red-600 ring-offset-red-500",
  },
];

export const Work = () => (
  <div>
    <Subheading>What I do</Subheading>
    <div className="mt-4 flex flex-col gap-6 md:gap-4">
      {workItems.map((item) => {
        const content = (
          <>
            <Box className={item.boxClassName}>{item.icon}</Box>
            <p className="text-foreground font-medium md:col-start-2">
              {item.title}
            </p>
            <p className="text-foreground/70 col-start-2 md:col-start-3 md:row-start-1">
              {item.description}
            </p>
          </>
        );
        const className =
          "grid grid-cols-[40px_minmax(0,1fr)] items-center gap-x-2 gap-y-1 md:grid-cols-[40px_180px_minmax(0,1fr)]";

        return item.href ? (
          <Link
            key={item.title}
            href={item.href}
            target="_blank"
            className={className}
          >
            {content}
          </Link>
        ) : (
          <div key={item.title} className={className}>
            {content}
          </div>
        );
      })}
    </div>
  </div>
);
