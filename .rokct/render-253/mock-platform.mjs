// Throwaway render helper (queue item 253, branch only, never merged): a
// stand-in for the platform gateway so the real sign-in page can be
// photographed in its two-factor step. Answers {cmd, payload} POSTs the way
// core's api.user.login and api.user.verify_login_otp answer.
import http from "node:http";

const SETUP = "otpauth://totp/Sticks%20Platforms:admin%40example.invalid?secret=JBSWY3DPEHPK3PXP&issuer=Sticks%20Platforms&algorithm=SHA1&digits=6&period=30";

function reply(cmd, payload) {
  if (cmd === "api.user.login") {
    const first = String(payload?.usr || "").startsWith("first");
    return { message: "Two-factor code required", status_code: 200,
      data: { two_factor_required: true, tmp_id: "render-challenge", method: "OTP App",
        setup: false, ...(first ? { otp_setup_uri: SETUP } : {}) } };
  }
  if (cmd === "api.user.verify_login_otp") {
    if (payload?.otp !== "123456") return { message: "Incorrect verification code", status_code: 401 };
    return { message: "Logged In", status_code: 200,
      data: { access_token: "k:s", refresh_token: "r", user: { email: "admin@example.invalid", firstname: "Ray" } } };
  }
  return {};
}

http.createServer((req, res) => {
  let body = "";
  req.on("data", (c) => (body += c));
  req.on("end", () => {
    let cmd = "", payload = {};
    try { ({ cmd, payload } = JSON.parse(body || "{}")); } catch {}
    console.log("mock:", req.method, req.url, cmd);
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ message: reply(cmd, payload) }));
  });
}).listen(8100, "127.0.0.1", () => console.log("mock platform on 8100"));
