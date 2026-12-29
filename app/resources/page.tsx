import type { Metadata } from "next";
import Container from "@/components/container";
import { Subheading } from "@/components/subheading";
import { DottedSeparator } from "@/components/separator";
import { resourceCategories } from "@/data/resources";

export const metadata: Metadata = {
  title: "Resources - David Jason",
  description:
    "Prompts, documentation, GitHub projects, and guides about AI and automation.",
  alternates: {
    canonical: "/resources",
  },
};

export default function ResourcesPage() {
  return (
    <section>
      <Container className="min-h-screen">
        <h1 className="text-foreground pt-4 text-xl font-medium">Resources</h1>
        <p className="text-foreground pt-4 text-base">
          A growing library of prompts, documentation, GitHub projects, and
          guides I collect while learning and building with AI and automation.
        </p>

        <div className="mt-8 flex flex-col gap-8">
          {resourceCategories.map((category) => (
            <section key={category.name}>
              <Subheading>{category.name}</Subheading>
              {category.items.length ? (
                <ul className="mt-4 list-disc pl-5">
                  {category.items.map((item) => (
                    <li key={item} className="text-foreground/70">
                      {item}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-foreground/70 mt-4 text-sm">
                  Resources and prompt guides will be added here.
                </p>
              )}
            </section>
          ))}
        </div>
      </Container>
      <Container>
        <DottedSeparator className="my-8" />
      </Container>
    </section>
  );
}
