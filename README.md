# PARAVION TECHNOLOGIES
## Sovereign Multi-Hop Freeze Mesh — Interactive Demonstration Prototype

**Live Deployment URL:** [https://paravion-sovereign-freeze-mesh-8453684881.asia-southeast1.run.app](https://paravion-sovereign-freeze-mesh-8453684881.asia-southeast1.run.app)

> [!IMPORTANT]
> **DEMO ONLY DISCLAIMER**: This repository contains an interactive design demonstration prototype and proof-of-concept. It is **not** a fully functional application, product, or utility. All core features (including databases, networks, encryption layers, and bank gateways) are simulated entirely client-side using mock scenarios. It is not connected to any live core banking channels or real-world security infrastructure.

Welcome to the **Paravion Sovereign Freeze Mesh** interactive prototype. This application is a fully realized proof-of-concept demonstrating a synchronized, cross-bank fraud mitigation and coordinated freeze dispatch network. 

Designed for review by Indian Cyber Cell Investigators, NPCI officials, and Reserve Bank of India (RBI) security examiners, this demonstration visualizes a highly secure, privacy-preserving zero-trust dashboard designed to outpace cybercriminals and secure scam outflows before cash-outs can occur.

---

### PROTOTYPE FEATURES & NAVIGATION GUIDE

The prototype includes five deeply connected views simulating the day-to-day operations of an high-integrity interbank security network:

* **View 1 — Role-Based Secure Login:** Enables selection of three independent roles (**Investigator**, **Supervisor**, or **Bank Liaison**). The interface enforces role-based restrictions, dynamically showing/hiding screens, variables, and sensitive controls based on authorization profiles (Least-Privilege Enforcement).
* **View 2 — Investigator Intake Dashboard:** Form controls managing case creation. Users can lodge new incidents or select from our **3 prebuilt demo scenarios** to immediately populate the money trail. This dashboard features strict data-masking which logs every single "Reveal" action in real-time.
* **View 3 — Money Trail Visualization:** Renders an animated SVG topological network tracing fraud money through multiple banking hops and highlighting layering anomalies. Locking indicators offer interactive tooltips explaining enclave encryption standards.
* **View 4 — Coordinated Freeze Dispatch Console:** Features the **Four-Eyes Operational Gate**, where freeze packages cannot be broadcasted without digital sign-offs from a Supervisor account. This view displays an interactive comparative panel showcasing sequential manual workflows (6-8 hours) against our concurrent API blast (~90 seconds).
* **View 5 — Immutable Cryptographic Audit Log:** A complete ledger logging tracking, approvals, and decryptions. Rows are bound by a cryptographic SHA-256 hash chain (incorporating the previous record's signature), modeling how tampering is automatically made evident.

---

### WHAT IS SIMULATED VS. WHAT WOULD BE REAL IN PRODUCTION

#### 1. Simulated Elements (Prototype Sphere)
* **Underlying Databases:** Run memory-side inside a React context state engine. Clearing/reloading the browser resets the records.
* **Web Endpoints:** The websocket broadcasts and interbank endpoints are simulated using realistic CSS delay animations and console streams. No real bank accounts or external API pipelines are connected.
* **Cryptographic Signatures & Hashes:** Calculated instantly client-side using streamlined hashing algorithms. While mathematically linked, they are illustrative mock representations of SHA-256 primitives.

#### 2. Real Production Architecture (Pilot Sphere)
* **Dedicated Hardware Enclaves:** Host servers operate on **Confidential Computing Infrastructure** (AWS Nitro Enclaves, Intel SGX) ensuring data cannot be read by system administrators or container operators.
* **Physical HSM Key Storage:** True formats encryption (Format-Preserving Encryption) utilizing hardware cryptographic modules ensuring key retrieval is physically locked.
* **Mutual TLS 1.3:** Complete enforcement of two-way TLS authentication with IP whitelisting between bank nodal endpoints.

---

### BLUEPRINT: COMPONENT STACK REQUIRED FOR A REAL PILOT

To transition this Paravion Technologies prototype into an active pilot program, four essential components must be developed or integrated:

1. **Enterprise Identity Provider (IDP - Auth Gate):**
   * *Required System:* Integration with Keycloak, Okta, or government-backed Identity Servers (e.g. India's Single Sign-On).
   * *Purpose:* Manage multi-factor biometric authentication, FIDO2 tokens, and digital signatures for operators.
2. **Key Management & HSM Integration:**
   * *Required System:* Integration with cloud HSMs (AWS CloudHSM, Azure Dedicated HSM) or local HSM devices.
   * *Purpose:* Guard Master Encryption Keys (MEKs) and handle real-time code-signing / verification.
3. **National Cybercrime Registry Portal Integration (I4C Gateway):**
   * *Required System:* API adapter connecting directly to India's National Cyber Crime Reporting Portal (NCRP) / Citizen Financial Cyber Fraud Reporting System.
   * *Purpose:* Continuously scrape incoming UPI/IMPS claims to autonomously kickstart tracing passes.
4. **Interbank Core Banking API Gateways (Finacle / TCS BaNCS Connectors):**
   * *Required System:* Custom API connectors linking to participating banks' Core Banking Systems.
   * *Purpose:* Receive incoming Freeze JSON tokens and execute instant hold-funds procedures via backend SQL transactions.

---

### HOW TO RUN & PREVIEW

To launch the Paravion Sovereign Freeze Mesh container locally and inspect the code:

1. **Install Dependencies:**
   ```bash
   npm install
   ```
2. **Execute Development Server:**
   ```bash
   npm run dev
   ```
   *Note: The platform is preconfigured to bind the server exclusively to port `3000` on URL host `0.0.0.0`.*
3. **Analyze Code Integrity:**
   ```bash
   npm run lint
   ```
4. **Compile Production Assets:**
   ```bash
   npm run build
   ```

---

### QUICK-START INSTRUCTIONS FOR REVIEWERS
1. Start at **View 1 (Login Gate)**. Select **Investigator**, then click **Authenticate**.
2. On **View 2 (Investigator Dashboard)**, select one of the three pre-built demo scenarios at the top (e.g., *Demo Case #1*) to load a complex money trail.
3. Hover over victim details and click the **Eye icon** next to the masked values. Notice how this exposes the value and simultaneously logs a decryption event on **View 5 (Audit Log)**.
4. Switch to **View 3 (Money Trail Map)** to inspect the visual SVG flow map of mule nodes.
5. Head to **View 4 (Freeze Dispatch)**. Click **Compile Freeze Package**. You will see an alert that a Supervisor signature is required.
6. Click **Logout** (Header), log back in as **Supervisor/Auditor**.
7. Return to **View 4 (Freeze Dispatch)**. Write an audit observation, and click **Grant Dual Signature**.
8. Execute the **Simultaneous Freeze Dispatch** and watch every institution in the multi-hop network freeze parallel assets inside 90 seconds!
9. Switch to **View 5 (Immutable Audit Log)**. Expand row dropdowns to inspect the SHA-256 hash chain linkages proving security lineage.
