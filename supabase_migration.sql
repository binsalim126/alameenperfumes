-- ==============================================================================
-- AL-AMEEN PERFUMES: FORMULATION TYPE DATABASE REARRANGEMENT & MIGRATION
-- Run this in Supabase Dashboard -> SQL Editor -> New Query -> Run
-- ==============================================================================

-- 1. Add dedicated formulation_type column to products table if not present
ALTER TABLE products ADD COLUMN IF NOT EXISTS formulation_type TEXT DEFAULT 'attar';

-- 2. Index for high-performance formulation filtering in shop & admin catalog
CREATE INDEX IF NOT EXISTS idx_products_formulation_type ON products(formulation_type);

-- 3. Populate formulation_type from existing notes JSON if already set
UPDATE products 
SET formulation_type = notes->>'formulation_type'
WHERE notes->>'formulation_type' IN ('attar', 'spray', 'custom');

-- 4. Identify and update Spray / Eau de Parfum products
UPDATE products
SET formulation_type = 'spray'
WHERE formulation_type IS NULL 
   OR formulation_type = '' 
   OR formulation_type = 'attar' AND (
     LOWER(COALESCE(type, '')) LIKE '%spray%' OR
     LOWER(COALESCE(type, '')) LIKE '%eau de parfum%' OR
     LOWER(COALESCE(type, '')) LIKE '%edp%' OR
     LOWER(COALESCE(category, '')) LIKE '%spray%' OR
     LOWER(COALESCE(name, '')) LIKE '%spray%' OR
     LOWER(COALESCE(name, '')) LIKE '%spry%' OR
     (LOWER(COALESCE(name, '')) LIKE '%perfume%' AND LOWER(COALESCE(name, '')) NOT LIKE '%athar%')
   );

-- 5. Identify and update Custom / Bakhoor Pieces products
UPDATE products
SET formulation_type = 'custom'
WHERE (formulation_type IS NULL OR formulation_type = '' OR formulation_type = 'attar') AND (
     LOWER(COALESCE(type, '')) LIKE '%custom%' OR
     LOWER(COALESCE(type, '')) LIKE '%bakhoor%' OR
     LOWER(COALESCE(type, '')) LIKE '%incense%' OR
     LOWER(COALESCE(type, '')) LIKE '%piece%' OR
     LOWER(COALESCE(category, '')) LIKE '%bakhoor%' OR
     LOWER(COALESCE(category, '')) LIKE '%custom%' OR
     LOWER(COALESCE(name, '')) LIKE '%bakhoor%'
   );

-- 6. Default all other products to 'attar'
UPDATE products
SET formulation_type = 'attar'
WHERE formulation_type IS NULL OR formulation_type = '';

-- 7. Standardize the display type column
UPDATE products
SET type = CASE 
  WHEN formulation_type = 'spray' THEN 'Spray / Eau de Parfum'
  WHEN formulation_type = 'custom' THEN 'Custom / Bakhoor Pieces'
  ELSE 'Attar / Concentrated Oil'
END;

-- 8. Synchronize formulation_type inside the notes JSON object for 100% fail-safe compatibility
UPDATE products
SET notes = jsonb_set(
  COALESCE(notes::jsonb, '{}'::jsonb),
  '{formulation_type}',
  to_jsonb(formulation_type)
);

-- 9. Verification Query
SELECT id, name, category, type, formulation_type, notes->>'formulation_type' AS notes_formulation_type
FROM products
ORDER BY formulation_type, name;
