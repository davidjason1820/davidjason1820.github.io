export type ResourceCategory = {
  name: "Prompts" | "Docs" | "GitHub" | "Guides";
  items: string[];
};

export const resourceCategories: ResourceCategory[] = [
  { name: "Prompts", items: [] },
  { name: "Docs", items: [] },
  { name: "GitHub", items: [] },
  { name: "Guides", items: [] },
];
