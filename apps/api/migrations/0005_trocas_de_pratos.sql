CREATE TABLE swaps (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_id INTEGER NOT NULL REFERENCES profiles(id),
  scope TEXT NOT NULL,
  key TEXT NOT NULL,
  meal TEXT NOT NULL,
  name TEXT NOT NULL,
  kcal INTEGER NOT NULL
);
CREATE UNIQUE INDEX swaps_profile_slot ON swaps (profile_id, scope, key, meal);
