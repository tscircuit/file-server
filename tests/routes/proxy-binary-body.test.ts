import { describe, expect, test } from "bun:test"
import { getTestServer } from "../fixtures/get-test-server"

const BINARY_PAYLOAD = new Uint8Array([0x00, 0xff, 0xfe, 0x80, 0x41])

describe("proxy route binary and method bodies", () => {
  test.each(["POST", "PUT", "PATCH"] as const)(
    "preserves binary request body bytes for %s",
    async (method) => {
      const { url } = await getTestServer()
      let received: Uint8Array | null = null
      const upstream = Bun.serve({
        port: 0,
        async fetch(req) {
          received = new Uint8Array(await req.arrayBuffer())
          return new Response("ok")
        },
      })
      try {
        const res = await fetch(`${url}/proxy`, {
          method,
          headers: { "X-Target-Url": `http://127.0.0.1:${upstream.port}` },
          body: BINARY_PAYLOAD,
        })
        expect(res.status).toBe(200)
        expect(received).not.toBeNull()
        expect(Array.from(received!)).toEqual(Array.from(BINARY_PAYLOAD))
      } finally {
        upstream.stop(true)
      }
    },
  )

  test.each(["DELETE", "OPTIONS"] as const)(
    "forwards the request body for %s",
    async (method) => {
      const { url } = await getTestServer()
      let receivedMethod = ""
      let receivedLength = -1
      const upstream = Bun.serve({
        port: 0,
        async fetch(req) {
          receivedMethod = req.method
          receivedLength = (await req.arrayBuffer()).byteLength
          return new Response(null, { status: 204 })
        },
      })
      try {
        const res = await fetch(`${url}/proxy`, {
          method,
          headers: {
            "X-Target-Url": `http://127.0.0.1:${upstream.port}`,
            "Content-Type": "application/octet-stream",
          },
          body: BINARY_PAYLOAD,
        })
        expect(res.status).toBe(204)
        expect(receivedMethod).toBe(method)
        expect(receivedLength).toBe(BINARY_PAYLOAD.byteLength)
      } finally {
        upstream.stop(true)
      }
    },
  )
})
