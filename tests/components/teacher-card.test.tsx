import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import { TeacherCard } from "@/components/teacher-card"

describe("TeacherCard", () => {
  it("renders teacher with basic details", () => {
    const teacher = {
      name: "Shafrin Akter Zerin",
      role: "Kids time junior's teacher",
      qualifications: "Child development",
      experience: "2 years"
    }

    render(<TeacherCard teacher={teacher} />)

    expect(screen.getByText("Shafrin Akter Zerin")).toBeDefined()
    expect(screen.getByText("Kids time junior's teacher")).toBeDefined()
    expect(screen.getByText("Child development")).toBeDefined()
    expect(screen.getByText("2 years")).toBeDefined()
    expect(screen.getByText("Faculty Educator")).toBeDefined()
  })

  it("renders director rank badge when role is Director", () => {
    const director = {
      name: "Sami Director",
      role: "Branch Director",
      experience: "10 years"
    }

    render(<TeacherCard teacher={director} />)

    expect(screen.getByText("Sami Director")).toBeDefined()
    expect(screen.getByText("Executive Director")).toBeDefined()
  })

  it("renders coordinator rank badge when role is Coordinator", () => {
    const coordinator = {
      name: "Rahim Coordinator",
      role: "Branch Coordinator",
      experience: "5 years"
    }

    render(<TeacherCard teacher={coordinator} />)

    expect(screen.getByText("Rahim Coordinator")).toBeDefined()
    expect(screen.getAllByText("Branch Coordinator").length).toBeGreaterThanOrEqual(1)
  })
})
