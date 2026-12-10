export default async function sitemap() {
  const baseUrl = process.env.NEXT_PUBLIC_WEBSITE_URL || "https://barrownzlearning.com";
  const staticRoutes = [
    "",
    "/about-us",
    "/courses",
    "/careers",
    "/blog",
    "/contact-us",
    "/RegisterForEnrollment",
    "/winter-training-in-lucknow",
    "/summer-training-in-lucknow",
    "/privacy-policy",
    "/terms-and-condition",
  ];

  return staticRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: route === "" ? 1.0 : 0.8,
  }));
}
