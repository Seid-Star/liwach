# Database Conventions

This document records the database rules and migration conventions for the Liwach project.

## 1. Migration Rules

- All database migration files must be stored in `server/src/database/migrations/`.
- Migration filenames must use their assigned numeric prefixes followed by descriptive names.
- Use only the migration numbers assigned to your task.
- Never edit migrations `001_users.sql` or `002_access.sql`.
- Avoid table-name clashes with tables assigned to other team members.
- Migrations must work on a fresh database.
- Run `npm run migrate` against a fresh database before submitting a pull request.

## 2. Migration Number Assignments

| Migration                 | Owner / Purpose              |
| ------------------------- | ---------------------------- |
| `001_users.sql`           | Seid — users and profiles    |
| `002_access.sql`          | Seid — roles and permissions |
| `010_categories.sql`      | Amir — categories            |
| `011_items.sql`           | Amir — items                 |
| `020_swaps.sql (planned)` | Musa — swaps                 |
| `030_notifications.sql`   | Ibrahim — notifications      |

## 3. Database Naming and Column Rules

- Use the existing project database naming conventions.
- User references must use `user_id UUID REFERENCES users(id)`.
- Status columns must use `VARCHAR` with an appropriate `CHECK` constraint.
- Timestamp columns must use `TIMESTAMPTZ DEFAULT now()`.

## 4. Git and Pull Request Rules

- Each team member must work on their assigned branch.
- Day 2 branch format: `week2/yourname-day2`.
- Do not modify another team member's assigned files or migrations.
- Submit pull requests by 6:00 PM.
- Target merge completion by 8:00 PM.
- Confirm migrations run successfully before submitting a pull request.

## 5. Migration Execution

From the `server` directory, run:

```bash
npm run migrate
```

The migration runner should apply pending migrations in their numeric order. Verify that migrations succeed on a fresh database before submitting your work.
