-- Allow legacy Hangeul quiz rewards to keep their own ledger source.
ALTER TABLE diamond_ledger
 MODIFY ref_type ENUM('practice','exam','challenge','chinese','korean','korean_hangeul','quest','store') NOT NULL;
