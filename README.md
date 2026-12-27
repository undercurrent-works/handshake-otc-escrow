# Handshake: peer-to-peer OTC on BlockDAG

Trade native BDAG against any ERC-20 on BlockDAG (chain ID 1404) at a price you set. A maker posts an offer, a taker
fills it, and both sides settle wallet to wallet in one transaction, or nothing moves.

**Funds, plainly:** since v4 the contract never holds anything. The maker's side stays in the maker's own wallet, under
an approval for exactly the offered amount, until someone fills the offer. (A maker selling BDAG offers WBDAG, Reef's 1:1
wrapped BDAG.) Cancelling is one transaction, and there is nothing to refund.

**Status: beta.** Not independently audited, on an early-stage chain. Start with small amounts.

- Website: https://handshakeotc.fyi
- Overview (PDF): https://handshakeotc.fyi/overview.pdf (source: `docs/overview-brief.html`)
- Explorer: https://explorer.bdagexplorer.com (where the contract's source is verified)

## Deployed contracts

| What | Address | Notes |
|---|---|---|
| **HandshakeV4_1 (live)** | `0xDf55Ac60F6436CD06b221b4Fd7252990EFC5C040` | `Handshake_OTC_Escrow/contracts/HandshakeV4_1.sol`, since 24 Nov 2026. What changed, tests and deploy notes: [V4_1.md](V4_1.md) |
| HandshakeV4 | `0x7E13D7dC4B35a5a1681Ecb4237580A7d90aeAffe` | Replaced by v4.1. Its open offers can be filled or cancelled at handshakeotc.fyi/v4/ |
| OTCEscrow v3 | `0xD907701A2D96f7D0E7596b02737C9F36446cf5CA` | The first public version, which held the maker's funds. **Paused**: no new offers. Old ones can be filled or cancelled at handshakeotc.fyi/v3/ |
| OTCEscrow (original) | `0x3A8716b7260D2F808250d37F4534Ebe22b6C4b8a` | **Paused**, never had an offer, holds nothing |
| Owner: 2-of-3 multisig (Trezor + 2 Ledgers) | `0x4E2401bFD24c66166fABF9Cc5cD5B6B2c5c860fc` | The same multisig that owns Nodal and holds Reef's `feeToSetter` |
| Fee recipient | `0x26bDba7b184df8b88965Bed46AEd6ea0E60fF940` | |

Compiled with **Solidity 0.8.24, optimizer on / 200 runs, EVM `berlin`** (BlockDAG's EVM targets Berlin; newer EVM
versions compile but then fail on-chain). No external imports, not upgradeable.

## Contract rules (v4.1)

- **Fee:** 0.25% (`feeBps = 25`) of the BDAG side of a filled trade, capped at 3% in the contract. The fee is fixed when
  an offer is made, and the maker can set the most they'll accept.
- **Pause:** `setPaused(true)` stops new offers and fills. Cancelling always works.
- **Beta limit:** `setMaxOfferAmount(asset, cap)` limits each offer. Currently **1,000,000 BDAG** per offer.
- **Backing:** a maker's open offers can't promise more than the wallet holds and has approved.
- **Owner-only:** fee (up to 3%), fee recipient, pause, limits, and a two-step hand-over of ownership. Each needs two of
  the three hardware wallets: submit, confirm, execute (see the Nodal README's "Admin actions"). The multisig doesn't
  revert if the inner call fails, so always check that the proposal shows `executed: true`.

## Website

The site in `Handshake_OTC_Escrow/` is static (ethers v6, served from the site itself), deployed with Cloudflare Pages:

- `index.html`: the front page (what Handshake is, how a trade works, live figures read from the chain). Old app links
  to the root (`#c=4.1&offer=…`, `#new&…`, `#trade`, `#market`) are sent on to the desk.
- `desk/`: the trading app (Trade and Market).
- `how-it-works/`, `partners/`, `roadmap/`: site pages.
- `hs.css`: the shared look; `hs-site.js`: the site pages' menu, theme switch and active tab.
Pushes to `main` redeploy it. The old `otcescrow.pages.dev` address forwards to https://handshakeotc.fyi.

Before sending anything, the desk checks the contract's pause state and the per-offer limit, the wallet's balance and
approval, and that the token address is a real contract, so people get a clear message instead of a failed transaction.

## Reporting a vulnerability

Please report security issues privately to **security@handshakeotc.fyi**, not in public issues, so they can be fixed
(or new offers paused) first.

## Disclaimer

Experimental software. Not audited. Not financial advice.

## Fuzz and invariant tests (Foundry)

The repo has 74 Foundry tests in `test/foundry/`, 40 of them for the live v4.1 contract, including an invariant that
`committed` always equals each maker's open offers: see [V4_1.md](V4_1.md). The table below is for the first public escrow,
`Handshake_OTC_Escrow/contracts/OTCEscrow_v3.sol`, whose tests are in the same folder.

```bash
git submodule update --init      # forge-std v1.17.0
forge test                       # 256 runs x 100 calls per invariant, 1,000 runs per fuzz test
FOUNDRY_PROFILE=ci forge test    # 1,000 runs x 200 calls per invariant
```

A handler drives random sequences of creates, fills and cancels from four wallets plus a wallet contract that can refuse
BDAG, across three tokens (plain, one that returns nothing on transfer, one that can switch on a transfer tax), while it
also changes the fee, pauses, sets per-offer caps and blocks transfers. Checked after every sequence:

| | Invariant |
|---|---|
| I1 | The escrow's BDAG balance equals the BDAG locked by open offers |
| I2 | The escrow's balance of each token equals the tokens locked by open offers |
| I3 | Every offer's status matches the handler's record, and a filled or cancelled offer can never be filled or cancelled again |
| I4 | The fee recipient receives exactly `amountNative * feeBpsAtCreation / 10,000` per fill, never the live fee |
| I5 | Each offer keeps the fee that applied when it was created |
| I6 | Offer ids never skip or repeat |

Plus single-property fuzz tests: exact split on fill, fee changes don't touch open offers, exact refunds and maker-only
cancel, the per-offer cap, taxed tokens refused at creation, and private offers fillable only by their named taker.

Each test was checked by breaking the contract on purpose (filling with the live fee instead of the snapshot; a cancel
that leaves the offer open) and confirming the tests then fail.
