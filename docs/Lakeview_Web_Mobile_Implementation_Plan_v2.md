# Lakeview Digital Ekub & Microfinance PLC
# Web + Mobile Production-Ready Implementation Plan

**Document Version:** 2.0.0  
**Document Type:** Engineering Implementation Plan — Execution-Ready  
**Scope:** Web Portal + Mobile Application (iOS / Android)  
**Authority Owner:** CEO / Top-Level Authorized User  
**Source Inputs:**  
- Lakeview Strategic Business Plan (Master)  
- Live Video Witness Module Specification  
- Lakeview Web + Mobile Implementation Plan v1.x  

**Phase Delivery Schedule:**

| Phase | Title | Target |
|---|---|---|
| Phase 1 | Manual Operations Only — Full Failsafe | Month 2 (Production) |
| Phase 2 | Bank API Integration | Month 12 |
| Phase 3 | Microfinance Ecosystem | Month 24 |

---

## Document Control

| Field | Value |
|---|---|
| Status | Production-Ready Draft |
| Author Role | Senior Technical Documentation Architect |
| Requires Approval From | CEO or Designated Executive Approver |
| Version History | See Section 1.3 |
| Supersedes | Lakeview_Web_Mobile_Implementation_Plan v1.x |

### 1.1 Revision Notes — v2.0.0

- Phase 1 manual payment slip submission workflow added in full detail
- SQL DDL schema expanded for all Phase 1 through Phase 3 entities
- Configurable Calculation Framework restructured with formula declarations
- RBAC expanded with feature-level permission matrix
- Live Video Witness module fully integrated into draw engine workflow
- Seleme (digital bidding) engine moved to Phase 2 with complete specification
- Metadata Credit Scoring engine specified for Phase 3
- MFI capital accumulation logic declared as configurable parameters
- Dagna (administrative first-draw) privilege documented under governance
- Co-guarantor circle logic added under draw security rules
- Default penalty matrix (Tier 1 / Tier 2 / Tier 3) fully specified

### 1.2 Scope Exclusions

- No pricing tables in this document
- No bank API credentials or vendor-specific connection strings
- Microfinance regulatory thresholds (NBE capital minimums) are configurable parameters; exact ETB values are not hardcoded

---

## 2. Non-Negotiable Delivery Constraints

### 2.1 Phase 1 Hard Constraints

- No Bank API integration of any kind
- No Microfinance implementation of any kind
- Manual verification is the **sole source of truth** for draw eligibility
- Manual approval must **remain a permanent failsafe** in all later phases
- All contribution evidence in Phase 1 must be uploaded by the member and approved by an authorized staff role
- Draw eligibility must be calculated **only from approved manual records**
- No automated financial transfer may be triggered in Phase 1

### 2.2 System-Wide Engineering Principles

- Every operational rule must be **configurable via the rule engine**
- Every calculation must be **explicitly declared** in the configuration registry
- Every calculation input must be **editable only by authorized roles**
- Every rule change must be **versioned, approved, and audit-logged**
- No hidden constants are allowed in business logic
- All major state transitions must produce an immutable audit event
- Web and Mobile must maintain **full feature parity** on all member-facing workflows
- Offline-safe and manual fallback flows must be preserved in every phase
- The platform must support **Amharic and English** as first-class languages

---

## 3. Platform Architecture Overview

### 3.1 Channel Structure

```
┌───────────────────────────────────────────────────────────────┐
│                     LAKEVIEW PLATFORM                         │
├────────────────────────┬──────────────────────────────────────┤
│      WEB PORTAL        │          MOBILE APP                  │
│  - Admin Console       │  - Member Onboarding                 │
│  - Staff Review Queue  │  - Payment Slip Upload               │
│  - Executive Dashboard │  - Contribution Tracker              │
│  - Finance Dashboard   │  - Draw Participation                │
│  - Group Management    │  - Live Witness Stream               │
│  - Rule Management     │  - Push Notifications                │
│  - Audit Viewer        │  - Group Activity Feed               │
│  - Report Center       │  - Account Dashboard                 │
└────────────────────────┴──────────────────────────────────────┤
│                     SHARED BACKEND SERVICES                    │
│  Identity · Group · Cycle · Contribution · Verification       │
│  Draw Engine · Witness Stream · Notification · Audit Trail    │
│  Rules Engine · Config Registry · File Storage · Reports      │
└───────────────────────────────────────────────────────────────┘
```

### 3.2 Technology Stack (Implementation-Ready)

| Layer | Technology |
|---|---|
| Web Frontend | React 18 + TypeScript + TailwindCSS |
| Mobile App | React Native (Expo) — iOS + Android |
| API Layer | Node.js (NestJS) or Go — REST + WebSocket |
| Database | PostgreSQL 15 (Primary), Redis (Cache / Session) |
| File Storage | S3-compatible object store (MinIO self-hosted or AWS S3) |
| WebRTC (Witness) | mediasoup or LiveKit (self-hostable SFU) |
| Auth | JWT + TOTP (FIDO2 for Phase 2+) |
| Queue | BullMQ (Redis-backed) — async job processing |
| Search | PostgreSQL Full-Text Search (Phase 1); Meilisearch (Phase 2+) |
| SMS | Ethio Telecom / Safaricom Africa SMS Gateway |
| Push Notifications | Firebase Cloud Messaging (FCM) |
| Monitoring | Prometheus + Grafana |
| Deployment | Docker Compose (Phase 1); Kubernetes (Phase 2+) |

### 3.3 Phase Boundary Rules

```
Phase 1: Internal APIs only
         No external financial connections
         Manual human approval gates every financial state change

Phase 2: Bank of Abyssinia API introduced as supplementary layer
         Manual verification remains active as fallback
         No microfinance workflows enabled

Phase 3: Microfinance workflows added only after:
         - Bank integration is stable for ≥ 3 months
         - Rule governance is fully operational
         - NBE regulatory sign-off is obtained
         - CEO activates Phase 3 gate
```

---

## 4. Role-Based Access Control (RBAC)

### 4.1 Governance Principle

Access is granted by role assignment, not by assumption. Every role has an explicit scope, an allowed action set, a prohibited action set, and defined approval boundaries. The CEO or designated Top-Level Authorized User holds supreme authority over all rule definitions and phase gates.

### 4.2 Role Hierarchy

```
Level 1 ── CEO / Top-Level Authorized User
Level 2 ── Board / Executive Approver
Level 3 ── CTO / System Administrator
Level 4 ── CFO / Finance Director
Level 5 ── Operations Manager
Level 6 ── Finance Officer / Verification Officer
Level 7 ── Moderator / Group Admin (Dagna)
Level 8 ── Auditor / Compliance Reviewer
Level 9 ── Support Agent
Level 10 ── Member
Level 11 ── Guest / Applicant
```

### 4.3 Role Responsibility Matrix

| Role | Core Responsibility | Key Authorities |
|---|---|---|
| CEO | Final policy authority; phase gate approval; executive override | Approve/retire global rules; authorize phase launches; override exception blocks; view all records |
| Board / Executive Approver | Strategic change review; governance exception endorsement | Approve rule bundles; validate risk controls; endorse phase transitions |
| CTO / System Administrator | System configuration; environment management; technical deployments | Manage users/roles/permissions; configure environments; deploy features; manage file storage |
| CFO / Finance Director | Financial governance; reserve accounts; MFI capital tracking | Approve reserve allocation rules; sign off on financial workflow configs; review escrow reports |
| Operations Manager | Daily workflow supervision; queue health; escalation management | Manage group operations; assign verification officers; escalate disputes; override SLA timers |
| Finance Officer / Verification Officer | Contribution evidence review; financial submission approval | Review and approve/reject payment slips; flag anomalies; reconcile records (Phase 2+) |
| Moderator / Group Admin (Dagna) | Group-level operations; membership; draw scheduling | Create groups (within rules); manage member requests; schedule draws; initiate witness sessions |
| Auditor / Compliance Reviewer | Independent records review; governance audit | Read-only full access to logs, approvals, exception history, configuration change history |
| Support Agent | Member assistance; basic ticketing | Reset member access flows; submit support tickets on member behalf; escalate to Operations |
| Member | Platform participant | Register; complete KYC; join groups; submit contribution proof; participate in draws; attend witness sessions |
| Guest / Applicant | Pre-registration user | View public information; submit onboarding application |

### 4.4 Feature-Level Permission Matrix

| Feature | CEO | Board | SysAdmin | CFO | OpsManager | FinOfficer | GroupAdmin | Auditor | Support | Member |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| Create global rule | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Approve global rule | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Publish approved rule | ✅ | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Edit configurable params | ✅ | ❌ | ✅ | ✅ | ⚠️ scoped | ❌ | ❌ | ❌ | ❌ | ❌ |
| Create group | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ | ✅ | ❌ | ❌ | ❌ |
| Approve group activation | ✅ | ✅ | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Review contribution proof | ✅ | ❌ | ❌ | ❌ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Approve contribution | ✅ | ❌ | ❌ | ❌ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Reject contribution | ✅ | ❌ | ❌ | ❌ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Submit contribution proof | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| Schedule draw | ✅ | ❌ | ❌ | ❌ | ✅ | ❌ | ✅ | ❌ | ❌ | ❌ |
| Start witness session | ✅ | ❌ | ❌ | ❌ | ✅ | ❌ | ✅ | ❌ | ❌ | ❌ |
| Execute draw | ✅ | ❌ | ❌ | ❌ | ✅ | ❌ | ✅ | ❌ | ❌ | ❌ |
| View audit logs | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ | ✅ | ❌ | ❌ |
| Export reports | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ | ✅ | ❌ | ❌ |
| Activate phase gate | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Manage user roles | ✅ | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| View member dashboard | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ self only |

### 4.5 Authority Hierarchy — Absolute Rules

- Only the **CEO or designated Top-Level Authorized User** may approve final rule definitions, modify global business logic, and activate phase gates
- The **CTO / System Administrator** may implement technical configurations only after an approved rule instruction exists in writing
- The **CFO / Finance Director** may define reserve allocation rules but requires CEO co-approval before publication
- The **Finance Officer** may validate and approve/reject individual submissions but may not define governance policy
- The **Group Admin / Dagna** may manage group-level operations only within bounds set by approved global rules
- All rule changes must be versioned and linked to an approval record with a CEO-level signature
- Emergency rule changes must receive post-action CEO approval within 24 hours and must be audit-logged as emergency actions

---

## 5. Rule Management and Approval Lifecycle

### 5.1 Rule Categories

| Category | Examples |
|---|---|
| Contribution Rules | Due date, grace period, amount per cycle type, late fee calculation |
| Eligibility Rules | Minimum approved contributions for draw entry, exclusion conditions |
| Verification Rules | Acceptable proof types, reviewer SLA, duplicate detection policy |
| Draw Rules | Draw schedule, randomness policy, tie-break policy, winner exclusion |
| Witness Rules | Minimum attendee count, mode selection, recording retention period |
| Notification Rules | Trigger events, channels, timing, retry policy |
| Escalation Rules | SLA thresholds, automatic escalation targets, override authority |
| Phase-Gate Rules | Prerequisite conditions for activating Phase 2 and Phase 3 features |
| Penalty Rules | Tier definitions, penalty rates, credit score deduction weights |
| Reserve Rules | MFI reserve deduction rate, bidding yield split (Phase 2+) |
| Microfinance Rules | Loan eligibility thresholds, repayment terms, credit score floors (Phase 3) |

### 5.2 Rule Lifecycle States

```
Draft ──► Internal Review ──► Compliance Check ──► CEO Approval
                                                        │
                                                        ▼
                                                    Published
                                                        │
                                                        ▼
                                                     Active
                                                        │
                                              (New version drafted)
                                                        │
                                                        ▼
                                                   Superseded
                                                        │
                                                        ▼
                                                    Archived
```

### 5.3 Rule Approval Workflow — Step by Step

1. Authorized policy author creates a rule draft in the Rule Management module
2. Operations Manager reviews draft for operational feasibility
3. Auditor / Compliance Reviewer checks alignment with regulations and existing policy
4. CTO / System Administrator confirms technical implementation feasibility
5. CEO or designated Top-Level Authorized User approves or returns the draft
6. Upon CEO approval, the rule is published with a version number and an effective date
7. The platform applies the rule only to future transactions unless CEO explicitly approves retroactive application
8. All actions in this flow produce audit events
9. Superseded rules remain readable in history; they are never deleted

### 5.4 Rule Change Mandatory Fields

Every rule record must carry:

- `rule_id` — system-generated UUID
- `rule_name` — human-readable name
- `rule_category` — from the category list above
- `version` — semantic version string (e.g., `1.0.0`)
- `status` — lifecycle state
- `authored_by` — user_id
- `approved_by` — CEO user_id
- `effective_date` — timestamp
- `rollback_version` — reference to previous active version
- `phase_scope` — which phase(s) this rule applies to
- `description` — plain-language description
- `parameter_keys` — list of configurable parameter keys this rule controls
- `change_reason` — mandatory text field

---

## 6. Configurable Calculation Framework

### 6.1 Governance Rule

No calculation may use a constant that is not exposed in the configuration registry. Engineering implements formulas only after all parameter names, default values, allowed ranges, validation rules, and editable roles are approved and recorded.

### 6.2 Configuration Parameter Registry

Every parameter below is stored in the `config_parameters` table (see Section 10). Parameters are grouped by formula.

---

#### FORMULA-001: Contribution Eligibility Score

**Purpose:** Determines whether a member qualifies for draw entry in the current cycle.

**Formula:**

```
eligibility_score = (approved_contributions / required_contributions) × 100

If eligibility_score >= eligibility_threshold → member is ELIGIBLE
If eligibility_score <  eligibility_threshold → member is INELIGIBLE
```

**Parameters:**

| Parameter Key | Type | Default | Allowed Range | Editable By |
|---|---|---|---|---|
| `required_contributions_weekly` | Integer | 1 | 1–52 | CEO, Operations Manager |
| `required_contributions_monthly` | Integer | 1 | 1–12 | CEO, Operations Manager |
| `eligibility_threshold_pct` | Decimal | 100.0 | 50.0–100.0 | CEO |
| `grace_window_hours` | Integer | 48 | 0–168 | CEO, Operations Manager |

---

#### FORMULA-002: Late Payment Classification

**Purpose:** Classifies a contribution submission as On-Time, Late, or Overdue.

**Formula:**

```
hours_late = submission_timestamp - due_timestamp (in hours)

If hours_late <= 0                         → ON_TIME
If hours_late > 0 AND hours_late <= grace_window_hours  → LATE
If hours_late > grace_window_hours         → OVERDUE
```

**Parameters:**

| Parameter Key | Type | Default | Allowed Range | Editable By |
|---|---|---|---|---|
| `grace_window_hours` | Integer | 48 | 0–168 | CEO, Operations Manager |
| `due_time_weekly` | Time (EAT) | 10:00 | Any valid time | CEO |
| `due_time_monthly` | Time (EAT) | 10:00 | Any valid time | CEO |

---

#### FORMULA-003: Default Penalty Calculation

**Purpose:** Computes the financial penalty and credit score deduction for a missed contribution.

**Penalty Tier Matrix (all values are configurable parameters):**

| Tier | Condition | Configurable Parameter Key | Default Penalty |
|---|---|---|---|
| Tier 1 | 1 missed cycle (within grace) | `tier1_flat_penalty_etb` | Configurable |
| Tier 2 | 2–3 missed cycles | `tier2_penalty_etb` + `tier2_credit_score_drop` | Configurable |
| Tier 3 | More than threshold missed | `tier3_penalty_etb` + `tier3_platform_access_suspension` | Configurable |

**Formula:**

```
If missed_cycles == 1:
    penalty = tier1_flat_penalty_etb

If missed_cycles >= 2 AND missed_cycles <= tier2_upper_bound:
    penalty = tier2_penalty_etb
    credit_score_deduction = tier2_credit_score_drop

If missed_cycles > tier2_upper_bound:
    penalty = tier3_penalty_etb
    suspend_access = true
    trigger_co_guarantor_debit = true
```

**Parameters:**

| Parameter Key | Type | Default | Allowed Range | Editable By |
|---|---|---|---|---|
| `tier1_flat_penalty_etb` | Decimal | configurable | 0–∞ | CEO, CFO |
| `tier2_penalty_etb` | Decimal | configurable | 0–∞ | CEO, CFO |
| `tier2_credit_score_drop` | Integer | configurable | 0–100 | CEO, CFO |
| `tier2_upper_bound` | Integer | 3 | 2–10 | CEO |
| `tier3_penalty_etb` | Decimal | configurable | 0–∞ | CEO, CFO |
| `tier3_co_guarantor_trigger` | Boolean | true | true/false | CEO |
| `tier3_suspension_duration_days` | Integer | configurable | 1–365 | CEO |

---

#### FORMULA-004: Draw Entry Pool Count

**Purpose:** Computes the number of eligible members for a draw.

**Formula:**

```
eligible_count = total_members
               - members_excluded_by_prior_win
               - members_with_unapproved_contributions
               - members_under_default_suspension
               - members_pending_co_guarantor_resolution
```

**Parameters:**

| Parameter Key | Type | Default | Editable By |
|---|---|---|---|
| `exclude_prior_winners_in_cycle` | Boolean | true | CEO |
| `exclude_suspended_members` | Boolean | true | CEO |
| `exclude_unresolved_guarantors` | Boolean | true | CEO |

---

#### FORMULA-005: Draw Winner Selection

**Purpose:** Selects the draw winner from the eligible pool.

**Formula:**

```
1. Generate eligible_pool = all members passing FORMULA-004
2. Apply randomness_policy:
   - POLICY_CSPRNG: use cryptographically secure pseudorandom number
   - POLICY_MANUAL: admin selects from verified pool (Phase 1 live witness)
3. If tie occurs (identical draw order), apply tie_break_policy:
   - TIE_BREAK_CREDIT_SCORE: winner = highest credit_score (Phase 2+)
   - TIE_BREAK_SENIORITY: winner = earliest join_date
   - TIE_BREAK_RANDOM: re-draw within tied members
4. Record winner_id, draw_seed, draw_timestamp, witness_session_id
```

**Parameters:**

| Parameter Key | Type | Default | Editable By |
|---|---|---|---|
| `randomness_policy` | Enum | POLICY_CSPRNG | CEO, CTO |
| `tie_break_policy` | Enum | TIE_BREAK_SENIORITY | CEO |
| `winner_exclusion_scope` | Enum | CURRENT_CYCLE | CEO |
| `draw_requires_witness_session` | Boolean | true | CEO |
| `min_witness_attendance_count` | Integer | 3 | CEO, Operations Manager |

---

#### FORMULA-006: Witness Attendance Threshold

**Purpose:** Determines whether a witness session has sufficient attendance to authorize draw execution.

**Formula:**

```
If attendance_count >= min_witness_attendance_count
   AND (witness_mode == ALL_MEMBERS OR attendance_pct >= min_attendance_pct)
   → THRESHOLD_MET → draw may proceed

Else → THRESHOLD_NOT_MET → draw blocked until CEO override or re-schedule
```

**Parameters:**

| Parameter Key | Type | Default | Editable By |
|---|---|---|---|
| `min_witness_attendance_count` | Integer | 3 | CEO, Operations Manager |
| `min_witness_attendance_pct` | Decimal | 50.0 | CEO |
| `witness_mode` | Enum | ALL_MEMBERS | CEO |
| `allow_draw_without_witness` | Boolean | false | CEO only |

---

#### FORMULA-007: Manual Review SLA Timer

**Purpose:** Tracks age of a pending verification submission and triggers escalation.

**Formula:**

```
hours_pending = now() - submission_timestamp (in hours)

If hours_pending <= review_sla_hours      → SLA_GREEN
If hours_pending > review_sla_hours
   AND hours_pending <= escalation_hours  → SLA_AMBER (notify Operations Manager)
If hours_pending > escalation_hours       → SLA_RED (escalate to CEO)
```

**Parameters:**

| Parameter Key | Type | Default | Editable By |
|---|---|---|---|
| `review_sla_hours` | Integer | 24 | CEO, Operations Manager |
| `escalation_threshold_hours` | Integer | 48 | CEO, Operations Manager |
| `escalation_target_role` | Enum | OPERATIONS_MANAGER | CEO |
| `ceo_escalation_hours` | Integer | 72 | CEO |

---

#### FORMULA-008: Reserve Allocation Split (Phase 2+)

**Purpose:** Splits a draw payout gross amount into operating pool and MFI reserve.

**Formula:**

```
mfi_reserve_deduction = gross_payout × (mfi_reserve_rate / 100)
net_payout_to_winner  = gross_payout - mfi_reserve_deduction
```

**Parameters:**

| Parameter Key | Type | Default | Editable By |
|---|---|---|---|
| `mfi_reserve_rate_pct` | Decimal | 1.0 | CEO, CFO |
| `reserve_account_id` | String | configurable | CEO, CFO |

---

#### FORMULA-009: Seleme Bid Evaluation (Phase 2+)

**Purpose:** Evaluates and selects the winning bid in the digital discount auction.

**Formula:**

```
Collect all valid bids within bidding_window_hours before draw date
For each bid:
  - bid_discount_pct must be >= min_bid_discount_pct
  - bid_discount_pct must be <= max_bid_discount_pct
  - bidder must be in eligible_pool (FORMULA-004)

Winner = bidder with highest bid_discount_pct
If tie: Winner = bidder with higher credit_score (FORMULA-011)
If still tie: Winner = earliest submission timestamp

Seleme payout = gross_payout × (1 - bid_discount_pct / 100)
Non-winner yield = gross_payout × bid_discount_pct / 100 × non_winner_split_pct / 100
MFI reserve yield = gross_payout × bid_discount_pct / 100 × mfi_split_pct / 100
```

**Parameters:**

| Parameter Key | Type | Default | Editable By |
|---|---|---|---|
| `bidding_window_hours` | Integer | 72 | CEO |
| `min_bid_discount_pct` | Decimal | 1.0 | CEO, CFO |
| `max_bid_discount_pct` | Decimal | 30.0 | CEO, CFO |
| `non_winner_split_pct` | Decimal | 50.0 | CEO, CFO |
| `mfi_split_pct` | Decimal | 50.0 | CEO, CFO |
| `seleme_enabled` | Boolean | false (Phase 1) | CEO |

---

#### FORMULA-010: Member Equity Allocation (Phase 3)

**Purpose:** Calculates each member's proportional equity share in the MFI conversion.

**Formula:**

```
member_equity_pct = (member_total_contributions × contribution_weight
                  + member_consistency_score × consistency_weight)
                  / platform_totals

Where contribution_weight + consistency_weight = 1.0
```

**Parameters:**

| Parameter Key | Type | Default | Editable By |
|---|---|---|---|
| `contribution_weight` | Decimal | 0.7 | CEO, CFO |
| `consistency_weight` | Decimal | 0.3 | CEO, CFO |
| `equity_conversion_trigger` | Enum | CEO_MANUAL | CEO |

---

#### FORMULA-011: Metadata Credit Score (Phase 2+)

**Purpose:** Generates a dynamic credit score per member from contribution behavior.

**Formula:**

```
credit_score = (P × w_P) + (S × w_S) + (G × w_G)

Where:
  P = punctuality_ratio = on_time_contributions / total_due_contributions
  S = savings_ratio     = total_approved_contributions / total_target_contributions
  G = peer_trust_score  = normalized(co_guarantor_validations + peer_endorsements)
  w_P + w_S + w_G       = 1.0
  credit_score range    = 0–1000
```

**Parameters:**

| Parameter Key | Type | Default | Editable By |
|---|---|---|---|
| `credit_score_weight_punctuality` | Decimal | 0.5 | CEO, CTO |
| `credit_score_weight_savings` | Decimal | 0.3 | CEO, CTO |
| `credit_score_weight_peer_trust` | Decimal | 0.2 | CEO, CTO |
| `credit_score_max` | Integer | 1000 | CEO |
| `credit_score_recalculate_on` | Enum | CYCLE_CLOSE | CEO, CTO |

---

## 7. KYC Framework

### 7.1 KYC Level Definitions

All KYC verification levels are configurable parameters.

| KYC Level | Required Documents | Draw Eligibility | Contribution Cap |
|---|---|---|---|
| Level 0 | Email + phone verified | Not eligible | Registration only |
| Level 1 | National ID photo upload | Eligible for observer | configurable |
| Level 2 | National ID + Selfie match | Eligible for standard groups | configurable |
| Level 3 | National ID + Selfie + Bank account proof + Residency | Eligible for all groups | No cap |

**Config parameters:**

| Parameter Key | Default | Editable By |
|---|---|---|
| `min_kyc_level_for_draw_eligibility` | 2 | CEO |
| `min_kyc_level_for_weekly_pool` | 2 | CEO |
| `min_kyc_level_for_monthly_pool` | 3 | CEO |
| `kyc_selfie_match_required` | true | CEO, CTO |

### 7.2 KYC State Machine

```
UNVERIFIED → LEVEL_1_SUBMITTED → LEVEL_1_APPROVED
                                        │
                              LEVEL_2_SUBMITTED → LEVEL_2_APPROVED
                                                        │
                                              LEVEL_3_SUBMITTED → LEVEL_3_APPROVED
                                                                        │
                                                                     ACTIVE
```

Any rejection resets the sub-level to SUBMITTED state without clearing approved prior levels.

---

## 8. Group and Cycle Configuration

### 8.1 Equb Group Types

| Group Type | Cycle Frequency | Member Capacity (configurable) | Default Capacity |
|---|---|---|---|
| Weekly Premium Ekub | Weekly | `weekly_pool_member_count` | configurable |
| Monthly Corporate Ekub | Monthly | `monthly_pool_member_count` | configurable |

**Group-level configurable parameters:**

| Parameter Key | Type | Editable By |
|---|---|---|
| `group_type` | Enum (WEEKLY / MONTHLY) | CEO, Operations Manager |
| `contribution_amount_etb` | Decimal | CEO, CFO |
| `cycle_member_count` | Integer | CEO |
| `draw_day_of_week` (WEEKLY) | Enum (MON–SUN) | CEO |
| `draw_time_eat` (WEEKLY) | Time | CEO |
| `draw_day_of_month` (MONTHLY) | Integer (1–31 or LAST) | CEO |
| `seleme_enabled_for_group` | Boolean | CEO |
| `co_guarantor_required` | Boolean | CEO |
| `collateral_threshold_etb` | Decimal | CEO, CFO |
| `dagna_first_draw_enabled` | Boolean | CEO |

### 8.2 Dagna (Administrative First Draw) Privilege

- The Lakeview Executive / Founding Board retains the right to secure **Draw Position 1** of a new cycle
- This privilege is governed by a boolean parameter `dagna_first_draw_enabled` at the group level
- When enabled, the system assigns the first draw slot to the configured `dagna_user_id` without running the random lottery for slot 1
- Collateral verification is mandatory before the first draw is disbursed: `dagna_collateral_verified` flag must be set by CFO before disbursement is authorized
- All dagna draw assignments are audit-logged with a mandatory CEO approval reference

### 8.3 Co-Guarantor Circle Rules

- When `co_guarantor_required = true`, a draw winner cannot receive disbursement until co-guarantor assignment is confirmed
- Minimum co-guarantors required: `co_guarantor_min_count` (configurable, default: 2)
- Co-guarantors must be members of the same group who have not yet received a draw in the current cycle
- Co-guarantors sign a digital joint-liability acknowledgment in the system
- When a winner defaults past Tier 3, `trigger_co_guarantor_debit = true` activates a hold on co-guarantor accounts
- Co-guarantor debit requires Operations Manager approval and audit log

---

## 9. SQL Database Schema (DDL — Implementation-Ready)

### 9.1 Users and Identity

```sql
-- ────────────────────────────────────────────
-- USERS
-- ────────────────────────────────────────────
CREATE TABLE users (
    user_id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name       VARCHAR(255) NOT NULL,
    display_name    VARCHAR(100),
    phone_number    VARCHAR(20) UNIQUE NOT NULL,
    email           VARCHAR(255) UNIQUE,
    password_hash   TEXT NOT NULL,
    kyc_level       SMALLINT NOT NULL DEFAULT 0,
    kyc_status      VARCHAR(30) NOT NULL DEFAULT 'UNVERIFIED',
    preferred_lang  VARCHAR(10) NOT NULL DEFAULT 'am',  -- 'am' Amharic, 'en' English
    is_active       BOOLEAN NOT NULL DEFAULT false,
    is_suspended    BOOLEAN NOT NULL DEFAULT false,
    suspension_reason TEXT,
    suspension_until  TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_by      UUID REFERENCES users(user_id),
    audit_ref       UUID
);

CREATE INDEX idx_users_phone ON users(phone_number);
CREATE INDEX idx_users_kyc_status ON users(kyc_status);

-- ────────────────────────────────────────────
-- KYC SUBMISSIONS
-- ────────────────────────────────────────────
CREATE TABLE kyc_submissions (
    kyc_id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES users(user_id),
    kyc_level       SMALLINT NOT NULL,
    national_id_url TEXT,
    selfie_url      TEXT,
    bank_proof_url  TEXT,
    residency_url   TEXT,
    status          VARCHAR(30) NOT NULL DEFAULT 'SUBMITTED',
    reviewed_by     UUID REFERENCES users(user_id),
    reviewed_at     TIMESTAMPTZ,
    rejection_reason TEXT,
    submitted_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ────────────────────────────────────────────
-- ROLES & PERMISSIONS
-- ────────────────────────────────────────────
CREATE TABLE roles (
    role_id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    role_name       VARCHAR(60) UNIQUE NOT NULL,
    role_level      SMALLINT NOT NULL,  -- 1=CEO, 11=Guest
    description     TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE permissions (
    permission_id   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    permission_key  VARCHAR(100) UNIQUE NOT NULL,
    description     TEXT
);

CREATE TABLE role_permissions (
    role_id         UUID NOT NULL REFERENCES roles(role_id),
    permission_id   UUID NOT NULL REFERENCES permissions(permission_id),
    granted_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    granted_by      UUID REFERENCES users(user_id),
    PRIMARY KEY (role_id, permission_id)
);

CREATE TABLE user_roles (
    user_id         UUID NOT NULL REFERENCES users(user_id),
    role_id         UUID NOT NULL REFERENCES roles(role_id),
    scope_type      VARCHAR(30),         -- 'GLOBAL', 'GROUP'
    scope_id        UUID,                -- group_id if scope_type='GROUP'
    assigned_by     UUID REFERENCES users(user_id),
    assigned_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
    expires_at      TIMESTAMPTZ,
    PRIMARY KEY (user_id, role_id, scope_type, COALESCE(scope_id, '00000000-0000-0000-0000-000000000000'))
);
```

### 9.2 Groups and Cycles

```sql
-- ────────────────────────────────────────────
-- GROUPS (EQUB POOLS)
-- ────────────────────────────────────────────
CREATE TABLE groups (
    group_id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    group_name          VARCHAR(255) NOT NULL,
    group_type          VARCHAR(20) NOT NULL CHECK (group_type IN ('WEEKLY','MONTHLY')),
    status              VARCHAR(30) NOT NULL DEFAULT 'DRAFT',
    -- status: DRAFT, PENDING_APPROVAL, ACTIVE, SUSPENDED, CLOSED
    contribution_amount_etb NUMERIC(18,2) NOT NULL,
    member_capacity     INTEGER NOT NULL,
    draw_day_of_week    SMALLINT,          -- 0=Mon..6=Sun for WEEKLY
    draw_day_of_month   SMALLINT,          -- 1–31 or 0=LAST for MONTHLY
    draw_time_eat       TIME NOT NULL DEFAULT '18:00:00',
    seleme_enabled      BOOLEAN NOT NULL DEFAULT false,
    co_guarantor_required BOOLEAN NOT NULL DEFAULT true,
    co_guarantor_min_count SMALLINT NOT NULL DEFAULT 2,
    collateral_threshold_etb NUMERIC(18,2),
    dagna_enabled       BOOLEAN NOT NULL DEFAULT false,
    dagna_user_id       UUID REFERENCES users(user_id),
    created_by          UUID NOT NULL REFERENCES users(user_id),
    approved_by         UUID REFERENCES users(user_id),
    approved_at         TIMESTAMPTZ,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    rule_bundle_id      UUID          -- FK to rule_bundles
);

CREATE INDEX idx_groups_status ON groups(status);
CREATE INDEX idx_groups_type ON groups(group_type);

-- ────────────────────────────────────────────
-- GROUP MEMBERSHIPS
-- ────────────────────────────────────────────
CREATE TABLE group_memberships (
    membership_id       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    group_id            UUID NOT NULL REFERENCES groups(group_id),
    user_id             UUID NOT NULL REFERENCES users(user_id),
    status              VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    -- status: PENDING, ACTIVE, SUSPENDED, EXITED, SUBSTITUTED
    joined_at           TIMESTAMPTZ,
    exited_at           TIMESTAMPTZ,
    draw_sequence       INTEGER,           -- Assigned slot in cycle (nullable until assigned)
    has_received_draw   BOOLEAN NOT NULL DEFAULT false,
    draw_received_at    TIMESTAMPTZ,
    substitute_for      UUID REFERENCES group_memberships(membership_id),
    requested_by        UUID REFERENCES users(user_id),
    approved_by         UUID REFERENCES users(user_id),
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(group_id, user_id)
);

-- ────────────────────────────────────────────
-- CYCLES
-- ────────────────────────────────────────────
CREATE TABLE cycles (
    cycle_id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    group_id            UUID NOT NULL REFERENCES groups(group_id),
    cycle_number        INTEGER NOT NULL,
    status              VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    -- status: PENDING, ACTIVE, DRAW_SCHEDULED, DRAW_COMPLETE, CLOSED
    cycle_start_date    DATE NOT NULL,
    cycle_end_date      DATE,
    contribution_due_at TIMESTAMPTZ NOT NULL,
    draw_scheduled_at   TIMESTAMPTZ,
    draw_executed_at    TIMESTAMPTZ,
    total_pool_etb      NUMERIC(18,2),
    created_by          UUID NOT NULL REFERENCES users(user_id),
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(group_id, cycle_number)
);
```

### 9.3 Contribution Submissions (Phase 1 — Manual Proof)

```sql
-- ────────────────────────────────────────────
-- CONTRIBUTION SUBMISSIONS
-- ────────────────────────────────────────────
CREATE TABLE contribution_submissions (
    submission_id       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id             UUID NOT NULL REFERENCES users(user_id),
    group_id            UUID NOT NULL REFERENCES groups(group_id),
    cycle_id            UUID NOT NULL REFERENCES cycles(cycle_id),
    membership_id       UUID NOT NULL REFERENCES group_memberships(membership_id),

    -- Submission data
    contribution_amount_etb   NUMERIC(18,2) NOT NULL,
    declared_payment_date     DATE NOT NULL,
    bank_name                 VARCHAR(100) NOT NULL,
    bank_branch               VARCHAR(150),
    bank_account_number       VARCHAR(50),
    transaction_reference     VARCHAR(100),
    depositor_name            VARCHAR(255) NOT NULL,
    payment_slip_url          TEXT NOT NULL,     -- Required: uploaded bank slip image
    form_data_json            JSONB,             -- Filled form fields (name, amount, date, branch)
    member_notes              TEXT,

    -- Submission metadata
    status                    VARCHAR(30) NOT NULL DEFAULT 'SUBMITTED',
    -- status: DRAFT, SUBMITTED, UNDER_REVIEW, APPROVED, REJECTED,
    --         NEEDS_CLARIFICATION, DUPLICATE_FLAGGED, FRAUD_REVIEW, ARCHIVED
    source_channel            VARCHAR(20) NOT NULL DEFAULT 'MOBILE',
    -- source_channel: MOBILE, WEB
    submitted_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
    payment_lateness_status   VARCHAR(20),
    -- payment_lateness_status: ON_TIME, LATE, OVERDUE (computed by FORMULA-002)

    -- Review data
    reviewed_by               UUID REFERENCES users(user_id),
    reviewed_at               TIMESTAMPTZ,
    reviewer_notes            TEXT,
    rejection_reason          TEXT,
    clarification_request     TEXT,
    clarification_response    TEXT,
    clarification_due_at      TIMESTAMPTZ,

    -- Duplicate / fraud checks
    duplicate_check_passed    BOOLEAN,
    fraud_check_passed        BOOLEAN,
    fraud_flag_reason         TEXT,

    -- Approval chain
    first_approved_by         UUID REFERENCES users(user_id),
    final_approved_by         UUID REFERENCES users(user_id),
    approved_at               TIMESTAMPTZ,

    -- Audit
    audit_event_id            UUID,
    created_at                TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at                TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_submissions_user_cycle ON contribution_submissions(user_id, cycle_id);
CREATE INDEX idx_submissions_status ON contribution_submissions(status);
CREATE INDEX idx_submissions_group_cycle ON contribution_submissions(group_id, cycle_id);
CREATE INDEX idx_submissions_submitted_at ON contribution_submissions(submitted_at);

-- ────────────────────────────────────────────
-- CONTRIBUTION LEDGER
-- ────────────────────────────────────────────
CREATE TABLE contribution_ledger (
    ledger_id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id             UUID NOT NULL REFERENCES users(user_id),
    group_id            UUID NOT NULL REFERENCES groups(group_id),
    cycle_id            UUID NOT NULL REFERENCES cycles(cycle_id),
    submission_id       UUID NOT NULL REFERENCES contribution_submissions(submission_id),
    approved_amount_etb NUMERIC(18,2) NOT NULL,
    running_balance_etb NUMERIC(18,2) NOT NULL,
    entry_type          VARCHAR(30) NOT NULL,
    -- entry_type: CONTRIBUTION, PENALTY, REVERSAL, ADJUSTMENT
    recorded_by         UUID NOT NULL REFERENCES users(user_id),
    recorded_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
    audit_event_id      UUID,
    UNIQUE(submission_id)
);
```

### 9.4 Draw Engine

```sql
-- ────────────────────────────────────────────
-- DRAW SESSIONS
-- ────────────────────────────────────────────
CREATE TABLE draw_sessions (
    draw_id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    group_id            UUID NOT NULL REFERENCES groups(group_id),
    cycle_id            UUID NOT NULL REFERENCES cycles(cycle_id),
    draw_type           VARCHAR(20) NOT NULL DEFAULT 'LOTTERY',
    -- draw_type: LOTTERY, SELEME (Phase 2+), DAGNA (admin first draw)
    status              VARCHAR(30) NOT NULL DEFAULT 'SCHEDULED',
    -- status: SCHEDULED, WITNESS_OPEN, IN_PROGRESS, COMPLETED, CANCELLED, FAILED
    scheduled_at        TIMESTAMPTZ NOT NULL,
    started_at          TIMESTAMPTZ,
    completed_at        TIMESTAMPTZ,
    eligible_count      INTEGER,
    total_pool_etb      NUMERIC(18,2),
    mfi_reserve_etb     NUMERIC(18,2),
    net_payout_etb      NUMERIC(18,2),
    winner_membership_id UUID REFERENCES group_memberships(membership_id),
    winner_confirmed_by UUID REFERENCES users(user_id),
    randomness_policy   VARCHAR(30),
    draw_seed           TEXT,
    witness_session_id  UUID,           -- FK to witness_sessions
    draw_result_notes   TEXT,
    cancelled_reason    TEXT,
    created_by          UUID NOT NULL REFERENCES users(user_id),
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ────────────────────────────────────────────
-- DRAW ELIGIBLE POOL (Snapshot at time of draw)
-- ────────────────────────────────────────────
CREATE TABLE draw_eligible_pool (
    pool_entry_id       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    draw_id             UUID NOT NULL REFERENCES draw_sessions(draw_id),
    membership_id       UUID NOT NULL REFERENCES group_memberships(membership_id),
    user_id             UUID NOT NULL REFERENCES users(user_id),
    eligibility_score   NUMERIC(5,2),
    credit_score        INTEGER,
    inclusion_reason    TEXT,
    snapshot_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(draw_id, membership_id)
);

-- ────────────────────────────────────────────
-- CO-GUARANTOR RECORDS
-- ────────────────────────────────────────────
CREATE TABLE co_guarantor_records (
    guarantor_record_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    draw_id             UUID NOT NULL REFERENCES draw_sessions(draw_id),
    winner_membership_id UUID NOT NULL REFERENCES group_memberships(membership_id),
    guarantor_membership_id UUID NOT NULL REFERENCES group_memberships(membership_id),
    status              VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    -- status: PENDING, SIGNED, DECLINED, TRIGGERED, RELEASED
    digital_signature   TEXT,
    signed_at           TIMESTAMPTZ,
    triggered_at        TIMESTAMPTZ,
    triggered_reason    TEXT,
    approved_by         UUID REFERENCES users(user_id),
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

### 9.5 Live Video Witness

```sql
-- ────────────────────────────────────────────
-- WITNESS SESSIONS
-- ────────────────────────────────────────────
CREATE TABLE witness_sessions (
    session_id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    draw_id             UUID REFERENCES draw_sessions(draw_id),
    group_id            UUID NOT NULL REFERENCES groups(group_id),
    cycle_id            UUID NOT NULL REFERENCES cycles(cycle_id),
    witness_mode        VARCHAR(20) NOT NULL DEFAULT 'ALL_MEMBERS',
    -- witness_mode: ALL_MEMBERS, SELECTED_MEMBERS, HYBRID
    status              VARCHAR(30) NOT NULL DEFAULT 'CREATED',
    -- status: CREATED, INVITATIONS_SENT, COUNTDOWN, LIVE, DRAW_EXECUTING,
    --         DRAW_COMPLETE, ARCHIVING, ARCHIVED, CANCELLED
    countdown_duration_minutes INTEGER NOT NULL DEFAULT 10,
    countdown_started_at TIMESTAMPTZ,
    countdown_ends_at   TIMESTAMPTZ,
    stream_started_at   TIMESTAMPTZ,
    stream_ended_at     TIMESTAMPTZ,
    recording_url       TEXT,
    recording_archived  BOOLEAN NOT NULL DEFAULT false,
    recording_archived_at TIMESTAMPTZ,
    attendance_count    INTEGER DEFAULT 0,
    min_attendance_met  BOOLEAN,
    created_by          UUID NOT NULL REFERENCES users(user_id),
    closed_by           UUID REFERENCES users(user_id),
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ────────────────────────────────────────────
-- WITNESS INVITATIONS
-- ────────────────────────────────────────────
CREATE TABLE witness_invitations (
    invitation_id       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id          UUID NOT NULL REFERENCES witness_sessions(session_id),
    user_id             UUID NOT NULL REFERENCES users(user_id),
    invitation_type     VARCHAR(20) NOT NULL DEFAULT 'AUTO',
    -- invitation_type: AUTO, SELECTED, HYBRID_OBSERVER
    sent_at             TIMESTAMPTZ,
    delivery_status     VARCHAR(20) DEFAULT 'PENDING',
    joined_at           TIMESTAMPTZ,
    left_at             TIMESTAMPTZ,
    join_method         VARCHAR(20),
    -- join_method: PUSH_TAP, MANUAL, SMS_LINK
    UNIQUE(session_id, user_id)
);

-- ────────────────────────────────────────────
-- WITNESS SESSION EVENTS (Granular audit)
-- ────────────────────────────────────────────
CREATE TABLE witness_session_events (
    event_id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id          UUID NOT NULL REFERENCES witness_sessions(session_id),
    event_type          VARCHAR(60) NOT NULL,
    -- e.g.: ROOM_CREATED, INVITATION_SENT, PARTICIPANT_JOINED,
    --       COUNTDOWN_STARTED, DRAW_STARTED, WINNER_ANNOUNCED,
    --       RECORDING_STARTED, SESSION_CLOSED, ARCHIVE_COMPLETE
    performed_by        UUID REFERENCES users(user_id),
    event_payload       JSONB,
    event_at            TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

### 9.6 Rules, Config, and Audit

```sql
-- ────────────────────────────────────────────
-- CONFIG PARAMETERS
-- ────────────────────────────────────────────
CREATE TABLE config_parameters (
    param_id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    param_key           VARCHAR(150) UNIQUE NOT NULL,
    param_value         TEXT NOT NULL,
    param_type          VARCHAR(20) NOT NULL,
    -- param_type: STRING, INTEGER, DECIMAL, BOOLEAN, ENUM, TIME, JSON
    formula_reference   VARCHAR(30),     -- e.g.: FORMULA-001
    editable_roles      TEXT[],          -- array of role_name
    min_value           TEXT,
    max_value           TEXT,
    allowed_values      TEXT[],          -- for ENUM types
    phase_scope         SMALLINT[],      -- [1], [2], [3], [1,2,3]
    version             VARCHAR(20) NOT NULL DEFAULT '1.0.0',
    approved_by         UUID REFERENCES users(user_id),
    approved_at         TIMESTAMPTZ,
    effective_date      TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ────────────────────────────────────────────
-- RULES
-- ────────────────────────────────────────────
CREATE TABLE rules (
    rule_id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    rule_name           VARCHAR(200) NOT NULL,
    rule_category       VARCHAR(60) NOT NULL,
    version             VARCHAR(20) NOT NULL,
    status              VARCHAR(30) NOT NULL DEFAULT 'DRAFT',
    -- status: DRAFT, INTERNAL_REVIEW, COMPLIANCE_REVIEW, CEO_APPROVAL,
    --         APPROVED, PUBLISHED, ACTIVE, SUPERSEDED, ARCHIVED
    description         TEXT NOT NULL,
    authored_by         UUID NOT NULL REFERENCES users(user_id),
    approved_by         UUID REFERENCES users(user_id),
    effective_date      TIMESTAMPTZ,
    rollback_version_id UUID REFERENCES rules(rule_id),
    phase_scope         SMALLINT[] NOT NULL,
    parameter_keys      TEXT[],
    change_reason       TEXT,
    is_emergency_change BOOLEAN NOT NULL DEFAULT false,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ────────────────────────────────────────────
-- AUDIT EVENTS (Immutable)
-- ────────────────────────────────────────────
CREATE TABLE audit_events (
    audit_id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_type          VARCHAR(100) NOT NULL,
    entity_type         VARCHAR(60),
    entity_id           UUID,
    performed_by        UUID REFERENCES users(user_id),
    source_channel      VARCHAR(20),
    ip_address          INET,
    event_payload       JSONB,
    previous_state      JSONB,
    new_state           JSONB,
    event_at            TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Audit events table is INSERT-ONLY. Enforce at database level:
CREATE RULE audit_events_no_update AS ON UPDATE TO audit_events DO INSTEAD NOTHING;
CREATE RULE audit_events_no_delete AS ON DELETE TO audit_events DO INSTEAD NOTHING;

CREATE INDEX idx_audit_entity ON audit_events(entity_type, entity_id);
CREATE INDEX idx_audit_performed_by ON audit_events(performed_by);
CREATE INDEX idx_audit_event_at ON audit_events(event_at);

-- ────────────────────────────────────────────
-- NOTIFICATIONS
-- ────────────────────────────────────────────
CREATE TABLE notifications (
    notification_id     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id             UUID NOT NULL REFERENCES users(user_id),
    notification_type   VARCHAR(60) NOT NULL,
    channel             VARCHAR(20) NOT NULL,
    -- channel: IN_APP, SMS, EMAIL, PUSH
    status              VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    subject             VARCHAR(255),
    body_template_key   VARCHAR(100),
    body_rendered       TEXT,
    reference_entity_type VARCHAR(60),
    reference_entity_id UUID,
    sent_at             TIMESTAMPTZ,
    delivered_at        TIMESTAMPTZ,
    failed_reason       TEXT,
    retry_count         SMALLINT NOT NULL DEFAULT 0,
    max_retries         SMALLINT NOT NULL DEFAULT 3,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ────────────────────────────────────────────
-- EXCEPTION / DISPUTE CASES
-- ────────────────────────────────────────────
CREATE TABLE exception_cases (
    case_id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    case_type           VARCHAR(60) NOT NULL,
    -- case_type: DUPLICATE_PROOF, AMOUNT_MISMATCH, FRAUD_SUSPICION,
    --            GUARANTOR_DISPUTE, DRAW_CHALLENGE, API_FAILURE (Phase 2+)
    status              VARCHAR(30) NOT NULL DEFAULT 'OPEN',
    priority            VARCHAR(10) NOT NULL DEFAULT 'NORMAL',
    reference_entity_type VARCHAR(60),
    reference_entity_id UUID,
    raised_by           UUID REFERENCES users(user_id),
    assigned_to         UUID REFERENCES users(user_id),
    resolution          TEXT,
    resolved_by         UUID REFERENCES users(user_id),
    resolved_at         TIMESTAMPTZ,
    escalated_at        TIMESTAMPTZ,
    escalated_to_role   VARCHAR(60),
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ────────────────────────────────────────────
-- PENALTY RECORDS
-- ────────────────────────────────────────────
CREATE TABLE penalty_records (
    penalty_id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id             UUID NOT NULL REFERENCES users(user_id),
    membership_id       UUID NOT NULL REFERENCES group_memberships(membership_id),
    cycle_id            UUID NOT NULL REFERENCES cycles(cycle_id),
    penalty_tier        SMALLINT NOT NULL,         -- 1, 2, or 3
    missed_cycles_count SMALLINT NOT NULL,
    penalty_amount_etb  NUMERIC(18,2) NOT NULL,
    credit_score_drop   INTEGER,
    status              VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    -- status: PENDING, APPLIED, WAIVED, APPEALED, REVERSED
    applied_by          UUID REFERENCES users(user_id),
    applied_at          TIMESTAMPTZ,
    waived_by           UUID REFERENCES users(user_id),
    waived_reason       TEXT,
    audit_event_id      UUID,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

---

## 10. Notification System

### 10.1 Channels

In-App, SMS, Email, Push Notification (FCM). Each channel is configurable per notification type.

### 10.2 Trigger Events and Templates

| Trigger Event | Channels | Configurable By |
|---|---|---|
| `REGISTRATION_CONFIRMED` | IN_APP, EMAIL | CEO, Operations Manager |
| `KYC_SUBMITTED` | IN_APP, SMS | Operations Manager |
| `KYC_APPROVED` | IN_APP, SMS, EMAIL | Operations Manager |
| `KYC_REJECTED` | IN_APP, SMS | Operations Manager |
| `GROUP_JOINED` | IN_APP, PUSH | Operations Manager |
| `CONTRIBUTION_DUE_REMINDER` | IN_APP, SMS, PUSH | CEO, Operations Manager |
| `CONTRIBUTION_SUBMITTED` | IN_APP | System |
| `CONTRIBUTION_APPROVED` | IN_APP, SMS, PUSH | Operations Manager |
| `CONTRIBUTION_REJECTED` | IN_APP, SMS | Operations Manager |
| `CONTRIBUTION_NEEDS_CLARIFICATION` | IN_APP, SMS | Operations Manager |
| `DRAW_SCHEDULED` | IN_APP, SMS, PUSH | Operations Manager |
| `WITNESS_INVITATION_SENT` | IN_APP, SMS, PUSH | System |
| `COUNTDOWN_STARTED` | IN_APP, PUSH | System |
| `DRAW_WINNER_ANNOUNCED` | IN_APP, SMS, PUSH | System |
| `PENALTY_APPLIED` | IN_APP, SMS | Finance Officer |
| `EXCEPTION_ESCALATED` | IN_APP, EMAIL | Operations Manager |
| `SLA_BREACH_WARNING` | IN_APP, EMAIL | System |

### 10.3 Notification Configuration Parameters

| Parameter Key | Default | Editable By |
|---|---|---|
| `reminder_hours_before_due` | 24 | CEO, Operations Manager |
| `draw_announcement_hours_before` | 48 | CEO, Operations Manager |
| `witness_invite_minutes_before` | 60 | CEO, Operations Manager |
| `sms_retry_interval_minutes` | 15 | CTO, Operations Manager |
| `max_notification_retries` | 3 | CTO |
| `notification_language_default` | am | CEO |

---

## Part II: Phase 1 — Production-Ready Manual Operations (Month 2)

---

## 11. Phase 1 Objectives

- Deploy a stable production environment for Web and Mobile
- Enable members to submit contribution proof via bank payment slip upload
- Enable staff verification and approval workflows
- Support draw scheduling with eligibility calculated from approved records only
- Enable Live Video Witness draws with full recording and archival
- Deliver functional admin console, finance officer queue, and member dashboards
- Activate rule versioning and configuration registry
- All operations remain offline-safe and human-gated

---

## 12. Phase 1 — Payment Slip Submission Flow (Core Workflow)

This is the definitive Phase 1 contribution mechanism. No automated bank transfer exists. The member submits a bank payment slip (physical deposit receipt) through the platform, and a Finance Officer approves or rejects the evidence before draw eligibility is updated.

### 12.1 Submission Form — Required Fields

The contribution submission form is presented on both Mobile and Web. All fields below must be completed before submission is allowed.

| Field | Type | Validation | Notes |
|---|---|---|---|
| Group | Select | Must be an ACTIVE group the member belongs to | Pre-populated from member's active memberships |
| Contribution Cycle | Select | Must be the current ACTIVE cycle | Auto-selected based on current date |
| Declared Payment Date | Date | Must be within cycle window (configurable) | Member selects date they made the deposit |
| Declared Amount (ETB) | Decimal | Must match `contribution_amount_etb` configured for group ± tolerance | System warns on mismatch |
| Bank Name | Select / Text | Required | e.g., Bank of Abyssinia, CBE, Awash |
| Bank Branch | Text | Required | Branch name or code |
| Bank Account Number | Text | Optional | Member's own account (if available on slip) |
| Depositor Name | Text | Required | Name appearing on deposit slip |
| Transaction Reference | Text | Optional — recommended | Reference number from bank receipt |
| Payment Slip Image | File Upload | Required; JPG/PNG/PDF; max size: `max_slip_file_size_mb` | Must be readable; must show amount, date, bank name |
| Filled Verification Form | Structured Form | Required | System-generated form with fields pre-populated from group config |
| Member Notes | Textarea | Optional | Any additional context |

### 12.2 Filled Verification Form (Embedded in Submission)

The platform generates a structured verification form that the member fills out alongside the image upload. This form creates a structured data record that Finance Officers can quickly compare against the uploaded image.

**Verification form fields:**

```json
{
  "form_version": "1.0",
  "group_id": "<uuid>",
  "cycle_id": "<uuid>",
  "member_full_name": "<pre-filled from profile>",
  "member_phone": "<pre-filled>",
  "declared_payment_date": "<date>",
  "declared_amount_etb": "<decimal>",
  "bank_name": "<text>",
  "bank_branch": "<text>",
  "depositor_name": "<text>",
  "transaction_reference": "<text>",
  "member_declaration": "I confirm that the bank payment slip I am uploading
                         is genuine, unedited, and represents my actual contribution
                         payment for this Equb cycle.",
  "declaration_accepted": true,
  "submission_timestamp": "<ISO 8601>"
}
```

### 12.3 Submission State Machine

```
(Member submits)
     │
     ▼
  SUBMITTED
     │
     ├──► (Duplicate detected)  ──► DUPLICATE_FLAGGED ──► FRAUD_REVIEW
     │
     ├──► (Fraud signal)  ──► FRAUD_REVIEW ──► (Compliance decision)
     │
     ▼
UNDER_REVIEW  (Finance Officer picks up from queue)
     │
     ├──► (Readable, amounts match, identity confirmed)  ──► APPROVED
     │                                                           │
     │                                                           ▼
     │                                               LEDGER UPDATED
     │                                           ELIGIBILITY RECALCULATED
     │
     ├──► (Unreadable image, partial info)  ──► NEEDS_CLARIFICATION
     │           │
     │           └──► (Member provides clarification)  ──► UNDER_REVIEW
     │
     └──► (Fraudulent, wrong amount, wrong group, expired)  ──► REJECTED
```

### 12.4 Manual Verification Checklist (Finance Officer)

When a Finance Officer opens a submission from the review queue, they must complete the following checklist. The system records each check as a data point.

| Check # | Check | Pass Condition |
|---|---|---|
| 1 | Identity Verification | Depositor name on slip matches member's registered name or declared alias |
| 2 | Group Match | Submission is linked to the correct group for this member |
| 3 | Cycle Eligibility | Submission is for the current active cycle; not a duplicate of a prior cycle |
| 4 | Amount Match | Declared amount matches group's configured `contribution_amount_etb` within `amount_tolerance_etb` |
| 5 | Date Validity | Payment date is within the cycle window and not in the future |
| 6 | Slip Readability | Image is clear, unobscured, showing full slip with bank header, amount, and date |
| 7 | Reference Reasonableness | Transaction reference (if present) follows expected bank format |
| 8 | Duplicate Check | No prior approved submission from this member for this cycle exists |
| 9 | Fraud Signal | No mismatched fonts, cropped corners, or inconsistent information |
| 10 | Form Consistency | Data in the structured form matches data visible in the uploaded image |

**If all 10 checks pass:** Finance Officer clicks APPROVE. System creates ledger entry and audit event.

**If any check fails:** Finance Officer selects REJECT or NEEDS_CLARIFICATION with mandatory reason text.

### 12.5 Submission SLA and Escalation

Governed by FORMULA-007:

- Reviews older than `review_sla_hours` → SLA_AMBER alert to Operations Manager
- Reviews older than `escalation_threshold_hours` → SLA_RED escalation
- Reviews older than `ceo_escalation_hours` → CEO notification

### 12.6 Draw Eligibility — Phase 1 Rule

A member qualifies for draw entry in a given cycle if and only if:

```
contribution_submissions WHERE
    user_id = :user_id
    AND cycle_id = :cycle_id
    AND status = 'APPROVED'
    AND COUNT(*) >= required_contributions_for_cycle
```

No approved submission → No draw eligibility. No exceptions in Phase 1 without CEO override (which is itself audit-logged).

---

## 13. Live Video Witness Module — Full Specification

### 13.1 Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                 LIVE VIDEO WITNESS MODULE                    │
├──────────────────┬──────────────────┬───────────────────────┤
│  WebRTC SFU      │  Member          │  Countdown Timer      │
│  Engine          │  Selection       │  Component            │
│  (mediasoup /    │  Algorithm       │  (configurable        │
│   LiveKit)       │  (ALL/SELECTED/  │   duration)           │
│                  │   HYBRID)        │                        │
├──────────────────┼──────────────────┼───────────────────────┤
│  Auto-Invite     │  Session         │  Draw Auto-Start      │
│  System          │  Recording       │  Gate                 │
│  (Push+SMS)      │  & Archive       │  (attendance check)   │
└──────────────────┴──────────────────┴───────────────────────┘
```

### 13.2 Witness Session Lifecycle

```
Step 1 — DRAW SCHEDULED
  Admin schedules a draw. System creates witness_session record (status: CREATED).

Step 2 — INVITATIONS_SENT
  System generates invitation records for all eligible members
  (mode = ALL_MEMBERS: all active group members)
  (mode = SELECTED_MEMBERS: admin selects 5–10 members or algorithm selects randomly)
  (mode = HYBRID: all receive stream access; subset has active video)
  Push notification + SMS sent with one-tap join link.
  Notification sent: WITNESS_INVITATION_SENT

Step 3 — COUNTDOWN
  At countdown_start_minutes before draw time, admin or auto-trigger starts countdown.
  Members see countdown timer on home screen and in the draw room.
  Status: COUNTDOWN
  Notification sent: COUNTDOWN_STARTED

Step 4 — LIVE
  Members join. Attendance count updates in real-time.
  Status: LIVE
  System checks: attendance_count >= min_witness_attendance_count (FORMULA-006)

Step 5 — DRAW_EXECUTING
  If attendance threshold met and countdown reaches zero:
    → Status: DRAW_EXECUTING
    → Draw engine (FORMULA-005) selects winner
    → Winner announced in stream
  If threshold NOT met:
    → Draw blocked. Admin may request CEO override or reschedule.

Step 6 — DRAW_COMPLETE
  Winner confirmed by authorized admin in session.
  Status: DRAW_COMPLETE

Step 7 — ARCHIVING → ARCHIVED
  Recording stops. Video archived to object storage.
  recording_url stored in witness_sessions.
  witness_session_events record created: ARCHIVE_COMPLETE
  Audit event generated.
```

### 13.3 Draw Room — Admin Controls

| Control | Permission | Action |
|---|---|---|
| Open Room | Operations Manager, Group Admin | Creates session, begins invitation flow |
| Start Countdown | Operations Manager, Group Admin | Triggers countdown timer |
| Admit Witness | Group Admin | Manually admits a specific participant |
| Remove Witness | Group Admin | Removes disruptive participant |
| Start Draw | Operations Manager, CEO | Initiates draw engine (only after countdown = 0 and threshold met) |
| Override Threshold | CEO only | Allows draw despite insufficient attendance (audit-logged) |
| End Session | Operations Manager, CEO | Closes room and triggers archive |
| Force Cancel | CEO only | Cancels draw and logs reason |

### 13.4 Recording Retention Policy

| Parameter Key | Default | Editable By |
|---|---|---|
| `witness_recording_retention_days` | 365 | CEO |
| `recording_storage_tier` | HOT | CTO |
| `auto_delete_after_retention` | false | CEO |
| `recording_access_roles` | CEO, CFO, Auditor | CEO |

---

## 14. Phase 1 Internal API Endpoints

All Phase 1 API calls are internal. No external bank APIs exist in Phase 1.

### 14.1 Authentication

```
POST   /api/v1/auth/register
POST   /api/v1/auth/login
POST   /api/v1/auth/refresh-token
POST   /api/v1/auth/logout
POST   /api/v1/auth/verify-totp
POST   /api/v1/auth/change-password
```

### 14.2 KYC

```
POST   /api/v1/kyc/submit           — Member submits KYC documents
GET    /api/v1/kyc/status           — Member checks own KYC status
GET    /api/v1/admin/kyc/queue      — Finance Officer views pending KYC
PUT    /api/v1/admin/kyc/:kyc_id/approve
PUT    /api/v1/admin/kyc/:kyc_id/reject
```

### 14.3 Groups

```
GET    /api/v1/groups               — List available groups
GET    /api/v1/groups/:group_id     — Group detail
POST   /api/v1/admin/groups         — Create group (admin only)
PUT    /api/v1/admin/groups/:id/activate
POST   /api/v1/groups/:id/join      — Member requests to join
PUT    /api/v1/admin/memberships/:id/approve
PUT    /api/v1/admin/memberships/:id/reject
```

### 14.4 Contribution Submissions (Phase 1 Core)

```
POST   /api/v1/contributions/submit               — Member submits proof
GET    /api/v1/contributions/my-submissions        — Member views own submissions
GET    /api/v1/admin/contributions/queue           — Verification queue (Finance Officer)
GET    /api/v1/admin/contributions/:submission_id  — Full submission detail
PUT    /api/v1/admin/contributions/:id/approve     — Approve submission
PUT    /api/v1/admin/contributions/:id/reject      — Reject with reason
PUT    /api/v1/admin/contributions/:id/clarify     — Request clarification
PUT    /api/v1/contributions/:id/respond-clarification — Member responds
GET    /api/v1/contributions/ledger/:cycle_id      — Member ledger for cycle
POST   /api/v1/admin/contributions/:id/flag-fraud  — Flag for fraud review
```

### 14.5 Draw Engine

```
POST   /api/v1/admin/draws/schedule              — Schedule a draw
GET    /api/v1/admin/draws/:draw_id/eligible-pool — View eligibility snapshot
POST   /api/v1/admin/draws/:draw_id/execute       — Execute draw
GET    /api/v1/draws/:draw_id/result              — Get draw result
```

### 14.6 Witness Sessions

```
POST   /api/v1/admin/witness/create              — Create witness session
POST   /api/v1/admin/witness/:id/send-invitations
POST   /api/v1/admin/witness/:id/start-countdown
POST   /api/v1/admin/witness/:id/start-draw
POST   /api/v1/admin/witness/:id/end-session
GET    /api/v1/witness/:id/join-token             — Member gets WebRTC join token
GET    /api/v1/witness/:id/status                 — Countdown + attendance status
```

### 14.7 Admin and Config

```
GET    /api/v1/admin/config/parameters            — List all config params
PUT    /api/v1/admin/config/parameters/:key        — Update param (role-checked)
GET    /api/v1/admin/rules                         — List rules
POST   /api/v1/admin/rules                         — Draft new rule
PUT    /api/v1/admin/rules/:id/approve
PUT    /api/v1/admin/rules/:id/publish
GET    /api/v1/admin/audit-log                     — Audit log viewer
GET    /api/v1/admin/reports/:report_type          — Report generator
```

---

## 15. Phase 1 Reporting

### 15.1 Finance Officer Reports

| Report | Description |
|---|---|
| Pending Review Queue | All submissions in SUBMITTED or UNDER_REVIEW status, sorted by SLA age |
| SLA Breach Report | Submissions breaching review SLA; grouped by severity |
| Daily Approval Summary | Count of approved/rejected/pending per day |
| Member Contribution Status | Per-group, per-cycle: who has approved contributions and who is missing |
| Fraud Flag Report | All submissions flagged for fraud review |

### 15.2 Executive Reports

| Report | Description |
|---|---|
| Active Members Summary | Count by KYC level, group type, cycle status |
| Draw Completion Report | Per draw: eligible count, winner, witness attendance |
| Exception Backlog | All open exception cases by category and age |
| Rule Change History | Full versioned list of all rule changes with approver |
| Configuration Audit Trail | All parameter changes with before/after values |

### 15.3 Member Reports (Self-Service)

| Report | Description |
|---|---|
| My Contribution History | All submissions with status, date, and review outcome |
| My Ledger | Running balance per group and cycle |
| My Eligibility Status | Current eligibility for each active group |
| Draw Results | Historical draw results for groups I am in |

---

## 16. Phase 1 Go-Live Checklist

| # | Item | Owner | Status |
|---|---|---|---|
| 1 | User registration and KYC Level 1–3 tested end-to-end | CTO | ☐ |
| 2 | Payment slip upload tested on mobile and web | CTO | ☐ |
| 3 | Verification queue operational and accessible to Finance Officers | CTO | ☐ |
| 4 | Approve / Reject / Clarify workflow tested with audit trail | CTO | ☐ |
| 5 | Draw eligibility computation validated against approved records only | CTO | ☐ |
| 6 | Live Witness session created, countdown, draw, archive tested | CTO | ☐ |
| 7 | RBAC enforced — all 10 roles configured and tested | CTO | ☐ |
| 8 | All configurable parameters loaded with approved defaults | CEO + CTO | ☐ |
| 9 | Rule engine operational with at least one published active rule | CEO | ☐ |
| 10 | Audit log verified immutable for all key events | CTO | ☐ |
| 11 | Notification system tested for all Phase 1 trigger events | CTO | ☐ |
| 12 | SLA timer and escalation tested | Operations Manager | ☐ |
| 13 | Duplicate submission detection tested | CTO | ☐ |
| 14 | Group creation and member onboarding flow tested | Operations Manager | ☐ |
| 15 | CEO has completed final authority acceptance review | CEO | ☐ |
| 16 | Mobile app (iOS + Android) deployed to production | CTO | ☐ |
| 17 | Web app deployed to production | CTO | ☐ |
| 18 | Security penetration test completed | CTO + External | ☐ |
| 19 | Database backup and restore verified | CTO | ☐ |
| 20 | Incident response procedure documented | CTO + Operations | ☐ |

---

## Part III: Phase 2 — Bank API Integration (Month 12)

---

## 17. Phase 2 Objectives

- Introduce Bank of Abyssinia API as a supplementary verification layer
- Automate payment confirmation for linked member accounts
- Add transaction reconciliation engine to cross-check manual approvals
- Enable Seleme (digital discount bidding) auction engine
- Activate Metadata Credit Score computation
- Preserve all Phase 1 manual verification as permanent fallback
- Introduce reserve allocation automation (FORMULA-008)

---

## 18. Bank of Abyssinia API Integration

### 18.1 Integration Scope

| API Function | Purpose | Fallback |
|---|---|---|
| Account Balance Query | Verify sufficient funds before contribution due date | Manual reminder |
| Transaction Status Lookup | Confirm transfer reference against bank records | Finance Officer manual check |
| Debit Hold Initiation | Reserve contribution amount ahead of transfer | Manual transfer + slip proof |
| Escrow Transfer | Move confirmed contribution to Multi-Sig Escrow Vault | Manual instruction to bank branch |
| Payout Disbursement | Transfer draw winnings to winner's account | Manual bank transfer order |

### 18.2 API Adapter Pattern

All bank API calls go through an Adapter Layer. This isolates the platform from bank API changes and enables switching to alternative banks (CBE, Awash, Cooperative Bank of Oromia) without rewriting business logic.

```
Platform Service
     │
     ▼
BankAdapterInterface (abstract)
     │
     ├──► BoAAdapter (Bank of Abyssinia)
     ├──► CBEAdapter (CBE — future)
     └──► AwashAdapter (Awash — future)
```

### 18.3 Phase 2 Config Parameters (Bank Integration)

| Parameter Key | Type | Default | Editable By |
|---|---|---|---|
| `bank_api_primary_provider` | Enum | BOA | CEO, CTO |
| `bank_api_timeout_ms` | Integer | 5000 | CTO |
| `bank_api_retry_count` | Integer | 3 | CTO |
| `bank_transaction_confirm_mode` | Enum | API_FIRST | CEO, CTO |
| `bank_fallback_to_manual` | Boolean | true | CEO |
| `debit_hold_advance_hours` | Integer | 12 | CEO, CFO |
| `escrow_account_id` | String | configurable | CEO, CFO |
| `reserve_account_id` | String | configurable | CEO, CFO |
| `aml_single_transaction_threshold_etb` | Decimal | configurable | CEO, CFO |

### 18.4 Automated Reconciliation Engine

At cycle close (or on schedule), the reconciliation engine:

1. Fetches all APPROVED contribution_submissions for the cycle
2. Queries bank API for each transaction reference
3. Compares declared amounts against bank-confirmed amounts
4. Marks status: `RECONCILED`, `RECONCILED_WITH_DISCREPANCY`, or `UNCONFIRMED`
5. Discrepancies are routed to Finance Officer exception queue
6. Unresolved discrepancies after `reconciliation_escalation_hours` escalate to Operations Manager

### 18.5 Failed API Protocol

When bank API call fails:

```
1. Log failure to exception_cases (case_type: API_FAILURE)
2. If retry_count < bank_api_retry_count:
   → Retry after exponential backoff
3. If retries exhausted AND bank_fallback_to_manual = true:
   → Route to manual verification queue
   → Notify Finance Officer
4. If bank_fallback_to_manual = false:
   → Hold transaction in PENDING_BANK_CONFIRMATION state
   → Notify Operations Manager
5. All failures logged to audit_events
```

---

## 19. Seleme (Digital Bidding) Engine — Phase 2

### 19.1 Seleme Workflow

```
Step 1: Cycle draw date – bidding_window_hours → Seleme Bidding Window OPENS
        Members in eligible_pool may submit bids.
        Each bid declares: bid_discount_pct (e.g., 10% → member receives 90% of pool)

Step 2: Each bid validated:
        - bidder in eligible_pool (FORMULA-004)
        - bid_discount_pct between min_bid_discount_pct and max_bid_discount_pct
        - only one bid per member per window (latest bid replaces earlier)

Step 3: Bidding window closes at scheduled draw time

Step 4: If at least one valid bid received:
        → SELEME draw executes (FORMULA-009)
        → Highest bidder wins
        → Tie break: higher credit_score (FORMULA-011)

Step 5: If no valid bids received:
        → Revert to standard LOTTERY draw (FORMULA-005)

Step 6: Payouts:
        seleme_payout   = gross_payout × (1 - winning_bid_discount_pct/100)
        non_winner_pool = gross_payout × (winning_bid_discount_pct/100) × non_winner_split_pct/100
        mfi_reserve     = gross_payout × (winning_bid_discount_pct/100) × mfi_split_pct/100
        Distribute non_winner_pool proportionally to non-winning members
        Transfer mfi_reserve to reserve_account_id
```

---

## 20. Phase 2 SQL Additions

```sql
-- ────────────────────────────────────────────
-- SELEME BIDS
-- ────────────────────────────────────────────
CREATE TABLE seleme_bids (
    bid_id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    draw_id             UUID NOT NULL REFERENCES draw_sessions(draw_id),
    membership_id       UUID NOT NULL REFERENCES group_memberships(membership_id),
    user_id             UUID NOT NULL REFERENCES users(user_id),
    bid_discount_pct    NUMERIC(5,2) NOT NULL,
    status              VARCHAR(20) NOT NULL DEFAULT 'SUBMITTED',
    -- status: SUBMITTED, VALID, INVALID, WINNING, LOSING, WITHDRAWN
    submitted_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
    validated_at        TIMESTAMPTZ,
    validation_reason   TEXT,
    UNIQUE(draw_id, membership_id)  -- one bid per member per draw
);

-- ────────────────────────────────────────────
-- BANK RECONCILIATION RECORDS (Phase 2+)
-- ────────────────────────────────────────────
CREATE TABLE bank_reconciliation_records (
    recon_id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    submission_id       UUID NOT NULL REFERENCES contribution_submissions(submission_id),
    cycle_id            UUID NOT NULL REFERENCES cycles(cycle_id),
    bank_provider       VARCHAR(30) NOT NULL,
    transaction_ref     VARCHAR(100),
    bank_confirmed_amount_etb NUMERIC(18,2),
    declared_amount_etb NUMERIC(18,2) NOT NULL,
    amount_match        BOOLEAN,
    recon_status        VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    -- recon_status: PENDING, RECONCILED, RECONCILED_WITH_DISCREPANCY, UNCONFIRMED, FAILED
    discrepancy_etb     NUMERIC(18,2),
    api_response_code   VARCHAR(10),
    api_response_raw    JSONB,
    reconciled_by       VARCHAR(20) NOT NULL DEFAULT 'API',
    -- reconciled_by: API, MANUAL, AUTO
    manual_override_by  UUID REFERENCES users(user_id),
    queried_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    resolved_at         TIMESTAMPTZ
);

-- ────────────────────────────────────────────
-- MEMBER CREDIT SCORES (Phase 2+)
-- ────────────────────────────────────────────
CREATE TABLE member_credit_scores (
    score_id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id             UUID NOT NULL REFERENCES users(user_id),
    credit_score        INTEGER NOT NULL CHECK (credit_score BETWEEN 0 AND 1000),
    punctuality_ratio   NUMERIC(5,4),
    savings_ratio       NUMERIC(5,4),
    peer_trust_score    NUMERIC(5,4),
    score_version       VARCHAR(20) NOT NULL,
    computed_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
    cycle_reference_id  UUID REFERENCES cycles(cycle_id),
    computed_by         VARCHAR(20) NOT NULL DEFAULT 'SYSTEM'
);

CREATE INDEX idx_credit_scores_user ON member_credit_scores(user_id, computed_at DESC);

-- ────────────────────────────────────────────
-- BANK ACCOUNT LINKS (Phase 2+)
-- ────────────────────────────────────────────
CREATE TABLE bank_account_links (
    link_id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id             UUID NOT NULL REFERENCES users(user_id),
    bank_provider       VARCHAR(30) NOT NULL,
    bank_account_number VARCHAR(50) NOT NULL,
    account_holder_name VARCHAR(255) NOT NULL,
    is_primary          BOOLEAN NOT NULL DEFAULT false,
    verification_status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    -- verification_status: PENDING, VERIFIED, FAILED, REVOKED
    verified_at         TIMESTAMPTZ,
    verified_by         VARCHAR(20) NOT NULL DEFAULT 'API',
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(user_id, bank_provider, bank_account_number)
);
```

### 20.1 Phase 2 Additional API Endpoints

```
POST   /api/v2/bank-accounts/link           — Member links bank account
GET    /api/v2/bank-accounts                — Member views linked accounts
POST   /api/v2/seleme/bid                   — Member submits a Seleme bid
GET    /api/v2/seleme/bids/:draw_id         — View active bids for a draw
GET    /api/v2/credit-score/me              — Member views own credit score
GET    /api/v2/admin/reconciliation/:cycle  — Reconciliation dashboard
PUT    /api/v2/admin/reconciliation/:id/resolve — Manual reconciliation override
GET    /api/v2/admin/bank/api-health        — Bank API health status
```

---

## 21. Phase 2 Go-Live Criteria

| # | Criterion | Owner |
|---|---|---|
| 1 | Bank API sandbox fully validated (all 5 API functions) | CTO |
| 2 | Adapter layer tested with at least one simulated bank switch | CTO |
| 3 | Automated reconciliation engine tested across 3 full cycles | CTO + Finance |
| 4 | Manual fallback confirmed active when API fails | CTO |
| 5 | Seleme bidding engine tested with multiple bid scenarios | CTO |
| 6 | Credit score computation validated against formula parameters | CTO |
| 7 | Reserve allocation automation tested and audited | CFO |
| 8 | AML threshold monitoring active | CFO + Compliance |
| 9 | Phase 2 rule bundle approved by CEO | CEO |
| 10 | Production monitoring and alerting active for all bank API calls | CTO |

---

## Part IV: Phase 3 — Microfinance Ecosystem (Month 24)

---

## 22. Phase 3 Objectives

- Add NBE-regulated microfinance workflows
- Activate regulated lending with credit-score-based eligibility
- Enable MFI capital accumulation reporting and equity conversion tracking
- Introduce repayment schedules and collateral management
- Preserve all Phase 1 and Phase 2 capabilities
- Activate Phase 3 only after explicit CEO gate approval

---

## 23. Phase 3 Dependency Gate

```
Phase 3 activation requires ALL of the following confirmed by CEO:

  ✅ Bank API integration stable for ≥ 90 days
  ✅ Rule governance fully operational (all rule lifecycle states used)
  ✅ Audit log completeness verified by Auditor / Compliance Reviewer
  ✅ NBE regulatory sign-off obtained (certificate stored in system)
  ✅ MFI capital reserve meets NBE minimum threshold
     (threshold stored in config_parameters as `mfi_nbe_capital_threshold_etb`)
  ✅ Legal counsel confirmation obtained
  ✅ CEO executes `phase_3_activation_key` in admin console
```

### 23.1 Phase 3 Configurable Parameters

| Parameter Key | Type | Default | Editable By |
|---|---|---|---|
| `mfi_nbe_capital_threshold_etb` | Decimal | configurable | CEO, CFO |
| `min_credit_score_for_loan` | Integer | configurable | CEO, CFO |
| `max_loan_to_savings_ratio` | Decimal | configurable | CEO, CFO |
| `loan_interest_rate_annual_pct` | Decimal | configurable | CEO, CFO |
| `repayment_cycle_type` | Enum | MONTHLY | CEO, CFO |
| `max_loan_term_months` | Integer | configurable | CEO, CFO |
| `collateral_required_above_etb` | Decimal | configurable | CEO, CFO |
| `loan_approval_authority` | Enum | CFO_AND_CEO | CEO |
| `equity_conversion_year` | Integer | 5 | CEO |
| `mfi_reserve_rate_pct` | Decimal | 1.0 | CEO, CFO |

---

## 24. Phase 3 SQL Additions

```sql
-- ────────────────────────────────────────────
-- MFI CAPITAL RESERVE LEDGER (Phase 3)
-- ────────────────────────────────────────────
CREATE TABLE mfi_reserve_ledger (
    reserve_entry_id    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entry_type          VARCHAR(30) NOT NULL,
    -- entry_type: DRAW_DEDUCTION, SELEME_YIELD, INTEREST_EARNED, ADJUSTMENT
    source_draw_id      UUID REFERENCES draw_sessions(draw_id),
    amount_etb          NUMERIC(18,2) NOT NULL,
    running_total_etb   NUMERIC(18,2) NOT NULL,
    bank_transaction_ref VARCHAR(100),
    recorded_by         UUID NOT NULL REFERENCES users(user_id),
    recorded_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
    audit_event_id      UUID
);

-- ────────────────────────────────────────────
-- LOAN APPLICATIONS (Phase 3)
-- ────────────────────────────────────────────
CREATE TABLE loan_applications (
    loan_app_id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id             UUID NOT NULL REFERENCES users(user_id),
    requested_amount_etb NUMERIC(18,2) NOT NULL,
    purpose             TEXT NOT NULL,
    collateral_type     VARCHAR(60),
    collateral_value_etb NUMERIC(18,2),
    collateral_doc_url  TEXT,
    credit_score_at_application INTEGER NOT NULL,
    status              VARCHAR(30) NOT NULL DEFAULT 'SUBMITTED',
    -- status: SUBMITTED, UNDER_REVIEW, APPROVED, REJECTED, DISBURSED,
    --         REPAYING, REPAID, DEFAULTED, WRITTEN_OFF
    reviewed_by         UUID REFERENCES users(user_id),
    approved_by         UUID REFERENCES users(user_id),
    ceo_approved_by     UUID REFERENCES users(user_id),
    approved_amount_etb NUMERIC(18,2),
    interest_rate_pct   NUMERIC(5,2),
    term_months         INTEGER,
    rejection_reason    TEXT,
    submitted_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
    approved_at         TIMESTAMPTZ,
    disbursed_at        TIMESTAMPTZ,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ────────────────────────────────────────────
-- REPAYMENT SCHEDULES (Phase 3)
-- ────────────────────────────────────────────
CREATE TABLE repayment_schedules (
    schedule_id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    loan_app_id         UUID NOT NULL REFERENCES loan_applications(loan_app_id),
    user_id             UUID NOT NULL REFERENCES users(user_id),
    installment_number  SMALLINT NOT NULL,
    due_date            DATE NOT NULL,
    principal_due_etb   NUMERIC(18,2) NOT NULL,
    interest_due_etb    NUMERIC(18,2) NOT NULL,
    total_due_etb       NUMERIC(18,2) NOT NULL,
    paid_amount_etb     NUMERIC(18,2) DEFAULT 0,
    status              VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    -- status: PENDING, PAID, PARTIAL, OVERDUE, DEFAULTED, WAIVED
    paid_at             TIMESTAMPTZ,
    submission_id       UUID REFERENCES contribution_submissions(submission_id),
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ────────────────────────────────────────────
-- MEMBER EQUITY RECORDS (Phase 3)
-- ────────────────────────────────────────────
CREATE TABLE member_equity_records (
    equity_id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id             UUID NOT NULL REFERENCES users(user_id),
    total_contributions_etb NUMERIC(18,2) NOT NULL,
    consistency_score   NUMERIC(5,4) NOT NULL,
    equity_pct          NUMERIC(8,6) NOT NULL,
    share_units         NUMERIC(18,4),
    conversion_batch_id UUID,
    computed_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
    approved_by         UUID REFERENCES users(user_id)
);
```

### 24.1 Phase 3 Additional API Endpoints

```
POST   /api/v3/loans/apply                 — Member submits loan application
GET    /api/v3/loans/my-applications       — Member views own applications
GET    /api/v3/admin/loans/queue           — Loan review queue (CFO, CEO)
PUT    /api/v3/admin/loans/:id/approve     — Approve loan (CFO + CEO)
PUT    /api/v3/admin/loans/:id/reject
GET    /api/v3/loans/:id/repayment-schedule
POST   /api/v3/loans/:id/repay            — Member submits repayment proof
GET    /api/v3/admin/mfi/reserve-ledger   — MFI capital reserve dashboard
GET    /api/v3/admin/mfi/equity-preview   — Member equity preview
POST   /api/v3/admin/mfi/execute-equity-conversion — CEO gate
GET    /api/v3/admin/reports/nbe-compliance — Regulatory report
```

---

## 25. Phase 3 Go-Live Criteria

| # | Criterion | Owner |
|---|---|---|
| 1 | All Phase 3 dependency gate conditions confirmed in writing | CEO |
| 2 | NBE sign-off document stored in system with audit reference | CEO + Legal |
| 3 | MFI reserve balance meets `mfi_nbe_capital_threshold_etb` | CFO |
| 4 | Loan application workflow tested end-to-end | CTO |
| 5 | Repayment schedule engine tested across multiple term lengths | CTO |
| 6 | Equity allocation calculation validated by CFO | CFO |
| 7 | Collateral management workflow tested | CTO + CFO |
| 8 | NBE compliance report template reviewed and approved | CEO + Legal |
| 9 | Risk controls (loan cap, credit floor) verified | CFO |
| 10 | Phase 3 rule bundle approved by CEO | CEO |

---

## 26. Security and Compliance Controls

### 26.1 Authentication Controls

| Control | Specification |
|---|---|
| Password policy | Min 10 chars, uppercase, number, symbol; configurable |
| MFA — Phase 1 | TOTP (authenticator app) mandatory for all roles Level 1–7 |
| MFA — Phase 2+ | FIDO2 hardware key for Level 1–4 roles |
| Session timeout (idle) | `session_timeout_minutes` (configurable, default: 30) |
| Session timeout (absolute) | `session_max_duration_hours` (configurable, default: 12) |
| Failed login lockout | `max_login_attempts` attempts → `lockout_duration_minutes` cooldown |
| JWT expiry | Access token: 15 min; Refresh token: 7 days |

### 26.2 Data Security

- All data in transit: TLS 1.3 minimum
- All data at rest: AES-256 encryption
- Payment slip file storage: encrypted at object-storage level
- Database: column-level encryption for PII fields (phone, national ID number)
- File upload antivirus scanning before storage
- Uploaded image integrity hashing (SHA-256) stored with each submission

### 26.3 File Upload Security

| Parameter Key | Default | Editable By |
|---|---|---|
| `max_slip_file_size_mb` | 10 | CTO |
| `allowed_file_types` | JPG, PNG, PDF | CTO |
| `virus_scan_enabled` | true | CTO |
| `image_integrity_hash_enabled` | true | CTO |
| `file_retention_days` | 1095 (3 years) | CEO |

### 26.4 Fraud Prevention Controls

- Duplicate submission detection: SHA-256 hash of uploaded image content stored; duplicate hash → automatic `DUPLICATE_FLAGGED` status
- Amount deviation detection: declared amount outside tolerance → Finance Officer alert
- Submission velocity check: >N submissions from same user in M hours → fraud review trigger
- IP anomaly detection: login from new country/region → MFA re-prompt
- Co-guarantor conflict check: guarantor cannot be the draw winner of the same cycle

### 26.5 Compliance Retention Policy

| Record Type | Retention | Authority |
|---|---|---|
| KYC documents | `kyc_retention_years` (configurable, default: 7) | CEO |
| Contribution proofs | `proof_retention_years` (configurable, default: 7) | CEO |
| Audit events | Permanent (no delete) | System |
| Witness recordings | `witness_recording_retention_days` (default: 365) | CEO |
| Rule change history | Permanent | System |
| Configuration change log | Permanent | System |

---

## 27. Operational Workflows — Summary

### 27.1 Member Onboarding Flow

```
1. Guest submits registration (phone + email)
2. OTP verification (phone)
3. Account created at KYC Level 0
4. Member submits KYC documents (Level 1 minimum)
5. Finance Officer / System reviews KYC
6. KYC approved → Level 1 or Level 2 or Level 3
7. Member browses available groups
8. Member requests to join a group (must meet min_kyc_level for that group)
9. Group Admin / Operations Manager approves membership
10. Member becomes ACTIVE in group
11. First contribution cycle begins
```

### 27.2 End-to-End Contribution Cycle — Phase 1

```
Cycle opens
    │
    ▼
Contribution due reminder sent (t - reminder_hours_before_due)
    │
    ▼
Member deposits at bank (physical)
    │
    ▼
Member submits proof via app (payment slip + filled form)
    │
    ▼
Finance Officer reviews from queue
    │
    ├──► APPROVED → Ledger updated → Eligibility confirmed
    ├──► REJECTED → Member notified → Resubmission allowed
    └──► NEEDS_CLARIFICATION → Member responds → Back to review
    │
    ▼
Draw day approaches
    │
    ▼
Witness session opened → Invitations sent
    │
    ▼
Countdown starts → Members join stream
    │
    ▼
Draw executed (FORMULA-005)
    │
    ▼
Winner announced in live stream
    │
    ▼
Co-guarantors assigned (if required)
    │
    ▼
Disbursement authorized by Operations Manager / CEO
    │
    ▼
Results archived → Cycle record updated → Audit trail locked
```

---

## 28. Audit Event Catalogue

All events are stored in `audit_events` as immutable records.

| Event Type | Triggered When |
|---|---|
| `USER_REGISTERED` | New account created |
| `USER_KYC_SUBMITTED` | KYC documents uploaded |
| `USER_KYC_APPROVED` | KYC level increased |
| `USER_KYC_REJECTED` | KYC rejected with reason |
| `USER_SUSPENDED` | Account suspended |
| `ROLE_ASSIGNED` | Role granted to user |
| `ROLE_REVOKED` | Role removed from user |
| `GROUP_CREATED` | New group drafted |
| `GROUP_ACTIVATED` | Group approved and opened |
| `MEMBERSHIP_APPROVED` | Member joined group |
| `CONTRIBUTION_SUBMITTED` | Member submits proof |
| `CONTRIBUTION_APPROVED` | Finance Officer approves proof |
| `CONTRIBUTION_REJECTED` | Finance Officer rejects proof |
| `CONTRIBUTION_CLARIFICATION_REQUESTED` | Reviewer requests clarification |
| `CONTRIBUTION_FRAUD_FLAGGED` | Submission flagged for fraud |
| `DRAW_SCHEDULED` | Draw date set |
| `DRAW_ELIGIBLE_POOL_SNAPSHOT` | Eligibility computed and locked |
| `WITNESS_SESSION_CREATED` | Witness session opened |
| `WITNESS_INVITATIONS_SENT` | Invitations dispatched |
| `WITNESS_COUNTDOWN_STARTED` | Countdown initiated |
| `WITNESS_DRAW_EXECUTED` | Draw run inside witness session |
| `WITNESS_SESSION_ARCHIVED` | Recording archived |
| `DRAW_WINNER_CONFIRMED` | Winner confirmed by admin |
| `DRAW_OVERRIDE_CEO` | CEO overrides threshold or block |
| `RULE_DRAFTED` | New rule draft created |
| `RULE_APPROVED` | CEO approves rule |
| `RULE_PUBLISHED` | Rule pushed to active |
| `RULE_SUPERSEDED` | Old rule replaced |
| `CONFIG_PARAM_CHANGED` | Parameter value updated (before+after stored) |
| `PENALTY_APPLIED` | Penalty triggered for default |
| `PENALTY_WAIVED` | CEO or CFO waives penalty |
| `EXCEPTION_CREATED` | Exception case opened |
| `EXCEPTION_RESOLVED` | Exception closed |
| `PHASE_GATE_ACTIVATED` | CEO activates a new phase |
| `EMERGENCY_RULE_CHANGE` | Emergency change with post-approval |
| `DAGNA_DRAW_ASSIGNED` | Admin first-draw privilege exercised |
| `CO_GUARANTOR_ASSIGNED` | Guarantors attached to a draw |
| `CO_GUARANTOR_TRIGGERED` | Guarantor liability activated |
| `BANK_API_FAILURE` | (Phase 2+) API call failed |
| `RECONCILIATION_DISCREPANCY` | (Phase 2+) Amount mismatch found |
| `SELEME_BID_SUBMITTED` | (Phase 2+) Bid entered |
| `SELEME_WINNER_SELECTED` | (Phase 2+) Bid winner confirmed |
| `LOAN_APPLICATION_SUBMITTED` | (Phase 3) Loan requested |
| `LOAN_APPROVED` | (Phase 3) Loan approved (CFO + CEO) |
| `LOAN_DISBURSED` | (Phase 3) Loan paid out |
| `LOAN_DEFAULTED` | (Phase 3) Repayment failure |
| `MFI_EQUITY_COMPUTED` | (Phase 3) Equity allocation calculated |
| `MFI_EQUITY_CONVERTED` | (Phase 3) Share capital conversion executed |

---

## 29. Engineering Acceptance Criteria

A feature is accepted into production only when ALL of the following are confirmed:

- Implemented strictly according to approved rules
- All calculations use configurable parameters — no hard-coded constants
- All state changes produce an immutable audit event
- All access is enforced by RBAC at the API middleware level, not just UI
- Manual fallback is implemented for all financial state changes
- Error states (API failure, timeout, invalid input) are explicitly handled
- Success, failure, and recovery test cases all pass
- Web and Mobile user flows match the approved workflow specification
- CEO has reviewed and signed off on the applicable rule bundle
- Security review completed (input validation, file scanning, role checks)

---

## 30. Phase Summary

### Phase 1 — Manual Operations (Month 2)
Production-ready platform with no external integrations. All contributions submitted via bank payment slip upload and manual Finance Officer review. Draw executed live with WebRTC witness streaming. Complete RBAC, rule engine, configurable calculations, and immutable audit trail operational.

### Phase 2 — Bank API Integration (Month 12)
Bank of Abyssinia API introduced through a bank-agnostic adapter layer. Automated payment confirmation and reconciliation added. Seleme bidding auction engine activated. Metadata Credit Scoring begins accumulating. Manual verification permanently retained as failsafe.

### Phase 3 — Microfinance Ecosystem (Month 24)
NBE-regulated microfinance workflows activated after explicit CEO gate and regulatory sign-off. Loan application, credit review, and repayment management added. MFI capital reserve tracked to NBE threshold. Member equity conversion formula activates at Year 5.

---

## Appendix A: Complete Configurable Parameter Reference

| # | Parameter Key | Phase | Formula | Default | Editable By |
|---|---|---|---|---|---|
| 1 | `required_contributions_weekly` | 1 | F-001 | 1 | CEO, OpsManager |
| 2 | `required_contributions_monthly` | 1 | F-001 | 1 | CEO, OpsManager |
| 3 | `eligibility_threshold_pct` | 1 | F-001 | 100.0 | CEO |
| 4 | `grace_window_hours` | 1 | F-001, F-002 | 48 | CEO, OpsManager |
| 5 | `due_time_weekly` | 1 | F-002 | 10:00 EAT | CEO |
| 6 | `due_time_monthly` | 1 | F-002 | 10:00 EAT | CEO |
| 7 | `tier1_flat_penalty_etb` | 1 | F-003 | configurable | CEO, CFO |
| 8 | `tier2_penalty_etb` | 1 | F-003 | configurable | CEO, CFO |
| 9 | `tier2_credit_score_drop` | 1 | F-003 | configurable | CEO, CFO |
| 10 | `tier2_upper_bound` | 1 | F-003 | 3 | CEO |
| 11 | `tier3_penalty_etb` | 1 | F-003 | configurable | CEO, CFO |
| 12 | `tier3_co_guarantor_trigger` | 1 | F-003 | true | CEO |
| 13 | `tier3_suspension_duration_days` | 1 | F-003 | configurable | CEO |
| 14 | `exclude_prior_winners_in_cycle` | 1 | F-004 | true | CEO |
| 15 | `exclude_suspended_members` | 1 | F-004 | true | CEO |
| 16 | `exclude_unresolved_guarantors` | 1 | F-004 | true | CEO |
| 17 | `randomness_policy` | 1 | F-005 | CSPRNG | CEO, CTO |
| 18 | `tie_break_policy` | 1 | F-005 | SENIORITY | CEO |
| 19 | `draw_requires_witness_session` | 1 | F-005 | true | CEO |
| 20 | `min_witness_attendance_count` | 1 | F-005, F-006 | 3 | CEO, OpsManager |
| 21 | `min_witness_attendance_pct` | 1 | F-006 | 50.0 | CEO |
| 22 | `witness_mode` | 1 | F-006 | ALL_MEMBERS | CEO |
| 23 | `allow_draw_without_witness` | 1 | F-006 | false | CEO only |
| 24 | `review_sla_hours` | 1 | F-007 | 24 | CEO, OpsManager |
| 25 | `escalation_threshold_hours` | 1 | F-007 | 48 | CEO, OpsManager |
| 26 | `ceo_escalation_hours` | 1 | F-007 | 72 | CEO |
| 27 | `mfi_reserve_rate_pct` | 2 | F-008 | 1.0 | CEO, CFO |
| 28 | `bidding_window_hours` | 2 | F-009 | 72 | CEO |
| 29 | `min_bid_discount_pct` | 2 | F-009 | 1.0 | CEO, CFO |
| 30 | `max_bid_discount_pct` | 2 | F-009 | 30.0 | CEO, CFO |
| 31 | `non_winner_split_pct` | 2 | F-009 | 50.0 | CEO, CFO |
| 32 | `mfi_split_pct` | 2 | F-009 | 50.0 | CEO, CFO |
| 33 | `seleme_enabled` | 2 | F-009 | false (P1) | CEO |
| 34 | `contribution_weight` | 3 | F-010 | 0.7 | CEO, CFO |
| 35 | `consistency_weight` | 3 | F-010 | 0.3 | CEO, CFO |
| 36 | `credit_score_weight_punctuality` | 2 | F-011 | 0.5 | CEO, CTO |
| 37 | `credit_score_weight_savings` | 2 | F-011 | 0.3 | CEO, CTO |
| 38 | `credit_score_weight_peer_trust` | 2 | F-011 | 0.2 | CEO, CTO |
| 39 | `min_kyc_level_for_draw_eligibility` | 1 | KYC | 2 | CEO |
| 40 | `max_slip_file_size_mb` | 1 | Security | 10 | CTO |
| 41 | `witness_recording_retention_days` | 1 | Compliance | 365 | CEO |
| 42 | `session_timeout_minutes` | 1 | Security | 30 | CTO |
| 43 | `max_login_attempts` | 1 | Security | 5 | CTO |
| 44 | `reminder_hours_before_due` | 1 | Notification | 24 | CEO, OpsManager |
| 45 | `co_guarantor_min_count` | 1 | Group | 2 | CEO |
| 46 | `dagna_first_draw_enabled` | 1 | Group | false | CEO |
| 47 | `mfi_nbe_capital_threshold_etb` | 3 | MFI | configurable | CEO, CFO |
| 48 | `min_credit_score_for_loan` | 3 | MFI | configurable | CEO, CFO |
| 49 | `bank_api_primary_provider` | 2 | BankAPI | BOA | CEO, CTO |
| 50 | `bank_fallback_to_manual` | 2 | BankAPI | true | CEO |

---

## Appendix B: Manual Fallback Policy

Manual review permanently overrides incomplete automation, missing integrations, or failed API states in every phase. This is a non-negotiable system principle, not a configuration option.

- Phase 1: Manual is the only mode
- Phase 2: Manual remains active as fallback for all bank API failures and exceptions
- Phase 3: Manual remains active as fallback for reconciliation and loan submission edge cases

No automated process may mark a financial record as final without either an API confirmation or a human approval on record.

---

## Appendix C: Supported Languages

| Code | Language | Status |
|---|---|---|
| `am` | Amharic | Phase 1 — Required |
| `en` | English | Phase 1 — Required |
| `om` | Afaan Oromoo | Phase 2 — Planned |

All user-facing strings must be stored in a localization resource file and never hardcoded. Notification templates must support language-aware rendering.

---

## Appendix D: Offline and Degraded-Mode Policy

| Scenario | Response |
|---|---|
| Mobile data unavailable | App caches submission draft locally; submits when connection restores |
| Push notification failure | SMS sent as fallback |
| WebRTC stream drops during draw | Draw is paused; witness session flagged; Operations Manager notified; reschedule or CEO override required |
| Bank API timeout (Phase 2+) | Automatic retry; then manual fallback queue |
| Server maintenance | USSD fallback channel (planned for Phase 2) provides status queries |

---

## Appendix E: Implementation Responsibility Matrix

| Deliverable | Primary Owner | Approval Required From |
|---|---|---|
| Rule bundle publication | Operations Manager | CEO |
| Config parameter changes | CTO / CFO (scoped) | CEO |
| Phase gate activation | CEO | CEO only |
| Schema migrations | CTO | CTO + Operations Manager |
| API endpoint releases | CTO | CTO + CEO (for financial endpoints) |
| Witness session management | Operations Manager / Group Admin | Operations Manager |
| Audit log export | Auditor | CEO (for external release) |
| Loan approval (Phase 3) | CFO | CEO co-approval |
| MFI equity conversion (Phase 3) | CFO | CEO gate execution |

---

*End of Document — Lakeview Digital Ekub & Microfinance PLC*  
*Web + Mobile Production-Ready Implementation Plan v2.0.0*  
*All rules, parameters, and formulas declared herein are subject to CEO approval before publication.*
