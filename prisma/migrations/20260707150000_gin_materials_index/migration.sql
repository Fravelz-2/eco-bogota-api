-- GIN index for array material filters on recycling points
CREATE INDEX IF NOT EXISTS "RecyclingPoint_materials_gin_idx"
ON "RecyclingPoint" USING GIN ("materials");

CREATE INDEX IF NOT EXISTS "RecyclerProfile_materials_gin_idx"
ON "RecyclerProfile" USING GIN ("materials");
