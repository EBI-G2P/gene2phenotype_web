export const parseImportedVariantInformation = (value) => {
  if (typeof value !== "string" || !value.trim()) return [];

  const headings = [
    ...value.matchAll(/^PMID(?:[ \t]*:[ \t]*|[ \t]+)(\d+)[ \t]*\r?$/gim),
  ];
  if (!headings.length) return [{ pmid: null, variants: null, text: value }];

  const sections = [];
  const introduction = value.slice(0, headings[0].index).trim();
  if (introduction) {
    sections.push({ pmid: null, variants: null, text: introduction });
  }

  headings.forEach((heading, index) => {
    const text = value
      .slice(heading.index + heading[0].length, headings[index + 1]?.index)
      .trim();
    let variants = null;
    try {
      const parsed = JSON.parse(text);
      if (
        Array.isArray(parsed) &&
        parsed.every(
          (variant) =>
            variant !== null &&
            typeof variant === "object" &&
            !Array.isArray(variant),
        )
      ) {
        variants = parsed;
      }
    } catch {
      // Keep older or malformed source text visible for review.
    }
    sections.push({ pmid: heading[1], variants, text });
  });

  return sections;
};
