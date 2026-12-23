import type { IncomingHttpHeaders } from "node:http";
import { request as httpsRequest } from "node:https";
import { brotliDecompressSync, gunzipSync, inflateSync } from "node:zlib";
import { CookieJar } from "tough-cookie";

export interface HttpsResponse {
  url: URL;
  status: number;
  headers: IncomingHttpHeaders;
  body: Buffer;
}

const maxBodySize = 8 * 1024 * 1024;
const redirectStatuses = new Set([301, 302, 303, 307, 308]);

export interface ReadOptions {
  ajax?: boolean;
  form?: URLSearchParams;
  sameOriginOnly?: boolean;
}

export class HttpsSession {
  constructor(
    private readonly origins: ReadonlySet<string>,
    private readonly userAgent: string,
    readonly cookies = new CookieJar(),
  ) {}

  async read(url: URL, signal: AbortSignal, referer?: URL, options: ReadOptions = {}): Promise<HttpsResponse> {
    for (let redirects = 0; redirects <= 10; redirects++) {
      if (!this.origins.has(url.origin) || url.username || url.password) {
        throw new Error("Unexpected HTTPS redirect target");
      }
      const response = await this.request(url, signal, referer, options);
      const { status, headers } = response;
      for (const cookie of headers["set-cookie"] ?? []) {
        this.cookies.setCookieSync(cookie, url.href, { ignoreError: true });
      }
      const redirect = redirectStatuses.has(status) && headers.location ? new URL(headers.location, url) : undefined;
      if (!redirect) return response;
      if (options.form || ((options.ajax || options.sameOriginOnly) && redirect.origin !== url.origin)) return response;
      referer ??= url;
      url = redirect;
    }
    throw new Error("Too many HTTPS redirects");
  }

  private request(url: URL, signal: AbortSignal, referer: URL | undefined, options: ReadOptions): Promise<HttpsResponse> {
    const cookie = this.cookies.getCookieStringSync(url.href);
    const headers: Record<string, string> = {
      "User-Agent": this.userAgent,
      "Accept-Encoding": "gzip, deflate, br",
      "Accept-Language": "zh-CN,zh;q=0.9",
    };
    if (cookie) headers.Cookie = cookie;
    if (referer) headers.Referer = referer.origin === url.origin ? referer.href : `${referer.origin}/`;
    if (options.ajax) {
      headers["X-Requested-With"] = "XMLHttpRequest";
      headers.Accept = options.form ? "*/*" : "text/html, */*; q=0.01";
    }
    const body = options.form?.toString();
    if (body !== undefined) {
      headers.Origin = url.origin;
      headers["Content-Type"] = "application/x-www-form-urlencoded; charset=UTF-8";
      headers["Content-Length"] = String(Buffer.byteLength(body));
    }

    return new Promise((resolve, reject) => {
      const request = httpsRequest(url, { headers, signal, method: body === undefined ? "GET" : "POST" }, async response => {
        try {
          const chunks: Buffer[] = [];
          let size = 0;
          for await (const chunk of response) {
            size += chunk.length;
            if (size > maxBodySize) throw new Error("HTTPS response is too large");
            chunks.push(chunk);
          }
          resolve({
            url,
            status: response.statusCode ?? 0,
            headers: response.headers,
            body: decompress(Buffer.concat(chunks), response.headers["content-encoding"]),
          });
        } catch (error) {
          reject(error);
        }
      });
      request.on("error", reject);
      request.end(body);
    });
  }
}

function decompress(body: Buffer, encoding?: string): Buffer {
  const options = { maxOutputLength: maxBodySize };
  switch (encoding) {
    case "gzip": return gunzipSync(body, options);
    case "deflate": return inflateSync(body, options);
    case "br": return brotliDecompressSync(body, options);
    default: return body;
  }
}
