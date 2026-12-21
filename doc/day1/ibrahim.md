
# Ibrahim – Day 1 Database Design

**Project:** Liwach (ልዋጭ)  
**Week:** Week 2 – Database Design  
**Role:** Messages, Notifications, Reviews, Reports, Disputes, Support, and Audit

## 1. Notifications

### Table: `notifications`

Stores notifications sent to users about activities related to their accounts.

| Column | Type | Required? | Links to |
|---|---|---|---|
| id | UUID | Yes | Primary key |
| user_id | UUID | Yes | users.id |
| type | VARCHAR(100) | Yes | — |
| ref_id | UUID | No | Referenced object ID |
| read_at | TIMESTAMPTZ | No | — |
| created_at | TIMESTAMPTZ | Yes | — |

**Read permission:** Only the notification recipient can read their notifications.

## 2. Reports and Moderation

### Table: `blocks`

Stores users who have blocked other users.

| Column | Type | Required? | Links to |
|---|---|---|---|
| id | UUID | Yes | Primary key |
| blocker_id | UUID | Yes | users.id |
| blocked_id | UUID | Yes | users.id |
| created_at | TIMESTAMPTZ | Yes | — |

**Read permission:** The user who created the block can view their block list. Authorized administrators may access it for safety purposes.

### Table: `reports`

Stores reports submitted by users about inappropriate users or content.

| Column | Type | Required? | Links to |
|---|---|---|---|
| id | UUID | Yes | Primary key |
| reporter_id | UUID | Yes | users.id |
| reported_user_id | UUID | No | users.id |
| item_id | UUID | No | items.id |
| reason | VARCHAR(100) | Yes | — |
| description | TEXT | No | — |
| status | VARCHAR(30) | Yes | — |
| created_at | TIMESTAMPTZ | Yes | — |

**Read permission:** The reporter can view their submitted reports. Authorized moderators and administrators can view reports for moderation.

### Table: `moderation_cases`

Stores cases created for investigating reports.

| Column | Type | Required? | Links to |
|---|---|---|---|
| id | UUID | Yes | Primary key |
| report_id | UUID | Yes | reports.id |
| assigned_to | UUID | No | users.id |
| status | VARCHAR(30) | Yes | — |
| resolution | TEXT | No | — |
| created_at | TIMESTAMPTZ | Yes | — |
| updated_at | TIMESTAMPTZ | Yes | — |

**Read permission:** Only authorized moderators and administrators can access moderation cases.

### Table: `audit_logs`

Records important activities performed by users and administrators for accountability and security.

| Column | Type | Required? | Links to |
|---|---|---|---|
| id | UUID | Yes | Primary key |
| user_id | UUID | No | users.id |
| action | VARCHAR(100) | Yes | — |
| entity_type | VARCHAR(100) | Yes | — |
| entity_id | UUID | No | Referenced object ID |
| details | JSONB | No | — |
| ip_address | VARCHAR(45) | No | — |
| created_at | TIMESTAMPTZ | Yes | — |

**Read permission:** Only authorized administrators and security personnel can read audit logs.

## 3. Messaging

### Table: `conversations`

Stores conversations between users.

| Column | Type | Required? | Links to |
|---|---|---|---|
| id | UUID | Yes | Primary key |
| exchange_id | UUID | No | exchanges.id |
| created_at | TIMESTAMPTZ | Yes | — |
| updated_at | TIMESTAMPTZ | Yes | — |

**Read permission:** Only members of the conversation can access it.

### Table: `conversation_members`

Connects users to conversations and identifies conversation participants.

| Column | Type | Required? | Links to |
|---|---|---|---|
| id | UUID | Yes | Primary key |
| conversation_id | UUID | Yes | conversations.id |
| user_id | UUID | Yes | users.id |
| joined_at | TIMESTAMPTZ | Yes | — |
| last_read_at | TIMESTAMPTZ | No | — |

**Read permission:** Only members of the corresponding conversation can view its membership information.

### Table: `messages`

Stores messages exchanged between conversation members.

| Column | Type | Required? | Links to |
|---|---|---|---|
| id | UUID | Yes | Primary key |
| conversation_id | UUID | Yes | conversations.id |
| sender_id | UUID | Yes | users.id |
| content | TEXT | Yes | — |
| created_at | TIMESTAMPTZ | Yes | — |
| edited_at | TIMESTAMPTZ | No | — |
| deleted_at | TIMESTAMPTZ | No | — |

**Read permission:** Only conversation members can read messages. Only the sender can edit or delete their own messages, subject to system rules.

## 4. Reviews

### Table: `reviews`

Stores feedback given by users after completing an exchange.

| Column | Type | Required? | Links to |
|---|---|---|---|
| id | UUID | Yes | Primary key |
| exchange_id | UUID | Yes | exchanges.id |
| reviewer_id | UUID | Yes | users.id |
| reviewed_user_id | UUID | Yes | users.id |
| rating | SMALLINT | Yes | — |
| comment | TEXT | No | — |
| created_at | TIMESTAMPTZ | Yes | — |
| updated_at | TIMESTAMPTZ | Yes | — |

**Read permission:** Publicly visible reviews can be read by users. Only authorized administrators can access restricted moderation information.

**Important constraint:** A user can submit only one review per exchange.

## 5. Disputes

### Table: `disputes`

Stores problems or disagreements related to exchanges.

| Column | Type | Required? | Links to |
|---|---|---|---|
| id | UUID | Yes | Primary key |
| exchange_id | UUID | Yes | exchanges.id |
| opened_by | UUID | Yes | users.id |
| reason | VARCHAR(100) | Yes | — |
| description | TEXT | Yes | — |
| status | VARCHAR(30) | Yes | — |
| resolved_by | UUID | No | users.id |
| resolution | TEXT | No | — |
| created_at | TIMESTAMPTZ | Yes | — |
| updated_at | TIMESTAMPTZ | Yes | — |

**Read permission:** Only users involved in the exchange and authorized moderators can read disputes.

### Table: `dispute_events`

Stores the history of changes made to a dispute.

| Column | Type | Required? | Links to |
|---|---|---|---|
| id | UUID | Yes | Primary key |
| dispute_id | UUID | Yes | disputes.id |
| actor_id | UUID | No | users.id |
| event_type | VARCHAR(100) | Yes | — |
| description | TEXT | No | — |
| created_at | TIMESTAMPTZ | Yes | — |

**Read permission:** Involved exchange participants and authorized moderators can read dispute events.

## 6. Support

### Table: `support_tickets`

Stores support requests submitted by users.

| Column | Type | Required? | Links to |
|---|---|---|---|
| id | UUID | Yes | Primary key |
| user_id | UUID | Yes | users.id |
| subject | VARCHAR(255) | Yes | — |
| description | TEXT | Yes | — |
| status | VARCHAR(30) | Yes | — |
| priority | VARCHAR(20) | Yes | — |
| assigned_to | UUID | No | users.id |
| created_at | TIMESTAMPTZ | Yes | — |
| updated_at | TIMESTAMPTZ | Yes | — |

**Read permission:** The ticket owner and authorized support staff can read support tickets.

### Table: `support_messages`

Stores messages exchanged between users and support staff within a support ticket.

| Column | Type | Required? | Links to |
|---|---|---|---|
| id | UUID | Yes | Primary key |
| ticket_id | UUID | Yes | support_tickets.id |
| sender_id | UUID | Yes | users.id |
| message | TEXT | Yes | — |
| created_at | TIMESTAMPTZ | Yes | — |

**Read permission:** Only the ticket owner and authorized support staff can read support messages.

## 7. General Database Design Rules

1. All primary keys use UUID.
2. All user-related foreign keys reference `users.id`.
3. All timestamps use TIMESTAMPTZ.
4. Table names use plural snake_case.
5. Required fields use NOT NULL.
6. Foreign keys maintain referential integrity.
7. Status fields should use VARCHAR with CHECK constraints.
8. Created timestamps should default to NOW().
9. Sensitive information must only be accessible to authorized users.
10. Important user and administrative actions should be recorded in audit_logs.

## 8. Dependencies on Other Team Members

| Team member | Required table or column | My tables |
|---|---|---|
| Seid | users.id | All user-related tables |
| Amir | items.id, items.owner_id | reports |
| Musa | exchanges.id | conversations, reviews, disputes |
| Musa | swap_requests.id | Future messaging integration if needed |

## 9. Day 1 Completion

- [ ] Database columns documented for all assigned tables.
- [ ] Primary keys and foreign-key relationships identified.
- [ ] Every user-related foreign key references users.id.
- [ ] Read permissions documented.
- [ ] Dependencies with Amir and Musa identified.
- [ ] Document committed and pushed for review.
