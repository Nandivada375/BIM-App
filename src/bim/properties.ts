import type * as FRAGS from "@thatopen/fragments";
import type { ItemProperties, PropertyGroup, PropertyRow } from "./types";

/**
 * Attributes that either duplicate information shown elsewhere in the panel or
 * are pure IFC bookkeeping. Hiding them keeps the top of the list useful.
 */
const HIDDEN_ATTRIBUTES = new Set([
  "_category",
  "_localId",
  "_guid",
  "GlobalId",
  "OwnerHistory",
  "ObjectPlacement",
  "Representation",
]);

/**
 * Relations that carry the property sets and quantity sets of an element.
 * `IsDefinedBy` is the IFC4 name; `DefinesOcurrence` shows up on the inverse
 * side of the same relation in some exports, so both are requested.
 */
const PSET_RELATIONS = ["IsDefinedBy", "DefinesOcurrence"] as const;

function isAttribute(value: unknown): value is FRAGS.ItemAttribute {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    "value" in value
  );
}

/** Renders any IFC attribute value as a single readable line. */
export function formatValue(value: unknown): string {
  if (value === null || value === undefined) return "—";
  if (typeof value === "boolean") return value ? "True" : "False";
  if (typeof value === "number") {
    return Number.isInteger(value) ? String(value) : trimFloat(value);
  }
  if (Array.isArray(value)) return value.map(formatValue).join(", ");
  if (isAttribute(value)) return formatValue(value.value);
  if (typeof value === "object") return JSON.stringify(value);
  const text = String(value);
  return text.length ? text : "—";
}

function trimFloat(value: number) {
  // Six significant digits is more than any real-world quantity needs and
  // keeps floating point noise (0.30000000000000004) out of the panel.
  return String(Number(value.toPrecision(6)));
}

/**
 * Turns one item of a fragments model into the shape the properties panel
 * renders: a flat attribute list plus one group per property/quantity set.
 */
export async function readItemProperties(
  model: FRAGS.FragmentsModel,
  modelId: string,
  localId: number,
): Promise<ItemProperties> {
  const [data] = await model.getItemsData([localId], {
    attributesDefault: true,
    relations: Object.fromEntries(
      PSET_RELATIONS.map((name) => [
        name,
        { attributes: true, relations: true },
      ]),
    ),
    relationsDefault: { attributes: false, relations: false },
  });

  const [guid] = await model.getGuidsByLocalIds([localId]);

  const attributes: PropertyRow[] = [];
  const groups: PropertyGroup[] = [];
  let category = "Unknown";
  let name = `#${localId}`;

  for (const [key, entry] of Object.entries(data ?? {})) {
    if (Array.isArray(entry)) {
      for (const related of entry) {
        const group = toGroup(related);
        if (group) groups.push(group);
      }
      continue;
    }
    if (!isAttribute(entry)) continue;

    if (key === "_category") {
      category = formatValue(entry.value);
      continue;
    }
    if (key === "Name") name = formatValue(entry.value);
    if (HIDDEN_ATTRIBUTES.has(key)) continue;

    attributes.push({
      name: key,
      value: formatValue(entry.value),
      type: entry.type,
    });
  }

  attributes.sort((a, b) => a.name.localeCompare(b.name));
  groups.sort((a, b) => a.name.localeCompare(b.name));

  return { modelId, localId, guid: guid ?? null, category, name, attributes, groups };
}

/**
 * A related item becomes a group when it holds properties — an IfcPropertySet
 * (`HasProperties`) or an IfcElementQuantity (`Quantities`). Anything else in
 * the relation graph (type objects, placements) is skipped.
 */
function toGroup(item: FRAGS.ItemData): PropertyGroup | null {
  const rows: PropertyRow[] = [];

  for (const key of ["HasProperties", "Quantities"]) {
    const entry = item[key];
    if (!Array.isArray(entry)) continue;
    for (const property of entry) {
      const row = toRow(property);
      if (row) rows.push(row);
    }
  }

  if (!rows.length) return null;
  const nameAttribute = item.Name;
  const groupName =
    nameAttribute && !Array.isArray(nameAttribute)
      ? formatValue(nameAttribute.value)
      : "Properties";

  rows.sort((a, b) => a.name.localeCompare(b.name));
  return { name: groupName, rows };
}

/**
 * A single property. IFC spreads the value across differently-named fields
 * depending on the entity (`NominalValue`, `LengthValue`, `AreaValue`, …), so
 * the first `*Value` attribute that is present wins.
 */
function toRow(property: FRAGS.ItemData): PropertyRow | null {
  const nameAttribute = property.Name;
  if (!nameAttribute || Array.isArray(nameAttribute)) return null;
  const name = formatValue(nameAttribute.value);
  if (name === "—") return null;

  for (const [key, entry] of Object.entries(property)) {
    if (key === "Name" || Array.isArray(entry) || !isAttribute(entry)) continue;
    if (!key.endsWith("Value") && key !== "NominalValue") continue;
    return { name, value: formatValue(entry.value), type: entry.type };
  }
  return null;
}
