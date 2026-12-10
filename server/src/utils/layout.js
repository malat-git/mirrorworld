const EPS = 1e-6;

// Returns an error message if the layout is invalid for this venue, otherwise null.
export function checkLayoutFits(objects, { lengthM, widthM, entrances, exits }) {
  for (const o of objects) {
    if (
      o.x < 0 ||
      o.y < 0 ||
      o.x + o.w > lengthM + EPS ||
      o.y + o.h > widthM + EPS
    ) {
      return `A ${o.kind} is outside the venue boundary`;
    }
  }

  const count = (kind) => objects.filter((o) => o.kind === kind).length;

  if (count("entrance") > entrances) {
    return `The layout has ${count("entrance")} entrances but this venue allows only ${entrances}`;
  }
  if (count("exit") > exits) {
    return `The layout has ${count("exit")} exits but this venue allows only ${exits}`;
  }

  return null;
}