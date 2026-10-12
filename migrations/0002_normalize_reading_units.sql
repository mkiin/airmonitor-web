-- Older sensor payloads stored temperature and humidity in thousandths.
-- This predicate is safe to reapply: normalized ambient readings stay below it.
UPDATE readings
SET temperature = temperature / 1000.0,
    humidity = humidity / 1000.0
WHERE humidity > 100 OR ABS(temperature) > 100;
