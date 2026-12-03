# Spec Delta

## Purpose

Provides an auditable, bank-statement record of every XP and Career Coin transaction—covering earnings, Coin Store spending, shield protections, and admin adjustments—surfaced in a dedicated Transaction History tab on Profile.

## ADDED Requirements

### Requirement: Unified append-only XP and Coin ledger
The system SHALL record every XP delta and Career Coin delta in a per-member append-only ledger capturing the exact XP change, Coin change, transaction type, clear cause label, and exact creation timestamp across real-progress earnings (reflecting any daily-cap clamping), Coin Store purchases, Streak Shield usage, and administrative adjustments.

#### Scenario: Logging a real-progress earning and a daily-cap-clamped earning
- **WHEN** a member earns `+25 XP` and `+5 Coins` from a Career Proof Point, or hits the daily cap and receives a clamped `+20 XP` and `+5 Coins` from an Offer
- **THEN** the ledger inserts a row recording the exact credited XP delta and Coin delta, the specific cause (for example, proof title or job company/stage), and the exact timestamp

#### Scenario: Logging Coin Store spending and Streak Shield protection
- **WHEN** a member spends `50 Coins` on `Extra Resume Check` or `75 Coins` on `Streak Shield`, or a held Streak Shield is automatically consumed to save a streak
- **THEN** the ledger inserts a row showing `0 XP` and `-50` or `-75` Coins on purchase (or `0 XP` / `0 Coins` shield-activated entry on protection) with the item/event cause and timestamp

#### Scenario: Logging administrative XP and Coin adjustments
- **WHEN** an administrator updates a member's XP or Coins from the member detail drawer
- **THEN** the ledger records an administrative adjustment entry reflecting the exact XP and Coin delta applied alongside the timestamp

### Requirement: Profile Transaction History bank-statement tab
The Profile page SHALL present a tabbed layout containing a `Transaction History` tab that lists the member's transactions in reverse chronological order with the exact timestamp, human-readable cause, signed XP amount, and signed Coin amount.

#### Scenario: Viewing the Transaction History tab on Profile
- **WHEN** an active member opens Profile and selects the `Transaction History` tab
- **THEN** the tab displays a bank-statement list (newest first) showing each transaction's date and exact time, cause description, signed `+XP`/`-XP`, and signed `+Coins`/`-Coins` (supporting filtering by all, earned, or spent)

#### Scenario: Member has no recorded transactions yet
- **WHEN** a newly provisioned member with zero transactions opens the `Transaction History` tab
- **THEN** the UI displays a calm empty state explaining which real-progress actions earn XP and Career Coins

### Requirement: Profile overview metrics align with retired mission rewards
The Profile page's `Overview` tab MUST retain identity, Career Power Index breakdown, course/AI/engine stats, editable profile, and quick links while updating mission-centric progress tiles and badges so they reflect real career progress instead of retired daily mission rewards.

#### Scenario: Inspecting Profile overview and badges
- **WHEN** a member views the `Overview` tab on Profile
- **THEN** monthly XP/Coin momentum, course progress, and career badges load accurately without displaying retired mission-farming targets such as `Daily Sweep` or `First Mission`
