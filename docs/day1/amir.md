# Amir's Day 1 Database Design
## Liwach (ልዋጭ) – Week 2

This document defines the proposed database columns for the five tables assigned to Amir.

## 1. Categories

| Column | Type | Required? | Links to |
|---|---|---|---|
| id | UUID | Yes | — |
| parent_id | UUID | No | categories.id |
| name | VARCHAR(100) | Yes | — |
| description | TEXT | Yes | — |
| status | VARCHAR(20) | No | — |
| sort_order | INTEGER | No | — |

## 2. Items

| Column | Type | Required? | Links to |
|---|---|---|---|
| id | UUID | Yes | — |
| owner_id | UUID | Yes | users.id |
| category_id | UUID | Yes | categories.id |
| title | VARCHAR(150) | Yes | — |
| description | TEXT | Yes | — |
| condition | VARCHAR(50) | Yes | — |
| city | VARCHAR(100) | Yes | — |
| wants | TEXT | Yes | — |
| status | VARCHAR(30) | Yes | — |
| expires_at | TIMESTAMP | No | — |

Allowed item statuses:

- DRAFT
- PENDING_MODERATION
- ACTIVE
- RESERVED
- UNAVAILABLE
- EXCHANGED
- REJECTED
- REMOVED
- ARCHIVED

## 3. Item Images

All columns are required.

| Column | Type | Required? | Links to |
|---|---|---|---|
| id | UUID | Yes | — |
| item_id | UUID | Yes | items.id |
| storage_key | VARCHAR(255) | Yes | — |
| display_order | INTEGER | Yes | — |
| file_name | VARCHAR(255) | Yes | — |
| mime_type | VARCHAR(100) | Yes | — |
| file_size | BIGINT | Yes | — |
| created_at | TIMESTAMP | Yes | — |

Note: Actual image files are stored outside PostgreSQL. The database stores their references and metadata.

## 4. Favorites

Stores items that users mark as favorites.

| Column | Type | Required? | Links to |
|---|---|---|---|
| id | UUID | Yes | — |
| user_id | UUID | Yes | users.id |
| item_id | UUID | Yes | items.id |
| created_at | TIMESTAMP | Yes | — |

Constraint:

- UNIQUE (user_id, item_id) prevents a user from favoriting the same item more than once.

## 5. Wishlists

A single table stores all users' saved wishlist items. No separate wishlist_items table is used.

| Column | Type | Required? | Links to |
|---|---|---|---|
| id | UUID | Yes | — |
| user_id | UUID | Yes | users.id |
| item_id | UUID | Yes | items.id |
| created_at | TIMESTAMP | Yes | — |

Constraint:

- UNIQUE (user_id, item_id) prevents a user from saving the same item more than once.

---

## Additional Design Notes

1. All primary IDs use UUID to match the team's users table.
2. items.owner_id references users.id.
3. items.category_id references categories.id.
4. item_images.item_id references items.id.
5. favorites.user_id and wishlists.user_id reference users.id.
6. favorites.item_id and wishlists.item_id reference items.id.
7. categories.parent_id references categories.id.
8. The actual image files are stored outside the database.

