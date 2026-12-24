# Liwach (ልዋጭ) Database Design

PostgreSQL and Drizzle ORM schema in `server/src/database/schema/`.
The database contains **51 tables**.

ERD: [View LIWACH ERD on dbdiagram.io](https://dbdiagram.io/e/6b2b643deefe4682a5c12b33/6b2b646f555b7e498761f307).

The DBML source is available in `docs/erd.dbml`.
After schema changes, regenerate and review the ERD using `npm run db:dbml`.

## 1. Modules and owners

| Module             | File           | Owner   | Tables                                                                                                                                                                        |
| ------------------ | -------------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Identity           | `identity.js`  | Seid    | users, profiles, roles, permissions, role_permissions, user_roles, sessions, auth_tokens, mfa_secrets, security_events, deletion_requests                                     |
| Catalog            | `catalog.js`   | Amir    | categories, category_attributes, items, item_images, item_status_history, favorites, wishlists, wishlist_items, user_prefs, pref_categories, category_follows, saved_searches |
| Exchange           | `exchange.js`  | Musa    | swap_requests, swap_request_events, exchanges, exchange_items, exchange_confirmations, exchange_events, reservations, idempotency_keys                                        |
| Messaging          | `messaging.js` | Musa    | conversations, conversation_members, messages                                                                                                                                 |
| Notifications      | `notify.js`    | Sebonsa | notifications, notification_prefs                                                                                                                                             |
| Trust and disputes | `trust.js`     | Sebonsa | blocks, reports, report_evidence, moderation_actions, reviews, disputes, dispute_events, dispute_evidence, appeals                                                            |
| Support and admin  | `support.js`   | Ibrahim | support_tickets, support_messages, help_articles, announcements, settings, audit_logs                                                                                         |

Shared: `_h.js` (column helpers), `enums.js` (all enums).

## 2. Main relationships

- A user has one profile, many roles, many sessions, many items.
- A category has many subcategories (self reference) and many items.
- An item has many images and a status history.
- A swap request links two users and two items. One accepted swap becomes one exchange (`exchanges.swap_id` is unique).
- An exchange has items, confirmations, events, reservations, reviews, and possibly disputes.
- A conversation belongs to a swap or an exchange and has many messages.
- A report targets exactly one user, item or message.

## 3. Constraints that protect the data

| Rule                                                                 | How                                      |
| -------------------------------------------------------------------- | ---------------------------------------- |
| Email, username and phone are unique, email and username ignore case | unique indexes on `lower(...)`           |
| A user needs an email or a phone                                     | `users_contact_ck`                       |
| Only valid statuses                                                  | PostgreSQL enums                         |
| Max value is not below min value                                     | `items_value_ck`                         |
| Nobody swaps with themselves                                         | `swaps_diff_ck`                          |
| An item has at most one active reservation                           | partial unique index `res_one_active_uq` |
| One swap becomes one exchange                                        | `exchanges.swap_id` unique               |
| One review per person per exchange, rating 1 to 5                    | `reviews_once_uq`, `reviews_rating_ck`   |
| A report has exactly one target                                      | `reports_one_target_ck`                  |
| A retried message is not duplicated                                  | unique `(sender_id, client_id)`          |
| An item that is in use cannot be deleted                             | foreign keys default to `RESTRICT`       |

## 4. Normalization

- **1NF:** one value per column. Lists such as images, favorites, wishlist items and role links are separate tables.
- **2NF:** in link tables (for example `role_permissions`, `favorites`) every column depends on the whole composite key.
- **3NF:** nothing is stored that can be derived. A user's rating is computed from `reviews`. An exchange's participants come from its swap. A role's permissions are not copied onto users.
- **Deliberate exceptions:**
  - `items.attributes` and `profiles.privacy` are JSONB, because their fields vary by category or setting.
  - `user_prefs.conditions` and `cities` are arrays, because they are small and only read together.
  - `notifications.ref_type/ref_id` is a loose reference, because a notification can point to many kinds of record and is short-lived.

## 5. Design decisions

1. **UUID keys** for public records, so IDs cannot be guessed or counted. Small lookup tables (roles, permissions) use small integers.
2. **Enums, not free text**, for statuses, so a typo is rejected by the database.
3. **History tables** (`item_status_history`, `swap_request_events`, `exchange_events`, `dispute_events`, `audit_logs`) are append-only. The current state lives on the main row, the story lives in the history.
4. **Reservations are their own table** with a partial unique index, so two exchanges can never lock the same item, even under simultaneous requests.
5. **Idempotency keys** make retried critical actions (accept, confirm, cancel) safe.
6. **Files are stored outside the database.** Tables hold only a storage `key`.
7. **Sessions in the database** (hashed token) so they can be listed and revoked.
8. **Passwords, codes and MFA secrets** are stored hashed or encrypted, never in plain text.
9. **Nothing important is cascade-deleted.** Users are deactivated, not deleted. Only owned detail rows (images, favorites, messages of a deleted conversation) cascade.
10. **Case-insensitive uniqueness** uses `lower()` indexes instead of the `citext` extension, so no extension is needed.

## 6. Team workflow

1. Edit **only your own** schema file.
2. Open a pull request.
3. After merge, **only Seid** runs `npm run db:gen` and commits the new SQL in `server/drizzle/`. Two people generating at once breaks the migration history.
4. Everyone runs `npm run db:migrate`.
5. Seid reruns `npm run db:dbml` and commits `docs/erd.dbml`.
6. Never edit a migration that is merged.

Commands: `db:gen`, `db:migrate`, `db:seed`, `db:dbml`.
