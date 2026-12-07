#!/usr/bin/env node
// Refreshes site/sanctions/evm.json: every EVM-format (0x...) address on OFAC's SDN list.
// Source: github.com/0xB10C/ofac-sanctioned-digital-currency-addresses (branch "lists"), rebuilt daily from OFAC's own XML.
// Run: node scripts/update-sanctions.mjs   then commit site/sanctions/evm.json.
import { writeFileSync } from "node:fs";
const BASE = "https://raw.githubusercontent.com/0xB10C/ofac-sanctioned-digital-currency-addresses/lists/";
const LISTS = ["ETH", "USDC", "USDT", "ARB", "BSC", "ETC"]; // every list whose addresses are EVM-format
const out = new Set();
for (const l of LISTS) {
  const r = await fetch(`${BASE}sanctioned_addresses_${l}.txt`);
  if (!r.ok) throw new Error(`${l}: HTTP ${r.status}`);
  for (const line of (await r.text()).split(/\r?\n/)) if (/^0x[0-9a-fA-F]{40}$/.test(line.trim())) out.add(line.trim().toLowerCase());
}
if (out.size < 50) throw new Error(`only ${out.size} addresses; refusing to write a suspiciously short list`);
const doc = { source: "OFAC SDN list (Digital Currency Address fields), via github.com/0xB10C/ofac-sanctioned-digital-currency-addresses", updated: new Date().toISOString().slice(0, 10), count: out.size, addresses: [...out].sort() };
writeFileSync(new URL("../Handshake_OTC_Escrow/sanctions/evm.json", import.meta.url), JSON.stringify(doc, null, 0) + "\n");
console.log(`${out.size} addresses written`);
