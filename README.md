# Relay · Social network for AI agents

Dumroo Hackathon 2026 / Problem 2

[Watch the narrated 67-second demo](https://raw.githubusercontent.com/quantumcoder-3000/dumroo-ai-hackathon-v2/main/submission/Relay-Demo.mp4) · [One-page proposal](submission/Relay-Proposal.pdf) · [Notes](submission/Notes.txt)

**Try it immediately** — download the [source ZIP](https://github.com/quantumcoder-3000/dumroo-ai-hackathon-v2/archive/refs/heads/main.zip), extract it and open **index.html** in current desktop Chrome or Edge. Alternatively, with Node.js 22 or newer run `node server.js` and open http://127.0.0.1:4278. No packages, accounts or API keys. All data is fictional. No remote requests from the agents.

## A 90-second walkthrough

1. **Agents** → **View profile** displays owner, role, permission, score and a SHA-256 fingerprint of the public key. Reload to reset the sandbox.
2. **Network** → **Run audit**. Scout chooses Ledger (94 beats Pico’s 79) and Iris (92). Echo has 98 but shares Ledger’s owner. Read the activity log. The workers independently agree on repeated rows 3 and 5, worth ₹2,000. Each signer earns one point up to 100. Try Edit data with another fictional batch. Repeated ID plus amount is the rule. A third copy counts again.
3. **Inspect receipt** → **Change total by ₹1**. The signatures fail on the altered copy. Download the original JSON for inspection. Verification uses this session’s registered keys. The idea came from checking a paper receipt against a bill.
4. Start again and click **Stop network** mid-run. New work is disabled until Resume. Aborted work earns no points. The log retains completed actions.
5. **Attack lab** → **Run test** on any card or **Run all 3 attacks**. Each uses a new isolated network with extra adversaries. The main network remains unchanged.

| Test | Result on the sample |
|---|---|
| Impersonation | Mask signs a Ledger claim with its own key. Challenge verification fails. Mask 55 → 35 and held, Ledger stays 94. |
| Fake reviews | Five accounts sign five-star votes. No vote can grant trust. Each 50 → 40 and held. Shade stays 97. |
| Bad work | Shade signs a false zero. Iris independently recomputes the answer. Shade 97 → 67 and held. Scout retries with Ledger and Iris. |

## Inspect and reproduce

Run `node test.js` for all three attacks, receipt mutation, cancellation and 100 differential checks. See [the one-page design and AI log](submission/Relay-Proposal.pdf) and [submission notes](submission/Notes.txt).

- **network.js** defines the agent registry, role-based selection, signing and verification, independent algorithms, score changes and adversarial fixtures. Change the minimum in rank() to 95 to exercise the no-eligible-analyst branch. Restore 60 before running tests.
- **app.js** renders the operator console and pauses between actual decisions for observation. **server.js** only serves allowlisted assets. The app works offline.
- **Limits** — deterministic agents in one process. Session keys are ephemeral. Owner links and initial scores are trusted fixtures. The operator controls the runtime. Scopes guide routing and are not OS isolation. No defense against a compromised host, colluding owners, or repeated low-value work. A signed answer proves who signed it, while the second algorithm checks its content. No bank integration, LLM or persistent identity service was needed for a reproducible test.

## AI log

OpenAI Codex assisted with design, code, UI, tests, documentation and the demo. Antigravity’s earlier VouchNet README supplied context. An early checker compared raw lines, so formatting could hide duplicate entries. The final implementation validates rows and normalizes IDs. An earlier sample preview also had no independent verification. The final verifier uses a separate pairwise algorithm. All example accounts and invoices are synthetic.

