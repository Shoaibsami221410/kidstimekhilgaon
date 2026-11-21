import { describe, it, expect } from "vitest";
import { getTeacherRank, sortTeachersByRank, groupTeachersByRank } from "@/lib/teacher-rank";

describe("teacher-rank utility", () => {
  it("correctly identifies director rank", () => {
    expect(getTeacherRank("Branch Director")).toBe("director");
    expect(getTeacherRank("Managing Director")).toBe("director");
    expect(getTeacherRank("Founder & Director")).toBe("director");
    expect(getTeacherRank("Principal")).toBe("director");
    expect(getTeacherRank("Head of Branch")).toBe("director");
  });

  it("correctly identifies coordinator rank", () => {
    expect(getTeacherRank("Branch Coordinator")).toBe("coordinator");
    expect(getTeacherRank("Academic Co-ordinator")).toBe("coordinator");
    expect(getTeacherRank("In-charge")).toBe("coordinator");
    expect(getTeacherRank("Lead Teacher")).toBe("coordinator");
  });

  it("correctly defaults to teacher rank", () => {
    expect(getTeacherRank("Kids time junior's teacher")).toBe("teacher");
    expect(getTeacherRank("Arts Teacher")).toBe("teacher");
    expect(getTeacherRank("Clay & Craft teacher")).toBe("teacher");
    expect(getTeacherRank(null)).toBe("teacher");
    expect(getTeacherRank(undefined)).toBe("teacher");
  });

  it("sorts teachers hierarchically with Director first, Coordinator second, Teachers third", () => {
    const list = [
      { name: "Dipu", role: "Clay & Craft teacher" },
      { name: "Sami", role: "Branch Director" },
      { name: "Priya", role: "Arts Teacher" },
      { name: "Rahim", role: "Academic Coordinator" },
      { name: "Shafrin", role: "Kids time junior's teacher" }
    ];

    const sorted = sortTeachersByRank(list);
    expect(sorted[0].name).toBe("Sami"); // Director
    expect(sorted[1].name).toBe("Rahim"); // Coordinator
    expect(sorted.slice(2).map(t => t.name)).toEqual(["Dipu", "Priya", "Shafrin"]);
  });

  it("groups teachers into directors, coordinators, and teachers", () => {
    const list = [
      { name: "Sami", role: "Director" },
      { name: "Rahim", role: "Coordinator" },
      { name: "Dipu", role: "Teacher" }
    ];

    const grouped = groupTeachersByRank(list);
    expect(grouped.directors).toHaveLength(1);
    expect(grouped.coordinators).toHaveLength(1);
    expect(grouped.teachers).toHaveLength(1);
    expect(grouped.hasHierarchy).toBe(true);
  });
});
