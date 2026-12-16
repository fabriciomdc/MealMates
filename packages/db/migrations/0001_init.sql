CREATE TABLE profiles (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  daily_goal INTEGER NOT NULL DEFAULT 1800,
  email TEXT NOT NULL,
  age INTEGER,
  height_cm INTEGER,
  target_kg REAL,
  sex TEXT,
  activity TEXT,
  avatar TEXT NOT NULL DEFAULT 'ele'
);
CREATE UNIQUE INDEX profiles_email ON profiles (email);

CREATE TABLE recipes (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Pratos',
  servings INTEGER NOT NULL,
  ingredients JSONB NOT NULL,
  kcal_per_serving INTEGER NOT NULL,
  preparation TEXT,
  prep_minutes INTEGER,
  notes TEXT
);

CREATE TABLE entries (
  id SERIAL PRIMARY KEY,
  profile_id INTEGER NOT NULL REFERENCES profiles(id),
  date TEXT NOT NULL,
  meal TEXT NOT NULL,
  name TEXT NOT NULL,
  kcal INTEGER NOT NULL
);
CREATE INDEX entries_profile_date ON entries (profile_id, date);

CREATE TABLE swaps (
  id SERIAL PRIMARY KEY,
  profile_id INTEGER NOT NULL REFERENCES profiles(id),
  scope TEXT NOT NULL,
  key TEXT NOT NULL,
  meal TEXT NOT NULL,
  name TEXT NOT NULL,
  kcal INTEGER NOT NULL
);
CREATE UNIQUE INDEX swaps_profile_slot ON swaps (profile_id, scope, key, meal);

CREATE TABLE weights (
  id SERIAL PRIMARY KEY,
  profile_id INTEGER NOT NULL REFERENCES profiles(id),
  date TEXT NOT NULL,
  kg REAL NOT NULL
);
CREATE UNIQUE INDEX weights_profile_date ON weights (profile_id, date);

INSERT INTO recipes (name, category, servings, ingredients, kcal_per_serving) VALUES
  ('Patê de frango (80 g)', 'Patês', 1, '[]', 120),
  ('Patê de sardinha (60 g)', 'Patês', 1, '[]', 100),
  ('Patê de lombo (80 g)', 'Patês', 1, '[]', 140),
  ('Pastel de Rap10', 'Lanches', 5, '[]', 260),
  ('Bolinha de queijo proteica (1 un)', 'Lanches', 12, '[]', 100),
  ('Hambúrguer de frango (1 un)', 'Pratos', 6, '[]', 265),
  ('Paleta suína desfiada (150 g)', 'Pratos', 10, '[]', 220),
  ('Frango ao molho branco (150 g)', 'Pratos', 4, '[]', 231),
  ('Aveia adormecida', 'Doces', 1, '[]', 230),
  ('Farofa de cuscuz (75 g)', 'Pratos', 4, '[]', 152),
  ('Molho Supreme (15 g)', 'Molhos', 1, '[]', 20),
  ('Molho estilo KFC (15 g)', 'Molhos', 1, '[]', 25),
  ('Molho Furioso (15 g)', 'Molhos', 1, '[]', 20);
