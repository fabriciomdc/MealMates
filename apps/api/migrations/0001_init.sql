CREATE TABLE profiles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  daily_goal INTEGER NOT NULL DEFAULT 1800
);
CREATE TABLE recipes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  servings INTEGER NOT NULL,
  ingredients TEXT NOT NULL,
  kcal_per_serving INTEGER NOT NULL
);
CREATE TABLE entries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_id INTEGER NOT NULL REFERENCES profiles(id),
  date TEXT NOT NULL,
  meal TEXT NOT NULL,
  name TEXT NOT NULL,
  kcal INTEGER NOT NULL
);
CREATE INDEX entries_profile_date ON entries (profile_id, date);
CREATE TABLE weights (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_id INTEGER NOT NULL REFERENCES profiles(id),
  date TEXT NOT NULL,
  kg REAL NOT NULL
);
CREATE UNIQUE INDEX weights_profile_date ON weights (profile_id, date);

INSERT INTO profiles (name, daily_goal) VALUES ('Perfil 1', 1800), ('Perfil 2', 1800);

-- valores estimados por porção; ajuste no app
INSERT INTO recipes (name, servings, ingredients, kcal_per_serving) VALUES
  ('Patê de frango (80 g)', 1, '[]', 120),
  ('Patê de sardinha (60 g)', 1, '[]', 100),
  ('Patê de lombo (80 g)', 1, '[]', 140),
  ('Pastel de Rap10', 5, '[]', 260),
  ('Bolinha de queijo proteica (1 un)', 12, '[]', 100),
  ('Hambúrguer de frango (1 un)', 6, '[]', 265),
  ('Paleta suína desfiada (150 g)', 10, '[]', 220),
  ('Frango ao molho branco (150 g)', 4, '[]', 231),
  ('Aveia adormecida', 1, '[]', 230),
  ('Farofa de cuscuz (75 g)', 4, '[]', 152),
  ('Molho Supreme (15 g)', 1, '[]', 20),
  ('Molho estilo KFC (15 g)', 1, '[]', 25),
  ('Molho Furioso (15 g)', 1, '[]', 20);
