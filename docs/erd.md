
# SmartSwap Database ERD

## Overview

This document contains the initial Entity Relationship Diagram
for the SmartSwap second-hand item swapping platform.

The schema is provisional and will be refined as the team
finalizes the database design.

## ER Diagram

```mermaid
erDiagram
    USERS ||--|| PROFILES : has
    ROLES ||--o{ USERS : assigns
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
        int role_id PK
        string role_name
    }

    USERS {
        int user_id PK
        int role_id FK
        string full_name
        string email
        string password_hash
        string phone
        string status
        datetime created_at
    }

    PROFILES {
        int profile_id PK
        int user_id FK
        string profile_image
        string location
        string bio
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
