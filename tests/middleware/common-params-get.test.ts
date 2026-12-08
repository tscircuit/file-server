import { expect, test } from "bun:test"
import { withRouteSpec } from "lib/middleware/with-winter-spec"
import { createWinterSpecFromRouteMap } from "winterspec"
import { z } from "zod"

test("GET commonParams reads query parameters without a JSON body", async () => {
  const bundle = createWinterSpecFromRouteMap({
    "/example": withRouteSpec({
      methods: ["GET"],
      commonParams: z.object({ file_path: z.string() }),
      jsonResponse: z.object({ file_path: z.string() }),
    })((req, ctx) => ctx.json({ file_path: req.commonParams.file_path })),
  })

  const response = await bundle.makeRequest(
    new Request("http://localhost/example?file_path=index.tsx"),
  )

  expect(response.status).toBe(200)
  expect(await response.json()).toEqual({ file_path: "index.tsx" })
})
