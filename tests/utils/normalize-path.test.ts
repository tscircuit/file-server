import { expect, test } from "bun:test"
import { normalizePath } from "../../lib/utils/normalize-path"

test("normalizePath collapses every repeated slash group, not just the first", () => {
  expect(normalizePath("a///b///c.txt")).toBe("a/b/c.txt")
  expect(normalizePath("a//b//c//d")).toBe("a/b/c/d")
  expect(normalizePath("//a//b//c")).toBe("a/b/c")
})

test("normalizePath is idempotent for multi-group repeated slashes", () => {
  for (const input of [
    "a///b///c.txt",
    "a//b//c//d",
    "///a//b//c/",
    "/a///b//c/",
  ]) {
    const once = normalizePath(input)
    const twice = normalizePath(once)
    expect(twice).toBe(once)
  }
})

test("normalizePath keeps single-separator paths and special cases intact", () => {
  expect(normalizePath("a/b/c")).toBe("a/b/c")
  expect(normalizePath("/")).toBe("")
  expect(normalizePath("")).toBe("")
  expect(normalizePath("a\\b\\c")).toBe("a/b/c") // windows separators
})

test("normalizePath strips leading and trailing separators", () => {
  expect(normalizePath("/a/b/")).toBe("a/b")
  expect(normalizePath("///a//b///")).toBe("a/b")
})
