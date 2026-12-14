export const parseImportedPublicationInformation = (value) => {
  if (typeof value !== "string" || !value.trim()) return [];

  const fields = [...value.matchAll(/^([A-Za-z][A-Za-z0-9_]*):[ \t]*/gm)];
  if (!fields.length) return [{ label: "Notes", value }];

  const rows = [];
  const notes = value.slice(0, fields[0].index).trim();
  if (notes) rows.push({ label: "Notes", value: notes });

  fields.forEach((field, index) => {
    const label = field[1].replaceAll("_", " ");
    rows.push({
      label: label.charAt(0).toUpperCase() + label.slice(1),
      value: value
        .slice(field.index + field[0].length, fields[index + 1]?.index)
        .trim(),
    });
  });

  return rows;
};
