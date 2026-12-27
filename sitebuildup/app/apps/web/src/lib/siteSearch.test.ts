import { searchItems, type SearchItem } from "./siteSearch";

const items: SearchItem[] = [
  { title: "Website Design Services", description: "Custom, conversion-optimised websites from £795", href: "/services/website-design", type: "service" },
  { title: "Mobile App Development", description: "iOS & Android apps built with React Native from £4,997", href: "/services/mobile-apps", type: "service" },
  { title: "E-Commerce Development", description: "Shopify and custom online stores that convert", href: "/services/e-commerce", type: "service" },
  { title: "AI Automation", description: "Automate workflows, lead qualification and operations from £1,497", href: "/services/ai-automation", type: "service" },
  { title: "Portfolio", description: "Recent work for UK businesses", href: "/portfolio", type: "page" },
  { title: "How much does a website cost in 2026?", description: "Honest pricing for UK small businesses", href: "/blog/website-cost-2026", type: "blog" },
];

const titles = (query: string) => searchItems(items, query).map((item) => item.title);

describe("siteSearch", () => {
  it("finds exact words and stems", () => {
    expect(titles("website")).toContain("Website Design Services");
    expect(titles("websites")).toContain("Website Design Services");
  });

  it("forgives transposed-letter typos", () => {
    expect(titles("webiste desing")).toContain("Website Design Services");
    expect(titles("automationn")).toContain("AI Automation");
  });

  it("understands the words the site does not use", () => {
    expect(titles("shop")).toContain("E-Commerce Development");
  });

  it("requires every word to land somewhere", () => {
    expect(titles("website quantum")).toEqual([]);
    expect(titles("the website")).toContain("Website Design Services");
  });

  it("ranks a title hit above a description hit", () => {
    expect(searchItems(items, "cost")[0]?.href).toBe("/blog/website-cost-2026");
  });

  it("answers nothing for nonsense, empty and stop-word queries", () => {
    expect(titles("quantum flux capacitor")).toEqual([]);
    expect(titles("")).toEqual([]);
    expect(titles("the and of")).toEqual([]);
  });
});
