# Spec Delta

## Purpose

Governs how members earn XP and Career Coins solely for verified career progress actions, enforces per-action cadence limits and daily IST caps without blocking tools, and retires legacy reward payouts.

## ADDED Requirements

### Requirement: Canonical reward values for six real-progress actions
The system SHALL award XP and Career Coins exclusively for six real-progress actions: adding a Career Proof Point (`+25 XP`, `+5 Coins`), submitting a job application (`+30 XP`, `+5 Coins`), reaching the Interview stage (`+50 XP`, `+10 Coins`), getting a formal job offer (`+100 XP`, `+25 Coins`), completing the Weekly Career Review (`+50 XP`, `+10 Coins`), and completing a C.A.R.E.E.R. pillar check (`+50 XP`, `+10 Coins`).

#### Scenario: Creating a new Career Proof Point
- **WHEN** an active member saves a newly created Career Proof Point within the daily limit
- **THEN** the member receives `+25 XP` and `+5 Coins` and sees confirmation of the earned rewards

#### Scenario: Advancing a job to Applied, Interview, or Offer
- **WHEN** a member creates or moves a job card into `Applied`, `Interview`, or `Offer` for the first time on that job
- **THEN** the member receives `+30 XP` and `+5 Coins` for `Applied`, `+50 XP` and `+10 Coins` for `Interview`, or `+100 XP` and `+25 Coins` for `Offer`

#### Scenario: Completing the Weekly Career Review and a pillar check
- **WHEN** a member saves a Weekly Career Review with reflection text for the current week or completes a C.A.R.E.E.R. pillar analysis that yields a score
- **THEN** each completed action awards `+50 XP` and `+10 Coins`

### Requirement: Legacy missions, goal tasks, foundation bonuses, and courses award zero points
The system MUST NOT award or deduct XP or Career Coins when members complete missions, goal-track tasks, foundation bonuses, or course modules, while keeping those tools, course progress tracking, and administrative mission management operational.

#### Scenario: Completing a mission or weekly goal action
- **WHEN** a member marks an assigned mission or weekly priority action complete
- **THEN** the completion state is persisted, `0 XP` and `0 Coins` are awarded, and no new XP or Coin gain is reported

#### Scenario: Toggling a course module
- **WHEN** a member checks or unchecks a module in any course
- **THEN** course completion progress updates normally and `0 XP` (positive or negative) is applied to the member's balance

#### Scenario: Viewing retired reward surfaces
- **WHEN** a member views missions, weekly priority actions, or courses
- **THEN** those interfaces omit active `+XP` and `+Coins` reward claims that would conflict with the six-action reward list

### Requirement: Per-action frequency and deduplication limits
The system SHALL enforce per-action cadence limits evaluated in `Asia/Kolkata` (IST): Career Proof Points reward up to 3 newly created proofs per IST day (excluding edits), job stages reward at most once per job per stage, Weekly Career Review rewards once per IST Monday–Sunday week with non-empty reflection input, and each of the six pillars rewards once per IST week.

#### Scenario: Exceeding three Career Proof Points in a day or editing a proof
- **WHEN** a member edits an existing Career Proof Point or creates a fourth Career Proof Point on the same IST day
- **THEN** the proof saves normally with `0 XP` and `0 Coins` awarded

#### Scenario: Repeating a job stage or Weekly Career Review
- **WHEN** a member moves a job back into a previously rewarded stage or re-saves the Weekly Career Review in the same IST week (or submits an empty review)
- **THEN** the update saves normally with `0 XP` and `0 Coins` awarded

#### Scenario: Running multiple pillar checks in the same week
- **WHEN** a member runs the Clarity pillar check twice in the same IST week and then runs the Authority pillar check in that same week
- **THEN** only the first Clarity check and the first Authority check earn `+50 XP` and `+10 Coins`, while the second Clarity check saves the updated score with `0 XP` and `0 Coins`

### Requirement: Independent daily earning caps with non-blocking tool behavior
The system SHALL enforce an independent daily limit of `250 XP` and `50 Coins` per member per IST calendar day, clamping any boundary reward to the remaining daily headroom while keeping all tools working and showing a polite daily-limit notice.

#### Scenario: Boundary action partially fits within the daily cap
- **WHEN** a member has already earned `230 XP` and `45 Coins` today (IST) and gets a formal job offer (`+100 XP`, `+25 Coins`)
- **THEN** the member receives the remaining `+20 XP` and `+5 Coins` (reaching `250 XP` and `50 Coins` for the day), the job stage is marked rewarded, and the UI politely notes that the daily points limit has been reached

#### Scenario: Tool use after reaching the daily limit
- **WHEN** a member creates a Career Proof Point, submits a job application, completes a Weekly Career Review, or runs a pillar check after already earning `250 XP` and `50 Coins` today (IST)
- **THEN** the tool action saves and succeeds normally with `0 XP` and `0 Coins` awarded and displays a polite notice that today's daily points limit has been reached

#### Scenario: Daily allowance resets on the next IST day
- **WHEN** the clock crosses `00:00` `Asia/Kolkata` (IST) into a new calendar day
- **THEN** the member's daily earned counters reset to `0 XP` and `0 Coins` toward the new day's `250 XP` / `50 Coins` cap

### Requirement: Server-enforced reward integrity
The system MUST calculate and apply all XP and Career Coin grants atomically on the server and deny direct client-initiated reward RPC calls so members cannot fabricate or duplicate rewards.

#### Scenario: Client attempts direct reward RPC invocation
- **WHEN** an authenticated browser session attempts to invoke the reward-granting database function directly
- **THEN** the database rejects the call as unauthorized
