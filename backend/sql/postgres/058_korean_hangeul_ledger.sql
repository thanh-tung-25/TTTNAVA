-- Allow legacy Hangeul quiz rewards to keep their own ledger source.
ALTER TABLE diamond_ledger DROP CONSTRAINT IF EXISTS diamond_ledger_ref_type_check;
ALTER TABLE diamond_ledger ADD CONSTRAINT diamond_ledger_ref_type_check
 CHECK(ref_type IN ('practice','exam','challenge','chinese','korean','korean_hangeul','quest','store'));
