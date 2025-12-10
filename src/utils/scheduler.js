export const checkSchedule = (
  actorName,
  projectStartStr,
  projectEndStr,
  roster
) => {
  // 1. SAFETY: If no actor is assigned yet, return neutral
  if (!actorName) return { status: "NEUTRAL", message: "Unassigned" };

  // 2. FIND ACTOR IN ROSTER
  // We use lowercase comparison to be safe
  const actor = roster.find(
    (r) => (r["name"] || "").toLowerCase() === actorName.toLowerCase()
  );

  if (!actor) {
    return { status: "UNKNOWN", message: "Actor not found in roster" };
  }

  const projectStart = new Date(projectStartStr);
  const today = new Date();

  // Normalize times to midnight to ensure accurate date comparison
  projectStart.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);

  // =========================================================
  // CHECK 1: STATUS
  // =========================================================
  const status = (actor["status"] || "").toLowerCase();

  // FAIL: If status implies they are gone
  if (status === "on hiatus" || status === "inactive") {
    return {
      status: "CONFLICT",
      message: `Status is '${actor["status"]}'`,
    };
  }

  // =========================================================
  // CHECK 2: NEXT AVAILABLE DATE
  // =========================================================
  // Rule: If next_avail is set, and it is IN THE FUTURE,
  // and it is AFTER the project start date, they are busy.
  const nextAvailStr = actor["next_avail"];

  if (nextAvailStr) {
    const nextAvail = new Date(nextAvailStr);

    if (!isNaN(nextAvail.getTime())) {
      nextAvail.setHours(0, 0, 0, 0);

      // Only care if Next Avail is in the future (after today)
      if (nextAvail > today) {
        // If Project starts BEFORE they become available -> CONFLICT
        if (projectStart < nextAvail) {
          return {
            status: "CONFLICT",
            message: `Not avail until ${nextAvail.toLocaleDateString()}`,
          };
        }
      }
    }
  }

  // =========================================================
  // CHECK 3: BOOKOUT RANGES
  // =========================================================
  // Format Expected: "2026-01-23 to 2026-01-30, 2026-05-17 to 2026-05-30"
  const bookoutsStr = actor["bookouts"];

  if (bookoutsStr) {
    // Split by comma to get ranges
    const ranges = bookoutsStr.split(",").map((s) => s.trim());

    for (let range of ranges) {
      // Split "Start to End" (Handle 'to' or ' - ')
      const parts = range.split(/ to | - /i);

      if (parts.length === 2) {
        const bookStart = new Date(parts[0]);
        const bookEnd = new Date(parts[1]);

        if (!isNaN(bookStart.getTime()) && !isNaN(bookEnd.getTime())) {
          bookStart.setHours(0, 0, 0, 0);
          bookEnd.setHours(0, 0, 0, 0);

          // Rule: If the project start date falls INSIDE this range -> CONFLICT
          if (projectStart >= bookStart && projectStart <= bookEnd) {
            return {
              status: "CONFLICT",
              message: `Booked: ${parts[0]} - ${parts[1]}`,
            };
          }
        }
      }
    }
  }

  // =========================================================
  // SUCCESS
  // =========================================================
  return { status: "CLEAR", message: "Available" };
};
