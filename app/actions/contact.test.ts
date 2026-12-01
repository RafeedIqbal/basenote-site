import assert from "node:assert/strict";
import test, { type TestContext } from "node:test";
import { JWT } from "google-auth-library";
import nextHeaders from "next/headers";

import { submitContactForm } from "@/app/actions/contact";
import { submitPrivateLabelProject } from "@/app/actions/private-label-project";
import { CONTACT_SHEET_HEADERS } from "@/lib/contact-delivery";
import { visitorMatchFrom } from "@/lib/contact-submission";
import { PRIVACY_COOKIE } from "@/lib/privacy-choice";
import { FORM_HONEYPOT_FIELD, FORM_SUBMITTED_AT_FIELD } from "@/lib/form-guard-constants";
import { TURNSTILE_RESPONSE_FIELD } from "@/lib/turnstile-constants";

type Failure = "http" | "network" | "timeout" | "invalid-json" | "invalid-response";
type Options = { resend?: Failure; sheet?: Failure; erp?: Failure | "on"; erpStatus?: number; auth?: boolean; headers?: string[] };
type Request = { url: URL; init?: RequestInit };
type Mail = { from: string; to: string[]; reply_to: string; subject: string; text: string; html: string; attachments?: { filename: string; content: string }[] };

function setup(t: TestContext, options: Options = {}) {
  const environment = {
    TURNSTILE_SECRET_KEY: "test-only-secret",
    TURNSTILE_ALLOWED_HOSTNAMES: "www.basenotesolutions.com",
    RESEND_API_KEY: "test-only-resend-key",
    RESEND_SENDER_EMAIL: "sender@example.invalid",
    DESTINATION_INBOX: "marketing@example.invalid",
    GOOGLE_SHEETS_CLIENT_EMAIL: "service-account@example.invalid",
    GOOGLE_SHEETS_PRIVATE_KEY: "test-only\\nprivate-key",
    GOOGLE_SHEETS_SPREADSHEET_ID: "test-only-spreadsheet",
  };
  if (options.erp) {
    Object.assign(environment, { ERP_LEAD_INTAKE_URL: "https://erp.example.invalid/api/v1/lead-intake", ERP_LEAD_INTAKE_KEY: "test-only-erp-key" });
  }
  const previous = { ...process.env };
  Object.assign(process.env, environment);
  t.after(() => {
    for (const key of Object.keys(environment)) {
      if (previous[key] === undefined) delete process.env[key];
      else process.env[key] = previous[key];
    }
  });
  const logs = t.mock.method(console, "error", () => {});
  const authClients: JWT[] = [];
  // Auth and every HTTP request are stubbed before invoking the real actions.
  const auth = t.mock.method(JWT.prototype, "getAccessToken", async function (this: JWT) {
    authClients.push(this);
    if (options.auth) throw new Error("Private credentials must never be logged");
    return { token: "test-only-access-token" };
  });
  const requests: Request[] = [];
  const used = new Set<string>();
  t.mock.method(globalThis, "fetch", async (input: string | URL | globalThis.Request, init?: RequestInit) => {
    const url = new URL(input instanceof globalThis.Request ? input.url : input.toString());
    requests.push({ url, init });
    init?.signal?.throwIfAborted();
    if (url.hostname === "challenges.cloudflare.com") {
      const token = (init?.body as URLSearchParams).get("response") ?? "";
      if (token === "invalid" || used.has(token)) {
        return Response.json({ success: false, "error-codes": ["timeout-or-duplicate"] });
      }
      used.add(token);
      return Response.json({ success: true, action: "contact", hostname: "www.basenotesolutions.com" });
    }
    assert.ok(["api.resend.com", "sheets.googleapis.com", "erp.example.invalid"].includes(url.hostname), "Unexpected network destination");
    assert.equal(init?.cache, "no-store");
    assert.ok(init?.signal instanceof AbortSignal);
    if (url.hostname === "sheets.googleapis.com" && init?.method !== "POST") {
      return Response.json({ values: [options.headers ?? CONTACT_SHEET_HEADERS] });
    }
    const failure = url.hostname === "api.resend.com" ? options.resend : url.hostname === "erp.example.invalid" ? (options.erp === "on" ? undefined : options.erp) : options.sheet;
    if (failure === "http") return Response.json({ error: "Private upstream body" }, {
      status: url.hostname === "erp.example.invalid" ? (options.erpStatus ?? 503) : 503,
    });
    if (failure === "network") throw new Error("Private upstream network details");
    if (failure === "timeout") throw new DOMException("Private upstream timeout details", "TimeoutError");
    if (failure === "invalid-json") return new Response("not-json", { status: 200 });
    if (failure === "invalid-response") return Response.json({});
    if (url.hostname === "erp.example.invalid") return Response.json({ lead: "00000000-0000-7000-8000-000000000001" });
    return url.hostname === "api.resend.com"
      ? Response.json({ id: "test-message-id" }, { status: 201 })
      : Response.json({ updates: { updatedRows: 1 } });
  });
  const data = new FormData();
  data.set("fullName", "Test Visitor");
  data.set("email", "visitor@example.invalid");
  data.set("interest", "Private Label");
  data.set("message", "A test enquiry that must never leave this process.");
  data.set("spoken", "No");
  data.set("fragrance", "Not sure yet");
  data.set(FORM_SUBMITTED_AT_FIELD, String(Date.now() - 5000));
  data.set(TURNSTILE_RESPONSE_FIELD, "fresh-token");
  return {
    data, requests, auth, authClients, logs,
    emails: () => requests.filter(({ url }) => url.hostname === "api.resend.com"),
    appends: () => requests.filter(({ url, init }) => url.hostname === "sheets.googleapis.com" && init?.method === "POST"),
    erp: () => requests.filter(({ url }) => url.hostname === "erp.example.invalid"),
    mail: () => JSON.parse(requests.find(({ url }) => url.hostname === "api.resend.com")!.init!.body as string) as Mail,
    row: () => (JSON.parse(requests.find(({ url, init }) => url.hostname === "sheets.googleapis.com" && init?.method === "POST")!.init!.body as string) as { values: string[][] }).values[0],
  };
}

const png = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10, 0]);
const jpg = Buffer.from([255, 216, 255, 0]);

for (const [name, submit, source] of [
  ["contact", submitContactForm, "/contact"],
  ["guide", submitPrivateLabelProject, "/private-label/guide"],
] as const) {
  for (const length of [254, 255]) {
    test(`${name} ${length === 254 ? "accepts" : "rejects"} a ${length}-character email`, async (t) => {
      const h = setup(t, { erp: "on" });
      const email = `${"a".repeat(64)}@${"b".repeat(63)}.${"c".repeat(63)}.${"d".repeat(length - 198)}.test`;
      assert.equal(email.length, length);
      h.data.set("email", email);
      assert.equal((await submit(h.data)).success, length === 254);
      if (length === 254) {
        const body = JSON.parse(h.erp()[0].init!.body as string);
        assert.equal(body.email, email);
        assert.equal(body.form, source);
        assert.equal(body.submission_id, h.row()[1]);
        assert.equal(h.mail().reply_to, email);
      } else {
        assert.equal(h.requests.length, 0);
        assert.equal(h.auth.mock.callCount(), 0);
      }
    });
  }

  for (const failure of ["network", "timeout", "invalid-json", "invalid-response"] as const) {
    test(`${name} isolates an ERP ${failure} without retrying or disclosing enquiry data`, async (t) => {
      const h = setup(t, { erp: failure });
      assert.deepEqual(await submit(h.data), { success: true });
      assert.equal(h.erp().length, 1);
      assert.equal(h.emails().length, 1);
      assert.equal(h.appends().length, 1);
      assert.equal(h.logs.mock.callCount(), 1);
      assert.doesNotMatch(JSON.stringify(h.logs.mock.calls), /visitor@|test-only|Private upstream|A test enquiry/);
      delete process.env.RESEND_API_KEY;
      delete process.env.GOOGLE_SHEETS_PRIVATE_KEY;
      h.data.set(TURNSTILE_RESPONSE_FIELD, `fresh-${failure}`);
      assert.equal((await submit(h.data)).success, false);
      assert.equal(h.erp().length, 2);
    });
  }

  for (const erpStatus of [403, 409, 422, 429]) {
    test(`${name} preserves email and Sheets delivery on ERP HTTP ${erpStatus}`, async (t) => {
      const h = setup(t, { erp: "http", erpStatus });
      assert.deepEqual(await submit(h.data), { success: true });
      assert.equal(h.erp().length, 1);
      assert.equal(h.emails().length, 1);
      assert.equal(h.appends().length, 1);
      assert.equal(h.logs.mock.callCount(), 1);
      assert.deepEqual(h.logs.mock.calls[0].arguments, ["Contact delivery failed", {
        submissionId: h.row()[1], destination: "erp", category: "http", status: erpStatus,
      }]);
    });
  }

  test(`${name} delivers once, rejects token replay, and accepts a fresh submission`, async (t) => {
    const h = setup(t);
    h.data.set("form", "/untrusted-client-value");
    assert.deepEqual(await submit(h.data), { success: true });
    assert.equal(h.emails().length, 1);
    assert.equal(h.appends().length, 1);
    assert.equal(h.row()[2], source);
    const firstId = h.row()[1];
    const emailRequest = h.emails()[0];
    assert.equal(emailRequest.url.href, "https://api.resend.com/emails");
    assert.equal(emailRequest.init?.method, "POST");
    const emailHeaders = new Headers(emailRequest.init?.headers);
    assert.equal(emailHeaders.get("Authorization"), "Bearer test-only-resend-key");
    assert.equal(emailHeaders.get("Idempotency-Key"), `enquiry/${firstId}`);
    assert.equal((await submit(h.data)).success, false);
    assert.equal(h.emails().length, 1);
    assert.equal(h.appends().length, 1);
    h.data.set(TURNSTILE_RESPONSE_FIELD, "fresh-retry");
    assert.deepEqual(await submit(h.data), { success: true });
    assert.equal(h.emails().length, 2);
    assert.equal(h.appends().length, 2);
    assert.notEqual((JSON.parse(h.appends()[1].init!.body as string) as { values: string[][] }).values[0][1], firstId);
  });

  for (const token of ["missing", "invalid"]) {
    test(`${name} rejects a ${token} token before uploads, authentication or delivery`, async (t) => {
      const h = setup(t);
      if (token === "missing") h.data.delete(TURNSTILE_RESPONSE_FIELD);
      else h.data.set(TURNSTILE_RESPONSE_FIELD, "invalid");
      h.data.append("inspiration", new File(["not-a-png"], "test.png", { type: "image/png" }));
      const readImage = t.mock.method(File.prototype, "arrayBuffer", async () => { throw new Error("Image must not be read"); });
      const result = await submit(h.data);
      assert.equal(result.success, false);
      if (!result.success) assert.match(result.error, /verification/i);
      assert.equal(readImage.mock.callCount(), 0);
      assert.equal(h.auth.mock.callCount(), 0);
      assert.equal(h.emails().length + h.appends().length, 0);
    });
  }

  test(`${name} retains the honeypot and timing guards`, async (t) => {
    const h = setup(t);
    h.data.set(FORM_HONEYPOT_FIELD, "spam.example");
    assert.deepEqual(await submit(h.data), { success: true });
    h.data.delete(FORM_HONEYPOT_FIELD);
    h.data.set(FORM_SUBMITTED_AT_FIELD, String(Date.now()));
    assert.deepEqual(await submit(h.data), { success: true });
    h.data.set(FORM_SUBMITTED_AT_FIELD, String(Date.now() - 3 * 60 * 60 * 1000));
    assert.equal((await submit(h.data)).success, false);
    assert.equal(h.requests.length, 0);
    assert.equal(h.auth.mock.callCount(), 0);
  });

  for (const [resend, sheet, success] of [[true, false, true], [false, true, true], [true, true, false]] as const) {
    test(`${name} handles failures independently: Resend=${resend}, Sheets=${sheet}`, async (t) => {
      const h = setup(t, { resend: resend ? "http" : undefined, sheet: sheet ? "http" : undefined });
      assert.equal((await submit(h.data)).success, success);
      assert.equal(h.emails().length, 1);
      assert.equal(h.appends().length, 1);
      assert.equal(h.logs.mock.callCount(), Number(resend) + Number(sheet));
      assert.match(JSON.stringify(h.logs.mock.calls), /submissionId/);
      assert.doesNotMatch(JSON.stringify(h.logs.mock.calls), /visitor@|test-only|Private upstream|A test enquiry/);
    });
  }

  test(`${name} sends safe JPG and PNG names and original bytes as attachments`, async (t) => {
    const h = setup(t);
    h.data.append("inspiration", new File([png], "../../private-name.png", { type: "image/png" }));
    h.data.append("inspiration", new File([jpg], "private-name.jpg", { type: "image/jpeg" }));
    assert.deepEqual(await submit(h.data), { success: true });
    assert.deepEqual(h.mail().attachments, [
      { filename: "inspiration-1.png", content: png.toString("base64") },
      { filename: "inspiration-2.jpg", content: jpg.toString("base64") },
    ]);
    assert.equal(h.row()[8], "inspiration-1.png, inspiration-2.jpg");
  });

  for (const [label, file] of [
    ["WebP", new File(["RIFF0000WEBP"], "test.webp", { type: "image/webp" })],
    ["disguised WebP", new File(["RIFF0000WEBP"], "test.png", { type: "image/png" })],
    ["mismatched MIME", new File([png], "test.jpg", { type: "image/jpeg" })],
    ["empty file", new File([], "test.png", { type: "image/png" })],
  ] as const) {
    test(`${name} rejects ${label} before either delivery`, async (t) => {
      const h = setup(t);
      h.data.append("inspiration", file);
      assert.equal((await submit(h.data)).success, false);
      assert.equal(h.emails().length + h.appends().length, 0);
      assert.equal(h.auth.mock.callCount(), 0);
    });
  }

  for (const scenario of ["count", "size"]) {
    test(`${name} retains the upload ${scenario} limit`, async (t) => {
      const h = setup(t);
      if (scenario === "count") {
        for (let index = 0; index < 4; index++) h.data.append("inspiration", new File([png], "test.png", { type: "image/png" }));
      } else {
        h.data.append("inspiration", new File([new Uint8Array(3 * 1024 * 1024 + 1)], "large.png", { type: "image/png" }));
      }
      assert.equal((await submit(h.data)).success, false);
      assert.equal(h.emails().length + h.appends().length, 0);
    });
  }
}

test("contact maps all fields, escapes HTML, sanitizes headers and stores formula-like text literally", async (t) => {
  const h = setup(t);
  h.data.set("fullName", "  Visitor\r\nBcc: someone  ");
  h.data.set("company", "=HYPERLINK(\"https://example.invalid\",\"company\")");
  h.data.set("message", "  <script>alert('x')</script>\n& next line  ");
  assert.deepEqual(await submitContactForm(h.data), { success: true });
  const row = h.row();
  assert.equal(new Date(row[0]).toISOString(), row[0]);
  assert.match(row[1], /^[a-f\d-]{36}$/);
  assert.deepEqual(row.slice(2), ["/contact", "Visitor\r\nBcc: someone", "visitor@example.invalid", "=HYPERLINK(\"https://example.invalid\",\"company\")", "Private Label", "<script>alert('x')</script>\n& next line", ""]);
  const mail = h.mail();
  assert.equal(mail.from, "Basenote Contact <sender@example.invalid>");
  assert.deepEqual(mail.to, ["marketing@example.invalid"]);
  assert.equal(mail.reply_to, "visitor@example.invalid");
  assert.equal(mail.subject, "[Basenote] Private Label enquiry from Visitor Bcc: someone");
  assert.match(mail.html, /&lt;script&gt;alert\(&#39;x&#39;\)&lt;\/script&gt;<br \/>&amp; next line/);
  assert.ok(mail.text.includes(row[7]));
  assert.ok(mail.text.includes(row[1]));
  assert.equal(mail.attachments, undefined);
  assert.equal(h.appends()[0].url.searchParams.get("valueInputOption"), "RAW");
  assert.equal(h.appends()[0].url.searchParams.get("insertDataOption"), "INSERT_ROWS");
  assert.ok(decodeURIComponent(h.appends()[0].url.pathname).endsWith("/'Sheet1'!A:I:append"));
  assert.equal(h.authClients[0].key, "test-only\nprivate-key");
  assert.deepEqual(h.authClients[0].scopes, ["https://www.googleapis.com/auth/spreadsheets"]);
  assert.equal(h.authClients[0].transporter.defaults.timeout, 10000);
  assert.equal(h.authClients[0].transporter.defaults.retry, false);
  assert.equal(h.authClients[0].transporter.defaults.signal, h.appends()[0].init?.signal);
});

test("guide keeps project details together in all three destinations", async (t) => {
  const h = setup(t, { erp: "on" });
  h.data.set("phone", "+44 123456789");
  h.data.set("bottle", "100ml reference");
  h.data.set("cap", "round cap");
  h.data.set("fragrance", "Bespoke");
  h.data.set("notes", "A detailed project brief\nwith references.");
  assert.deepEqual(await submitPrivateLabelProject(h.data), { success: true });
  assert.deepEqual(h.row().slice(2, 7), ["/private-label/guide", "Test Visitor", "visitor@example.invalid", "", "Private Label"]);
  const body = JSON.parse(h.erp()[0].init!.body as string);
  assert.equal(body.form, "/private-label/guide");
  assert.equal(body.submission_id, h.row()[1]);
  assert.equal(body.message, h.row()[7]);
  assert.equal(body.attachments, undefined);
  for (const detail of ["Phone / WhatsApp: +44 123456789", "Already spoken to Basenote: No", "100ml reference", "round cap", "Fragrance route: Bespoke", "A detailed project brief\nwith references."]) {
    assert.ok(h.row()[7].includes(detail));
    assert.ok(h.mail().text.includes(detail));
  }
});

for (const failure of ["network", "timeout", "invalid-json", "invalid-response"] as const) {
  for (const destination of ["resend", "sheet"] as const) {
    test(`${destination} ${failure} still allows the other destination without retrying`, async (t) => {
      const h = setup(t, { [destination]: failure });
      assert.deepEqual(await submitContactForm(h.data), { success: true });
      assert.equal(h.emails().length, 1);
      assert.equal(h.appends().length, 1);
      assert.equal(h.logs.mock.callCount(), 1);
    });
  }
}

for (const variable of ["RESEND_API_KEY", "RESEND_SENDER_EMAIL", "DESTINATION_INBOX", "GOOGLE_SHEETS_CLIENT_EMAIL", "GOOGLE_SHEETS_PRIVATE_KEY", "GOOGLE_SHEETS_SPREADSHEET_ID"]) {
  test(`missing ${variable} only disables its own destination`, async (t) => {
    const h = setup(t);
    delete process.env[variable];
    assert.deepEqual(await submitContactForm(h.data), { success: true });
    const sheetsMissing = variable.startsWith("GOOGLE_");
    assert.equal(h.emails().length, sheetsMissing ? 1 : 0);
    assert.equal(h.appends().length, sheetsMissing ? 0 : 1);
    assert.match(JSON.stringify(h.logs.mock.calls), /configuration/);
  });
}

test("missing both configurations returns a retryable failure", async (t) => {
  const h = setup(t);
  delete process.env.RESEND_API_KEY;
  delete process.env.GOOGLE_SHEETS_PRIVATE_KEY;
  const result = await submitContactForm(h.data);
  assert.equal(result.success, false);
  if (!result.success) assert.match(result.error, /try again/i);
  assert.equal(h.emails().length + h.appends().length, 0);
});

test("the ERP receives the enquiry with its bearer key, and an ERP-only delivery counts as success", async (t) => {
  const h = setup(t, { erp: "on" });
  h.data.set("company", "Example Brand");
  assert.deepEqual(await submitContactForm(h.data), { success: true });
  const [request] = h.erp();
  assert.equal((request.init?.headers as Record<string, string>).Authorization, "Bearer test-only-erp-key");
  const body = JSON.parse(request.init!.body as string) as Record<string, string>;
  assert.deepEqual({ ...body, submission_id: "id" }, {
    submission_id: "id", form: "/contact", full_name: "Test Visitor", email: "visitor@example.invalid",
    company: "Example Brand", interest: "Private Label", message: "A test enquiry that must never leave this process.",
    fbc: "", fbp: "", client_ip: "", user_agent: "",
  });
  assert.equal(body.submission_id, h.row()[1]);
  delete process.env.RESEND_API_KEY;
  delete process.env.GOOGLE_SHEETS_PRIVATE_KEY;
  h.data.set(TURNSTILE_RESPONSE_FIELD, "fresh-erp-only");
  assert.deepEqual(await submitContactForm(h.data), { success: true });
  assert.equal(h.erp().length, 2);
});

test("without the ERP variables nothing goes to the ERP and nothing is logged", async (t) => {
  const h = setup(t);
  assert.deepEqual(await submitContactForm(h.data), { success: true });
  assert.equal(h.erp().length, 0);
  assert.equal(h.logs.mock.callCount(), 0);
});

test("an ERP failure is logged by category only and blocks neither other destination", async (t) => {
  const h = setup(t, { erp: "http" });
  assert.deepEqual(await submitContactForm(h.data), { success: true });
  assert.equal(h.emails().length + h.appends().length, 2);
  assert.equal(h.erp().length, 1);
  assert.equal(h.logs.mock.callCount(), 1);
  assert.match(JSON.stringify(h.logs.mock.calls), /"destination":"erp","category":"http","status":503/);
  assert.doesNotMatch(JSON.stringify(h.logs.mock.calls), /visitor@|test-only|Private upstream|A test enquiry/);
});

for (const [label, url, key] of [
  ["only the URL", "https://erp.example.invalid/api/v1/lead-intake", undefined],
  ["only the key", undefined, "test-only-erp-key"],
  ["a URL that is not https", "http://erp.example.invalid/api/v1/lead-intake", "test-only-erp-key"],
] as const) {
  test(`an ERP configured with ${label} is a configuration failure that sends nothing`, async (t) => {
    const h = setup(t, { erp: "on" });
    if (url) process.env.ERP_LEAD_INTAKE_URL = url;
    else delete process.env.ERP_LEAD_INTAKE_URL;
    if (key) process.env.ERP_LEAD_INTAKE_KEY = key;
    else delete process.env.ERP_LEAD_INTAKE_KEY;
    assert.deepEqual(await submitContactForm(h.data), { success: true });
    assert.equal(h.erp().length, 0);
    assert.equal(h.logs.mock.callCount(), 1);
    assert.match(JSON.stringify(h.logs.mock.calls), /"destination":"erp","category":"configuration"/);
  });
}

test("visitor matching prefers the host's IP headers and truncates Meta cookies and the user agent", () => {
  const cookies = (values: Record<string, string>) => ({ get: (name: string) => name === PRIVACY_COOKIE ? { value: "v1.01" } : (name in values ? { value: values[name] } : undefined) });
  const match = visitorMatchFrom(cookies({ _fbc: `fb.1.1.${"c".repeat(300)}`, _fbp: "fb.1.1.123" }), new Headers({
    "x-real-ip": "203.0.113.7",
    "x-forwarded-for": "198.51.100.1, 10.0.0.1",
    "cf-connecting-ip": "192.0.2.99",
    "user-agent": "u".repeat(600),
  }));
  assert.equal(match.fbc.length, 255);
  assert.equal(match.fbp, "fb.1.1.123");
  assert.equal(match.clientIp, "203.0.113.7");
  assert.equal(match.userAgent.length, 512);
  const forwarded = (headers: Record<string, string>) => visitorMatchFrom(cookies({}), new Headers(headers)).clientIp;
  assert.equal(forwarded({ "x-real-ip": "not-an-ip", "x-forwarded-for": " 2001:db8::1 , 10.0.0.1" }), "2001:db8::1");
  assert.equal(forwarded({ "x-forwarded-for": "unknown, 198.51.100.1", "cf-connecting-ip": "192.0.2.99" }), "");
  assert.deepEqual(visitorMatchFrom(cookies({}), new Headers()), { fbc: "", fbp: "", clientIp: "", userAgent: "" });
});

test("Google authentication failure still delivers email without logging credentials", async (t) => {
  const h = setup(t, { auth: true });
  assert.deepEqual(await submitContactForm(h.data), { success: true });
  assert.equal(h.emails().length, 1);
  assert.equal(h.appends().length, 0);
  assert.doesNotMatch(JSON.stringify(h.logs.mock.calls), /Private credentials/);
});

test("unexpected sheet headers stop the append without modifying cells or blocking email", async (t) => {
  const h = setup(t, { headers: ["Unrelated content"] });
  assert.deepEqual(await submitContactForm(h.data), { success: true });
  assert.equal(h.appends().length, 0);
  assert.equal(h.emails().length, 1);
  assert.match(JSON.stringify(h.logs.mock.calls), /sheet_headers/);
});

test("invalid contact fields and guide choices never start delivery", async (t) => {
  const h = setup(t);
  h.data.set("email", "invalid");
  assert.equal((await submitContactForm(h.data)).success, false);
  h.data.set("email", "visitor@example.invalid");
  h.data.set("message", "x".repeat(5001));
  assert.equal((await submitContactForm(h.data)).success, false);
  h.data.set("packaging", "unlisted option");
  assert.equal((await submitPrivateLabelProject(h.data)).success, false);
  assert.equal(h.requests.length, 0);
});

test("Meta visitor identifiers require an explicit current advertising choice", () => {
  for (const value of [undefined, "", "v1.00", "v1.10", "v1.01-extra", "v0.11"]) {
    const requested: string[] = [];
    const cookies = { get(name: string) { requested.push(name); return value === undefined ? undefined : { value }; } };
    assert.deepEqual(visitorMatchFrom(cookies, new Headers({ "x-real-ip": "203.0.113.7", "user-agent": "Synthetic browser" })), { fbc: "", fbp: "", clientIp: "", userAgent: "" });
    assert.deepEqual(requested, [PRIVACY_COOKIE], "Tracking cookies must not be read before consent");
  }
});

test("analytics reports only an allowlisted offer after consent and confirmed delivery", async (t) => {
  const h = setup(t);
  const jar = { get: (name: string) => name === PRIVACY_COOKIE ? { name, value: "v1.10" } : undefined };
  t.mock.method(nextHeaders, "cookies", async () => jar as Awaited<ReturnType<typeof nextHeaders.cookies>>);
  t.mock.method(nextHeaders, "headers", async () => new Headers());
  h.data.set("interest", "Perfume Websites");
  h.data.set(FORM_HONEYPOT_FIELD, "automated submission");
  assert.deepEqual(await submitContactForm(h.data), { success: true });
  h.data.delete(FORM_HONEYPOT_FIELD);
  assert.deepEqual(await submitContactForm(h.data), { success: true, analyticsInterest: "Perfume Websites" });
  h.data.set(TURNSTILE_RESPONSE_FIELD, "second-fresh-token");
  h.data.set("interest", "client@example.invalid");
  assert.deepEqual(await submitContactForm(h.data), { success: true, analyticsInterest: "Other" });
  h.data.set("email", "invalid");
  assert.equal((await submitContactForm(h.data)).success, false);
});
