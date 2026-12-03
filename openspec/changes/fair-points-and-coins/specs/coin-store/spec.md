# Spec Delta

## Purpose

Enables members to spend earned Career Coins in an in-app Coin Store for Extra Resume Check credits and Streak Shields, while maintaining IST daily visit streaks and automatic one-day absence protection.

## ADDED Requirements

### Requirement: Coin Store access and atomic balance enforcement
The system SHALL provide an in-app Coin Store accessible from the header Coin balance indicator and Profile where active members spend earned Career Coins (with zero real-money billing), and MUST validate and deduct Coin costs atomically on the server so balances never fall below zero.

#### Scenario: Viewing Coin Store items and current Coin balance
- **WHEN** an active member clicks the header Coin indicator or navigates to the Coin Store
- **THEN** the store displays the member's current Career Coin balance alongside `Extra Resume Check` (`50 Coins`) and `Streak Shield` (`75 Coins`) with active balances held

#### Scenario: Purchase rejected due to insufficient Coins
- **WHEN** a member attempts to buy `Extra Resume Check` (`50 Coins`) or `Streak Shield` (`75 Coins`) with fewer Coins than the item price
- **THEN** the server rejects the purchase with a clear insufficient-coins error and leaves the member's Coins and item counts unchanged

### Requirement: Extra Resume Check purchase grants a consumable check credit
The system SHALL allow members to purchase `Extra Resume Check` for `50 Coins`, incrementing the member's available extra resume check credits by `1` per purchase and providing an atomic server check-and-consume interface for the separate resume check tool to apply on top of the two free daily checks.

#### Scenario: Purchasing an Extra Resume Check
- **WHEN** a member with at least `50 Coins` buys `Extra Resume Check`
- **THEN** `50 Coins` are deducted atomically, the member's extra resume check credit balance increases by `1`, and the updated balance is visible immediately

#### Scenario: Consuming a purchased credit across midnight IST
- **WHEN** a member holds `1` extra resume check credit and uses the resume check tool after exhausting their `2` free daily checks on the current or a subsequent IST day
- **THEN** one extra credit is consumed atomically without expiring unspent credits at midnight

### Requirement: Streak Shield reserve management
The system SHALL allow members to purchase `Streak Shield` for `75 Coins`, adding `1` shield to the member's reserve up to a maximum of `2` held shields at a time.

#### Scenario: Purchasing a Streak Shield
- **WHEN** a member with at least `75 Coins` and fewer than `2` held Streak Shields buys `Streak Shield`
- **THEN** `75 Coins` are deducted atomically and the member's Streak Shield count increases by `1`

#### Scenario: Preventing purchases above the reserve cap
- **WHEN** a member already holds `2` Streak Shields and attempts to purchase another
- **THEN** the store disables or rejects the purchase with a clear notice that the maximum reserve (`2` shields) is already held without deducting Coins

### Requirement: Daily IST login streak tracking and automatic Streak Shield protection
The system SHALL increment a member's `streak_days` once per `Asia/Kolkata` (IST) calendar day upon authenticated session activity and, when a member returns after missing one full IST calendar day while holding a Streak Shield, SHALL automatically consume `1` shield to keep the streak unbroken.

#### Scenario: Logging in on consecutive IST calendar days
- **WHEN** an active member opens the authenticated app on an IST day directly following their previous `last_active_date`
- **THEN** `streak_days` increases by `1` and `last_active_date` updates to today's IST date (repeating within the same IST day leaves `streak_days` unchanged)

#### Scenario: Returning after a one-day absence while holding a Streak Shield
- **WHEN** a member whose `last_active_date` was two IST days ago (one missed IST calendar day) opens the authenticated app while holding at least `1` Streak Shield
- **THEN** `1` Streak Shield is automatically consumed, `streak_days` is preserved and increments by `1` for today (`last_active_date` becomes today IST), a shield-usage record is logged, and the member is notified that their Streak Shield saved their streak

#### Scenario: Returning after a one-day absence without a shield or missing multiple days
- **WHEN** a member returns after missing one IST day with `0` Streak Shields held, or after missing two or more consecutive IST days
- **THEN** `streak_days` resets to `1` and `last_active_date` updates to today's IST date
