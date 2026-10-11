-- Local development data only. The timestamps follow the JST day boundary used by the API.
WITH RECURSIVE slots(step) AS (
  SELECT 0
  UNION ALL
  SELECT step + 1 FROM slots WHERE step < 359
), samples AS (
  SELECT
    step,
    strftime(
      '%Y-%m-%dT%H:%M:%fZ',
      'now', '+9 hours', 'start of day', '-9 hours',
      '-' || (step * 6) || ' hours'
    ) AS received_at
  FROM slots
)
INSERT INTO readings (temperature, humidity, co2_ppm, received_at)
SELECT
  ROUND(18 + (step % 28) * 0.15 + ((step / 4) % 7) * 0.3, 1),
  40 + (step * 7) % 31,
  500 + (step * 13) % 45 * 10,
  received_at
FROM samples
WHERE NOT EXISTS (
  SELECT 1 FROM readings WHERE readings.received_at = samples.received_at
);
