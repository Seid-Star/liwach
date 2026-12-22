CREATE TABLE roles (
  id SMALLINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  name VARCHAR(30) NOT NULL UNIQUE,
  descr VARCHAR(200)
);

CREATE TABLE permissions (
  id SMALLINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  code VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE role_permissions (
  role_id SMALLINT NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  perm_id SMALLINT NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
  PRIMARY KEY (role_id, perm_id)
);

CREATE TABLE user_roles (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role_id SMALLINT NOT NULL REFERENCES roles(id),
  granted_by UUID REFERENCES users(id) ON DELETE SET NULL,
  granted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, role_id)
);
CREATE INDEX user_roles_role_idx ON user_roles(role_id);

INSERT INTO roles(name, descr) VALUES
  ('user', 'Registered user'),
  ('moderator', 'Reviews reports, listings and disputes'),
  ('support', 'Handles support tickets'),
  ('admin', 'Manages the platform'),
  ('superadmin', 'Manages roles, security and system settings');

INSERT INTO permissions(code) VALUES
  ('users.manage'), ('listings.moderate'), ('reports.review'),
  ('disputes.manage'), ('tickets.manage'), ('categories.manage'),
  ('announcements.manage'), ('analytics.view'), ('audit.view'),
  ('settings.manage'), ('roles.manage'), ('security.manage');

INSERT INTO role_permissions(role_id, perm_id)
SELECT r.id, p.id
FROM (VALUES
  ('moderator', 'listings.moderate'), ('moderator', 'reports.review'),
  ('moderator', 'disputes.manage'), ('support', 'tickets.manage')
) v(r, p)
JOIN roles r ON r.name = v.r
JOIN permissions p ON p.code = v.p;

INSERT INTO role_permissions(role_id, perm_id)
SELECT r.id, p.id FROM roles r CROSS JOIN permissions p
WHERE r.name = 'superadmin'
   OR (r.name = 'admin' AND p.code NOT IN ('roles.manage', 'security.manage'));