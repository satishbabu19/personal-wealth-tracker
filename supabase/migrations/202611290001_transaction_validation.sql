BEGIN;

CREATE OR REPLACE FUNCTION public.validate_money_transaction()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
    IF NEW.transaction_type IN ('income', 'expense')
       AND NEW.category_id IS NOT NULL THEN

        IF NOT EXISTS (
            SELECT 1
            FROM public.categories
            WHERE id = NEW.category_id
              AND user_id = NEW.user_id
              AND category_type = NEW.transaction_type
        ) THEN
            RAISE EXCEPTION
                'Category must match the transaction type';
        END IF;

    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS validate_money_transaction_trigger
ON public.transactions;

CREATE TRIGGER validate_money_transaction_trigger
BEFORE INSERT OR UPDATE
ON public.transactions
FOR EACH ROW
EXECUTE FUNCTION public.validate_money_transaction();

COMMIT;

NOTIFY pgrst, 'reload schema';
