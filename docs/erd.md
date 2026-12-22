# SmartSwap Database ERD

This document describes the SmartSwap database structure, including user access control tables and the planned application entities.

## ER Diagram

```mermaid
erDiagram
    USERS ||--|| PROFILES : has

    USERS ||--o{ USER_ROLES : receives
    ROLES ||--o{ USER_ROLES : assigned
    USERS o|--o{ USER_ROLES : grants

    ROLES ||--o{ ROLE_PERMISSIONS : has
    PERMISSIONS ||--o{ ROLE_PERMISSIONS : includes

    USERS ||--o{ ITEMS : lists
    CATEGORIES ||--o{ ITEMS : contains
    ITEMS ||--o{ ITEM_IMAGES : has

    USERS ||--o{ WISHLISTS : owns
    ITEMS ||--o{ WISHLISTS : saved_in

    USERS ||--o{ SWAP_REQUESTS : sends
    ITEMS ||--o{ SWAP_REQUESTS : requested_for
    SWAP_REQUESTS ||--o| EXCHANGES : creates

    EXCHANGES ||--o{ RESERVATIONS : includes
    USERS ||--o{ MESSAGES : sends
    EXCHANGES ||--o{ MESSAGES : contains

    USERS ||--o{ NOTIFICATIONS : receives
    USERS ||--o{ REVIEWS : writes
    EXCHANGES ||--o{ REVIEWS : receives
    USERS ||--o{ REPORTS : submits

    ROLES {
        smallint id PK
        varchar name UK
        varchar descr
    }

    PERMISSIONS {
        smallint id PK
        varchar code UK
    }

    ROLE_PERMISSIONS {
        smallint role_id PK, FK
        smallint perm_id PK, FK
    }

    USER_ROLES {
        uuid user_id PK, FK
        smallint role_id PK, FK
        uuid granted_by FK
        timestamptz granted_at
    }

    USERS {
        uuid id PK
        citext email UK
        varchar phone UK
        citext username UK
        text pass_hash
        varchar status
        timestamptz verified_at
        timestamptz created_at
    }

    PROFILES {
        uuid user_id PK, FK
        varchar full_name
        varchar bio
        text avatar_key
        varchar city
        varchar lang
        jsonb privacy
    }

    CATEGORIES {
        int category_id PK
        string category_name
        string description
    }

    ITEMS {
        int item_id PK
        int user_id FK
        int category_id FK
        string title
        string description
        string condition
        string status
        datetime created_at
    }

    ITEM_IMAGES {
        int image_id PK
        int item_id FK
        string image_url
    }

    WISHLISTS {
        int wishlist_id PK
        int user_id FK
        int item_id FK
        datetime created_at
    }

    SWAP_REQUESTS {
        int request_id PK
        int sender_id FK
        int item_id FK
        string status
        datetime requested_at
    }

    EXCHANGES {
        int exchange_id PK
        int request_id FK
        string status
        datetime exchange_date
    }

    RESERVATIONS {
        int reservation_id PK
        int exchange_id FK
        datetime reservation_date
        string status
    }

    MESSAGES {
        int message_id PK
        int sender_id FK
        int exchange_id FK
        string message_text
        datetime sent_at
    }

    NOTIFICATIONS {
        int notification_id PK
        int user_id FK
        string message
        boolean is_read
        datetime created_at
    }

    REVIEWS {
        int review_id PK
        int user_id FK
        int exchange_id FK
        int rating
        string comment
        datetime created_at
    }

    REPORTS {
        int report_id PK
        int reporter_id FK
        string reason
        string description
        string status
        datetime created_at
    }
```

## Access Control Description

The access-control system uses four tables:

### 1. Roles

Stores the roles available in the application, such as:

- user
- moderator
- support
- admin
- superadmin

Each role has a unique ID and name.

### 2. Permissions

Stores the permission codes that define what users can do in the application.

Examples include:

- `users.manage`
- `listings.moderate`
- `reports.review`
- `tickets.manage`
- `roles.manage`
- `security.manage`

### 3. Role Permissions

Connects roles with permissions.

A role can have multiple permissions, and a permission can belong to multiple roles. The combination of `role_id` and `perm_id` forms the composite primary key.

### 4. User Roles

Connects users with their assigned roles.

A user can have multiple roles, and a role can be assigned to multiple users.

The table also records:

- `granted_by`: The user who assigned the role.
- `granted_at`: The date and time the role was granted.

The combination of `user_id` and `role_id` forms the composite primary key.

## Notes

- The `users` and `profiles` tables follow migration `001_users.sql`.
- The `roles`, `permissions`, `role_permissions`, and `user_roles` tables follow migration `002_access.sql`.
- The access-control tables use UUID references to `users(id)` and SMALLINT references to `roles(id)` and `permissions(id)`.
- The remaining application entities represent the broader planned SmartSwap database structure and may change as their respective migrations are finalized.
  string status
  datetime created_at
  }

```

```
