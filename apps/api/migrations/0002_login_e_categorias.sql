ALTER TABLE profiles ADD COLUMN email TEXT;
ALTER TABLE profiles ADD COLUMN age INTEGER;
ALTER TABLE profiles ADD COLUMN height_cm INTEGER;
ALTER TABLE profiles ADD COLUMN target_kg REAL;
ALTER TABLE profiles ADD COLUMN activity TEXT;
ALTER TABLE profiles ADD COLUMN avatar TEXT NOT NULL DEFAULT 'ele';
CREATE UNIQUE INDEX profiles_email ON profiles (email);

-- cada conta passa a criar o próprio perfil no primeiro login
DELETE FROM profiles
 WHERE email IS NULL
   AND id NOT IN (SELECT profile_id FROM entries)
   AND id NOT IN (SELECT profile_id FROM weights);

ALTER TABLE recipes ADD COLUMN category TEXT NOT NULL DEFAULT 'Pratos';
UPDATE recipes SET category = 'Patês' WHERE name LIKE 'Patê%';
UPDATE recipes SET category = 'Molhos' WHERE name LIKE 'Molho%';
UPDATE recipes SET category = 'Doces' WHERE name LIKE 'Aveia%';
UPDATE recipes SET category = 'Lanches' WHERE name LIKE 'Pastel%' OR name LIKE 'Bolinha%';
