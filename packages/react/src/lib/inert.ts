import * as React from "react";

const REACT_MAJOR = Number(React.version.split(".")[0] ?? "0");

/**
 * Build the `inert` attribute props in a way that works across React versions.
 *
 * React 18 treats `inert` as an unknown attribute and only renders string
 * values (`inert=""`), while React 19 treats it as a boolean attribute and
 * warns when passed an empty string. Passing the right shape per major version
 * keeps the attribute present and warning-free on both React 18 and React 19.
 *
 * @param inactive - Whether the element should be inert.
 * @returns Props object to spread onto the element (empty when not inert).
 */
export function inertProps(inactive: boolean): Record<string, unknown> {
  if (!inactive) return {};
  return REACT_MAJOR >= 19 ? { inert: true } : { inert: "" };
}
