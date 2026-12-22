# SmartSwap — State Diagrams and Transition Policies

This document records the SmartSwap swap-request and exchange lifecycles, including the team's confirmed decisions and recommended policy decisions.

## 1. Swap Request Lifecycle

```mermaid
stateDiagram-v2
    direction TB

    [*] --> PENDING: Submit valid swap request

    PENDING --> ACCEPTED: Recipient accepts
    PENDING --> REJECTED: Recipient rejects
    PENDING --> COUNTEROFFERED: Recipient sends counteroffer
    PENDING --> WITHDRAWN: Requester withdraws
    PENDING --> EXPIRED: Expiration reached
    PENDING --> CANCELLED: Authorized cancellation

    COUNTEROFFERED --> ACCEPTED: Other participant accepts revised terms
    COUNTEROFFERED --> REJECTED: Other participant rejects
    COUNTEROFFERED --> COUNTEROFFERED: Another counteroffer
    COUNTEROFFERED --> WITHDRAWN: Requester withdraws
    COUNTEROFFERED --> EXPIRED: Expiration reached
    COUNTEROFFERED --> CANCELLED: Authorized cancellation

    ACCEPTED --> [*]
    REJECTED --> [*]
    WITHDRAWN --> [*]
    EXPIRED --> [*]
    CANCELLED --> [*]
```

### Swap request rules

- `PENDING`: waiting for the recipient's decision.
- `COUNTEROFFERED`: revised terms are waiting for the other participant's response.
- `ACCEPTED`: agreed terms have been accepted and the backend has successfully completed the required reservation and exchange-creation transaction.
- `REJECTED`, `WITHDRAWN`, `EXPIRED`, and `CANCELLED` are terminal outcomes.
- Counteroffers preserve their history; a new counteroffer does not erase earlier proposals.
- The backend, not the client, validates every state transition.

## 2. Exchange Lifecycle

```mermaid
stateDiagram-v2
    direction TB

    [*] --> AGREED: Accepted swap request\nExchange created

    AGREED --> SCHEDULING: Begin arranging handover

    SCHEDULING --> READY_FOR_HANDOVER: Participants agree on schedule
    SCHEDULING --> CANCELLED: Cancellation approved
    SCHEDULING --> DISPUTED: Eligible dispute opened
    SCHEDULING --> FAILED: Exchange cannot proceed

    READY_FOR_HANDOVER --> SCHEDULING: Schedule changed
    READY_FOR_HANDOVER --> HANDOVER_IN_PROGRESS: Handover begins
    READY_FOR_HANDOVER --> CANCELLED: Cancellation approved
    READY_FOR_HANDOVER --> DISPUTED: Eligible dispute opened
    READY_FOR_HANDOVER --> FAILED: Exchange cannot proceed

    HANDOVER_IN_PROGRESS --> AWAITING_CONFIRMATION: Handover reported
    HANDOVER_IN_PROGRESS --> DISPUTED: Eligible dispute opened
    HANDOVER_IN_PROGRESS --> FAILED: Handover unsuccessful

    AWAITING_CONFIRMATION --> COMPLETED: Both required confirmations received
    AWAITING_CONFIRMATION --> DISPUTED: Confirmation timeout or dispute raised

    DISPUTED --> SCHEDULING: Authorized resolution; parties continue
    DISPUTED --> CANCELLED: Authorized resolution; exchange stopped
    DISPUTED --> FAILED: Authorized resolution; handover unsuccessful

    FAILED --> SCHEDULING: Authorized recovery; parties agree to retry
    FAILED --> CANCELLED: Authorized resolution; exchange terminated

    COMPLETED --> [*]
    CANCELLED --> [*]
```

### Exchange state definitions

- `AGREED`: both parties accepted the recorded terms. This is not physical completion.
- `SCHEDULING`: participants are arranging the handover.
- `READY_FOR_HANDOVER`: participants agreed on the handover plan.
- `HANDOVER_IN_PROGRESS`: physical handover is taking place.
- `AWAITING_CONFIRMATION`: handover was reported and required confirmations are pending.
- `COMPLETED`: completion policy is satisfied.
- `DISPUTED`: a participant raised a dispute or a confirmation deadline expired.
- `FAILED`: the attempted handover could not proceed; authorized recovery may still be possible.
- `CANCELLED`: the exchange was validly terminated. This is terminal.

## 3. Final Transition and Reservation Policies

### 3.1 Cancellation after acceptance

- Either participant may initiate a cancellation request before physical handover begins.
- The other participant must approve it, or an authorized moderator must resolve the request if the participants disagree or the other participant does not respond within the configured review period.
- A cancellation request alone does not release item reservations.
- Once cancellation is approved, the exchange moves to `CANCELLED` and both item reservations are released in one database transaction.
- After handover has begun, cancellation must be handled as a dispute/resolution process, not as an ordinary cancellation.

### 3.2 Dispute resolved in favor of continuing

- An authorized moderator may move `DISPUTED` back to `SCHEDULING` only after recording the resolution and confirming that both participants agree to continue.
- The system must preserve the dispute and resolution history.
- If the parties do not agree to continue, the moderator resolves the exchange as `CANCELLED` or `FAILED`, according to the facts and policy.

### 3.3 Reservation duration: 14 days

- The initial reservation period is 14 days from the successful acceptance transaction.
- Before expiry, notify both participants and allow them to request an extension.
- An extension requires both participants' agreement and must be recorded in the event history.
- At the 14-day deadline, if there is no agreed extension or completed handover, flag the exchange as overdue and move it to `DISPUTED` for resolution.
- Do not silently release reserved items while the exchange is unresolved. Release them only after an authorized outcome such as `CANCELLED`.
- If handover is already in progress, do not expire the reservation automatically; require moderator review.

### 3.4 Only one participant confirms completion

- When the first participant confirms, record the confirmation timestamp and start a 14-day countdown for the second participant.
- Notify the second participant and send reminders before the deadline.
- If the second participant confirms within 14 days, move to `COMPLETED` if all completion requirements are satisfied.
- If the second participant does not confirm by the deadline, move to `DISPUTED`; do not automatically mark the exchange `COMPLETED`.
- A moderator reviews evidence and participant responses, then records the outcome. The moderator may confirm completion or resolve the exchange as `FAILED` or `CANCELLED`, according to policy.
- The system must record who confirmed, when they confirmed, and the result of the review.

### 3.5 Recovery from `FAILED`

- `FAILED` is recoverable, not automatically terminal.
- An authorized moderator may return it to `SCHEDULING` only if both participants agree to retry, the items are still eligible and available, and the reservation can safely be reinstated.
- Reinstating reservations must be atomic and must re-check item availability.
- If recovery is not possible, resolve the exchange as `CANCELLED` and release reservations.
- `COMPLETED` and `CANCELLED` are terminal states.

## 4. Transition Authorization

| Action | Authorized actor |
|---|---|
| Submit a swap request | Requester |
| Accept, reject, or counteroffer a pending request | Recipient |
| Respond to a counteroffer | Participant receiving the latest counteroffer |
| Withdraw an eligible request | Requester |
| Expire a request | System |
| Initiate cancellation before handover | Either exchange participant |
| Approve mutual cancellation | Other participant |
| Resolve contested cancellation or dispute | Authorized moderator |
| Propose/confirm handover schedule | Exchange participants |
| Open an eligible dispute | Exchange participant |
| Confirm completion | Exchange participants |
| Resolve overdue confirmation | Authorized moderator |
| Recover a failed exchange | Authorized moderator, with both parties' agreement |

## 5. Critical Database and Business Rules

1. Reject self-exchange: requester and recipient must be different users.
2. Revalidate both users and both items at acceptance time.
3. Protect/lock the relevant item records while checking availability.
4. Reserve both items and create the exchange in one database transaction.
5. Preserve final agreed terms on the exchange record.
6. Handle conflicting requests according to policy.
7. If any database operation fails, roll back the entire transaction.
8. Make retries idempotent so duplicate requests do not create duplicate exchanges.
9. A notification failure must not undo a successfully committed exchange.
10. A client must not be allowed to set arbitrary status values.
11. Enforce one active reservation per item at the database level, not only in application code.
12. Preserve all status changes, confirmations, cancellation requests, dispute decisions, and reservation extensions in event history.

## 6. Implementation Notes for the Team

- Store deadlines as timestamps (`TIMESTAMPTZ`), not as hard-coded client-side timers.
- Use a background job/worker to detect 14-day deadlines and send reminders or create overdue-review events.
- Store the first confirmation timestamp separately for each participant.
- Make deadline processing idempotent; a scheduled job running twice must not create duplicate disputes or events.
- Perform reservation release/reinstatement and state changes in transactions.
- Keep `CANCELLED` and `COMPLETED` terminal. Do not delete exchange history.
- The 14-day reservation deadline and 14-day second-confirmation deadline are separate clocks with separate start timestamps.

## 7. Decision Summary

| Policy | Final decision |
|---|---|
| Cancellation after acceptance, before handover | Either participant may initiate; mutual approval or moderator resolution is required |
| Dispute resolved in favor of continuing | Return to `SCHEDULING` with both parties' agreement and moderator authorization |
| Reservation duration | 14 days from successful reservation; overdue exchanges go to review, and reservations are not silently released |
| Only one participant confirms completion | Give the second participant 14 days; then move to `DISPUTED`, not automatically to `COMPLETED` |
| Can `FAILED` return to scheduling? | Yes, with moderator authorization, both parties' agreement, and fresh availability checks |

**Documentation note:** The original lifecycle states follow SmartSwap SRS v2.0. The additional cancellation approval, 14-day deadline handling, dispute recovery, and `FAILED` recovery rules are policy recommendations adopted here to make the workflow implementable and safer. The team should record these decisions in the SRS/change log before treating them as approved requirements.
