import { describe, expect, test } from "bun:test"
import { normalizePath } from "../../lib/utils/normalize-path"

describe("normalizePath", () => {
  test("collapses every repeated slash group, not just the first", () => {
    expect(normalizePath("a///b///c.txt")).toBe("a/b/c.txt")
    expect(normalizePath("a//b//c//d")).toBe("a/b/c/d")
  })

  test("is idempotent", () => {
    for (const input of ["a///b///c.txt", "a//b//c//d", "/a//b/", "a/b"]) {
      const once = normalizePath(input)
      expect(normalizePath(once)).toBe(once)
    }
  })

  test("keeps the existing leading and trailing slash behaviour", () => {
    expect(normalizePath("")).toBe("")
    expect(normalizePath("/")).toBe("")
    expect(normalizePath("/a/b/")).toBe("a/b")
  })
})
