/**
 * IFC categories arrive from the engine as single uppercase tokens
 * (`IFCBUILDINGSTOREY`), which no amount of regex can split reliably —
 * `IFCWALL` and `IFCWALLSTANDARDCASE` need different cuts. So the categories a
 * viewer actually shows are spelled out, and anything else falls back to a
 * title-cased token.
 */
const NAMES: Record<string, string> = {
  IFCPROJECT: "Project",
  IFCSITE: "Site",
  IFCBUILDING: "Building",
  IFCBUILDINGSTOREY: "Building Storey",
  IFCSPACE: "Space",
  IFCZONE: "Zone",

  IFCWALL: "Wall",
  IFCWALLSTANDARDCASE: "Wall",
  IFCCURTAINWALL: "Curtain Wall",
  IFCSLAB: "Slab",
  IFCROOF: "Roof",
  IFCCOLUMN: "Column",
  IFCBEAM: "Beam",
  IFCMEMBER: "Member",
  IFCPLATE: "Plate",
  IFCDOOR: "Door",
  IFCWINDOW: "Window",
  IFCSTAIR: "Stair",
  IFCSTAIRFLIGHT: "Stair Flight",
  IFCRAMP: "Ramp",
  IFCRAMPFLIGHT: "Ramp Flight",
  IFCRAILING: "Railing",
  IFCCOVERING: "Covering",
  IFCFOOTING: "Footing",
  IFCPILE: "Pile",
  IFCBUILDINGELEMENTPROXY: "Generic Element",
  IFCFURNISHINGELEMENT: "Furnishing",
  IFCFURNITURE: "Furniture",
  IFCOPENINGELEMENT: "Opening",
  IFCANNOTATION: "Annotation",
  IFCREINFORCINGBAR: "Reinforcing Bar",

  IFCDISTRIBUTIONELEMENT: "Distribution Element",
  IFCFLOWSEGMENT: "Flow Segment",
  IFCFLOWFITTING: "Flow Fitting",
  IFCFLOWTERMINAL: "Flow Terminal",
  IFCFLOWCONTROLLER: "Flow Controller",
  IFCDUCTSEGMENT: "Duct Segment",
  IFCDUCTFITTING: "Duct Fitting",
  IFCPIPESEGMENT: "Pipe Segment",
  IFCPIPEFITTING: "Pipe Fitting",
  IFCCABLECARRIERSEGMENT: "Cable Carrier",
  IFCLIGHTFIXTURE: "Light Fixture",
  IFCSANITARYTERMINAL: "Sanitary Terminal",
  IFCAIRTERMINAL: "Air Terminal",
};

/** `IFCBUILDINGSTOREY` → `Building Storey`, `IFCWALL` → `Wall`. */
export function prettifyCategory(category: string) {
  if (!category) return "";
  const key = category.toUpperCase();
  const known = NAMES[key];
  if (known) return known;

  const token = category.replace(/^IFC/i, "");
  if (!token) return category;

  // Mixed case (`WallStandardCase`) already carries word boundaries.
  if (/[a-z]/.test(token) && /[A-Z]/.test(token)) {
    return token.replace(/([a-z0-9])([A-Z])/g, "$1 $2");
  }
  return token.charAt(0).toUpperCase() + token.slice(1).toLowerCase();
}
