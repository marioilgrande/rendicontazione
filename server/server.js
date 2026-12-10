import "dotenv/config";
import express from "express";
import nodemailer from "nodemailer";
import path from "node:path";
import { fileURLToPath } from "node:url";

/* Programma locale che spedisce le rendicontazioni via SMTP Register.
   Il file Excel arriva già pronto dal pannello. */
const PORT = Number(process.env.PORT || 5170);
const PAUSA = Number(process.env.SEND_DELAY_MS || 600);
const PAGINA = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "index.html");
const { SMTP_HOST, SMTP_USER, SMTP_PASS } = process.env;
const MITTENTE = process.env.SMTP_FROM_EMAIL || SMTP_USER || "";
const PRONTO = !!(SMTP_HOST && SMTP_USER && SMTP_PASS);

/* Solo queste pagine possono chiedere un invio. */
const ORIGINI = new Set(["https://rendicontazione.vercel.app", `http://localhost:${PORT}`, `http://127.0.0.1:${PORT}`]);
const HOST = new Set([`localhost:${PORT}`, `127.0.0.1:${PORT}`]);

const posta = PRONTO ? nodemailer.createTransport({
  host: SMTP_HOST, port: Number(process.env.SMTP_PORT || 465), secure: String(process.env.SMTP_SECURE ?? "true") === "true",
  auth: { user: SMTP_USER, pass: SMTP_PASS }, connectionTimeout: 20000, socketTimeout: 60000
}) : null;

const app = express();
app.disable("x-powered-by");
app.use((req, res, next) => {
  const o = req.headers.origin;
  if (!HOST.has(req.headers.host) || (o && !ORIGINI.has(o))) return res.status(403).json({ ok:false, error:"pagina non autorizzata" });
  if (o){
    res.set({ "Access-Control-Allow-Origin":o, "Vary":"Origin", "Access-Control-Allow-Headers":"Content-Type",
      "Access-Control-Allow-Methods":"GET,POST", "Access-Control-Allow-Private-Network":"true" });
  }
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});
app.use(express.json({ limit:"20mb" }));

app.get("/", (_q, res) => res.sendFile(PAGINA));
app.get("/api/health", (_q, res) => PRONTO ? res.json({ ok:true, versione:3, from:MITTENTE }) : res.status(500).json({ ok:false, error:"SMTP non configurato: controlla il file .env" }));
app.get("/api/verify-smtp", async (_q, res) => {
  try{ if (!posta) throw new Error("SMTP non configurato"); await posta.verify(); res.json({ ok:true }); }
  catch(e){ res.status(500).json({ ok:false, error:String(e?.message || e) }); }
});

/* Una mail alla volta, con una pausa per non superare i limiti di Register. */
let coda = Promise.resolve();
app.post("/api/send", (req, res) => {
  const { to, subject, text, filename, excel } = req.body || {};
  const allegato = Buffer.from(String(excel || ""), "base64");
  const errore = !posta ? "SMTP non configurato"
    : !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(String(to || "")) ? "indirizzo non valido"
    : !subject || !text ? "oggetto o testo mancante"
    : allegato.subarray(0, 4).toString("latin1") !== "PK\u0003\u0004" ? "file Excel mancante o non valido" : "";
  if (errore) return res.status(400).json({ ok:false, error:errore });
  coda = coda.then(async () => {
    try{
      const r = await posta.sendMail({ from:{ name:process.env.SMTP_FROM_NAME || "", address:MITTENTE }, to, subject, text,
        attachments:[{ filename:String(filename || "rendicontazione.xlsx"), content:allegato, contentType:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }] });
      if (!r.accepted?.length) throw new Error("indirizzo rifiutato dal server di posta");
      console.log(`  inviata a ${to}`);
      res.json({ ok:true, id:r.messageId });
    }catch(e){ console.log(`  NON inviata a ${to}: ${e?.message || e}`); res.status(502).json({ ok:false, error:String(e?.message || e) }); }
    await new Promise(r => setTimeout(r, PAUSA));
  });
});

/* Ascolta solo su questo computer, non sulla rete. */
app.listen(PORT, "127.0.0.1", () => console.log(`\n  Invio rendicontazioni attivo su http://localhost:${PORT}\n  Lascia aperta questa finestra finche' non hai finito.\n`));
