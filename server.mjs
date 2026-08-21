import { createServer } from "node:http";
import { readFileSync } from "node:fs";

function loadEnvFile() {
  try { for (const line of readFileSync(".env", "utf8").split(/\r?\n/)) { const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*["']?([^"']*)["']?\s*$/); if (match && !process.env[match[1]]) process.env[match[1]] = match[2]; } } catch { /* .env is optional */ }
}
loadEnvFile();
const PORT = Number(process.env.PAYMENTS_API_PORT || 3000);
const ALLOWED_ORIGIN = process.env.PAYMENTS_APP_ORIGIN || "http://localhost:8080";
let accessToken = ""; let tokenExpiresAt = 0;
const json = (response, status, data) => response.writeHead(status, { "Content-Type": "application/json" }).end(JSON.stringify(data));
const cors = (response) => response.setHeader("Access-Control-Allow-Origin", ALLOWED_ORIGIN);

async function getAccessToken() {
  if (accessToken && Date.now() < tokenExpiresAt) return accessToken;
  const clientId = process.env.DROOPAY_CLIENT_ID; const clientSecret = process.env.DROOPAY_CLIENT_SECRET;
  if (!clientId || !clientSecret) throw new Error("As credenciais Droopay não estão configuradas no servidor.");
  const response = await fetch("https://payment.droopay.com/api/oauth/token", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ client_id: clientId, client_secret: clientSecret }) });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.access_token) throw new Error(data.message || "Não foi possível obter autorização de pagamento.");
  accessToken = data.access_token; tokenExpiresAt = Date.now() + 55 * 60 * 1000;
  return accessToken;
}

createServer(async (request, response) => {
  cors(response);
  if (request.method === "OPTIONS") return response.writeHead(204, { "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" }).end();
  if (request.method !== "POST" || request.url !== "/api/open/payment/card/live") return json(response, 404, { message: "Rota não encontrada." });
  try {
    let raw = ""; for await (const chunk of request) { raw += chunk; if (raw.length > 20_000) throw new Error("Pedido demasiado grande."); }
    const payment = JSON.parse(raw); const required = ["payment_number", "buyer_name", "buyer_email", "buyer_contact", "amount"];
    if (required.some((field) => !payment[field]) || !payment.card_info?.number || !payment.card_info?.cvc) return json(response, 400, { message: "Dados de pagamento incompletos." });
    const token = await getAccessToken();
    const providerResponse = await fetch("https://payment.droopay.com/api/open/payment/card/live", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify(payment) });
    const result = await providerResponse.json().catch(() => ({ message: "Resposta inválida do serviço de pagamento." }));
    return json(response, providerResponse.status, result);
  } catch (error) { return json(response, 500, { message: error instanceof Error ? error.message : "Erro interno ao processar pagamento." }); }
}).listen(PORT, () => console.log(`Payments API listening on http://localhost:${PORT}`));
