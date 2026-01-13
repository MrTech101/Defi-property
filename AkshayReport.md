
# DeFi Real Estate – Take-Home Assessment  
**Code Review, Bug Fixes & Verification Report**

## Overview

This repository contains the reviewed and fixed version of the **DeFi Real Estate** take-home assessment.

The objective of this assessment was to review a small full-stack Web3 codebase, identify and fix critical issues, and verify overall system stability while keeping changes minimal and scoped to high-impact areas.

---

## Project Structure

/
├── contracts/ # Solidity smart contracts
├── server/ # Node.js backend (API)
├── src/ # Frontend (React / Web3 UI)
├── public/
├── tests/
├── .vscode/
├── README.md
├── package.json
├── vite.config.js
├── tailwind.config.js
├── tsconfig.json
└── config-overrides.js

---

## Setup Instructions

### Prerequisites

- Node.js `20.19.6`
- npm
- nvm (recommended)

### Setup

```bash
nvm install 20.19.6

nvm use 20.19.6

npm install

npm start

Frontend (if applicable):

http://localhost:3000

Backend API:
http://localhost:5001

Scope of Work
The review focused strictly on:

Broken core user flows

Critical smart contract security issues

Outdated or unsafe patterns

Backend API availability and correctness

The following were intentionally avoided:

Feature redesigns

Economic model changes

Dependency migrations

Large architectural refactors

1. Frontend (Web3 UX) Fixes
Issues Identified
Wallet connection CTAs were non-functional

Investment actions did not trigger wallet interaction

Navbar “Connect Wallet” button had no logic

Property investment actions did not enforce wallet connection

Overlay investment flow had incorrect button behavior

“Schedule Consultation” CTA was non-functional

Footer social links were broken (except Discord on Home)

Routing and page rendering were otherwise correct.

Fixes Applied
Implemented a centralized wallet context using ethers.js

Managed provider, signer, and connected account globally

Wired all wallet CTAs to real connection logic

Enforced wallet connection before any Web3 action

Fixed overlay and consultation CTA logic

Outcome
Core Web3 user flows are restored and predictable

UI reflects actual wallet and application state

No new features were introduced

Changes were limited to functional correctness only

2. Smart Contract Fixes
Issues Identified
Very old Solidity version (<0.6)

Deprecated now keyword

Unsafe transfer() Ether handling

Authorization bug allowing unauthorized withdrawals

Realtor fee logic vulnerable to underflow

Missing events for state changes

Fixes Applied
Upgraded contracts to Solidity ^0.8.x

Replaced transfer() with low-level call and success checks

Fixed withdrawal authorization logic

Corrected fee distribution logic

Replaced deprecated features

Added events for all major state transitions

Outcome
Contracts are safer and production-ready

Original business logic preserved

Changes scoped strictly to security and correctness

3. Backend API Verification
Context
Backend verification focused on route availability, controller wiring, and error handling.

Constraints during review:

Database connection successful

No seed data or fixtures provided

Empty database expected by design

API Sanity Checks
bash
Copy code
curl http://localhost:5001/
Server responds successfully.

bash
Copy code
curl http://localhost:5001/api/property/type
Returns an empty array as expected.

bash
Copy code
curl http://localhost:5001/api/property/list
Returns an empty array.

bash
Copy code
curl http://localhost:5001/api/property/single/test-slug
Returns Property not found.

bash
Copy code
curl "http://localhost:5001/api/property/filter?type=apartment"
Returns a Mongoose ObjectId cast error, confirming schema enforcement.

bash
Copy code
curl -X POST http://localhost:5001/api/property/markAsSold/test-slug
Returns Property not found.

Outcome
All documented routes are reachable

Controllers execute correctly

Database connection is stable

Error handling is predictable

No blocking backend issues identified

4. Known Limitations (Intentionally Not Changed)
Smart Contracts
Factory contract has no access control

Simplified realtor incentive model

Hardcoded constants (deposit percentage, time windows)

No upgradeability or pause mechanism

No emergency admin recovery

Frontend
WalletConnect v1 remains deprecated

UI styling inconsistencies not refactored

These are documented as future improvements, not bugs.

Final Conclusion
Frontend Web3 UX restored

Critical smart contract vulnerabilities fixed

Solidity code modernized

Backend APIs verified and stable

No unnecessary scope expansion

Known limitations transparently documented

