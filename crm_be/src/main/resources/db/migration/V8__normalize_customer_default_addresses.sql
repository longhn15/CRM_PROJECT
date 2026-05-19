UPDATE customer_addresses ca
JOIN (
    SELECT id,
           ROW_NUMBER() OVER (
               PARTITION BY customer_id
               ORDER BY COALESCE(is_default, 0) DESC, COALESCE(updated_at, created_at) DESC, id ASC
           ) AS rn
    FROM customer_addresses
) ranked ON ranked.id = ca.id
SET ca.is_default = CASE WHEN ranked.rn = 1 THEN 1 ELSE 0 END;
