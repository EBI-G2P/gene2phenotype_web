const normalisePmid = (pmid) => String(pmid).trim();

const getReferencedPmids = (text) => {
  const references = text.matchAll(
    /\bPMIDs?\s*:?\s*(\d+(?:[ \t]*(?:[,;/&]|\band\b)[ \t]*\d+)*)\b/gi,
  );
  return [...references].flatMap((reference) => reference[1].match(/\d+/g));
};

const filterSourceText = (text, allowedPmids) => {
  // A PMID heading owns its following lines, including multiline JSON and prose.
  // Summary headings start independent blocks, which may have no PMID at all.
  const blocks = text.split(
    /(?=^(?:PMIDs?\s*:?\s*\d+|Experimental evidence for PMIDs?\s*:?\s*\d+|Summary:))/gim,
  );

  return blocks
    .flatMap((block) => {
      if (/^(?:PMIDs?|Experimental evidence for PMIDs?)\b/i.test(block)) {
        return [block];
      }
      return block.split(/\r?\n[ \t]*\r?\n/);
    })
    .filter((block) =>
      getReferencedPmids(block).every((pmid) => allowedPmids.has(pmid)),
    )
    .map((block) => block.trim())
    .filter(Boolean)
    .join("\n\n");
};

const filterSourceValue = (value, allowedPmids) => {
  if (typeof value === "string") {
    return filterSourceText(value, allowedPmids);
  }
  if (Array.isArray(value)) {
    return value
      .map((item) => filterSourceValue(item, allowedPmids))
      .filter(hasContent);
  }
  if (value && typeof value === "object") {
    const linkedPmids = value.pmids ?? value.pmid;
    if (linkedPmids != null) {
      const pmids = Array.isArray(linkedPmids) ? linkedPmids : [linkedPmids];
      if (!pmids.every((pmid) => allowedPmids.has(normalisePmid(pmid)))) {
        return undefined;
      }
    }

    return Object.fromEntries(
      Object.entries(value)
        .map(([key, item]) => [key, filterSourceValue(item, allowedPmids)])
        .filter(([, item]) => hasContent(item)),
    );
  }
  return value;
};

const hasContent = (value) => {
  if (value == null) return false;
  if (typeof value === "string") return value.trim().length > 0;
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === "object") return Object.keys(value).length > 0;
  return true;
};

export const filterSourceDataForPublications = (sourceData, pmidList = []) => {
  if (!sourceData) return sourceData;

  const allowedPmids = new Set(pmidList.map(normalisePmid));
  const { publications, ...otherSourceData } = sourceData;
  const visibleSourceData = Object.fromEntries(
    Object.entries(otherSourceData)
      .map(([key, value]) => [
        key,
        ["name", "url"].includes(key)
          ? value
          : filterSourceValue(value, allowedPmids),
      ])
      .filter(([, value]) => hasContent(value)),
  );

  if (publications && typeof publications === "object") {
    const visiblePublications = Object.fromEntries(
      Object.entries(publications)
        .filter(([pmid]) => allowedPmids.has(normalisePmid(pmid)))
        .map(([pmid, value]) => [
          normalisePmid(pmid),
          filterSourceValue(value, allowedPmids),
        ])
        .filter(([, value]) => hasContent(value)),
    );
    if (hasContent(visiblePublications)) {
      visibleSourceData.publications = visiblePublications;
    }
  }

  return visibleSourceData;
};
