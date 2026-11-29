BEGIN;

-- ==========================================
-- 1. FINANCIAL ACCOUNTS
-- ==========================================

CREATE TABLE IF NOT EXISTS public.financial_accounts (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL DEFAULT auth.uid()
        REFERENCES auth.users(id) ON DELETE CASCADE,
    name text NOT NULL,
    account_type text NOT NULL CHECK (
        account_type IN (
            'cash',
            'bank',
            'wallet',
            'credit_card'
        )
    ),
    opening_balance numeric(16,2) NOT NULL DEFAULT 0,
    currency text NOT NULL DEFAULT 'INR',
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(),

    UNIQUE (id, user_id)
);

-- ==========================================
-- 2. CATEGORIES
-- ==========================================

CREATE TABLE IF NOT EXISTS public.categories (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL DEFAULT auth.uid()
        REFERENCES auth.users(id) ON DELETE CASCADE,
    name text NOT NULL,
    category_type text NOT NULL CHECK (
        category_type IN ('income', 'expense')
    ),
    icon text,
    color text,
    created_at timestamptz NOT NULL DEFAULT now(),

    UNIQUE (user_id, name, category_type),
    UNIQUE (id, user_id)
);

-- ==========================================
-- 3. DAILY TRANSACTIONS
-- ==========================================

CREATE TABLE IF NOT EXISTS public.transactions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL DEFAULT auth.uid()
        REFERENCES auth.users(id) ON DELETE CASCADE,

    account_id uuid NOT NULL,
    destination_account_id uuid,
    category_id uuid,

    transaction_type text NOT NULL CHECK (
        transaction_type IN (
            'income',
            'expense',
            'transfer'
        )
    ),

    amount numeric(16,2) NOT NULL CHECK (amount > 0),

    payment_method text NOT NULL DEFAULT 'cash'
        CHECK (
            payment_method IN (
                'cash',
                'upi',
                'credit_card',
                'debit_card',
                'bank_transfer',
                'other'
            )
        ),

    transaction_date date NOT NULL DEFAULT
        ((now() AT TIME ZONE 'Asia/Kolkata')::date),

    note text,
    import_source text,
    external_id text,
    created_at timestamptz NOT NULL DEFAULT now(),

    UNIQUE (id, user_id),
    UNIQUE (user_id, import_source, external_id),

    FOREIGN KEY (account_id, user_id)
        REFERENCES public.financial_accounts(id, user_id),

    FOREIGN KEY (destination_account_id, user_id)
        REFERENCES public.financial_accounts(id, user_id),

    FOREIGN KEY (category_id, user_id)
        REFERENCES public.categories(id, user_id),

    CHECK (
        (
            transaction_type = 'transfer'
            AND destination_account_id IS NOT NULL
            AND destination_account_id <> account_id
            AND category_id IS NULL
        )
        OR
        (
            transaction_type IN ('income', 'expense')
            AND destination_account_id IS NULL
        )
    )
);

-- ==========================================
-- 4. MONTHLY BUDGETS
-- ==========================================

CREATE TABLE IF NOT EXISTS public.budgets (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL DEFAULT auth.uid()
        REFERENCES auth.users(id) ON DELETE CASCADE,

    category_id uuid NOT NULL,
    budget_month date NOT NULL,
    amount numeric(16,2) NOT NULL CHECK (amount > 0),
    created_at timestamptz NOT NULL DEFAULT now(),

    FOREIGN KEY (category_id, user_id)
        REFERENCES public.categories(id, user_id),

    CHECK (extract(day FROM budget_month) = 1),

    UNIQUE (user_id, category_id, budget_month)
);

-- ==========================================
-- 5. TRANSACTION SPLITS
-- ==========================================

CREATE TABLE IF NOT EXISTS public.transaction_splits (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL DEFAULT auth.uid()
        REFERENCES auth.users(id) ON DELETE CASCADE,

    transaction_id uuid NOT NULL,
    category_id uuid NOT NULL,
    amount numeric(16,2) NOT NULL CHECK (amount > 0),

    FOREIGN KEY (transaction_id, user_id)
        REFERENCES public.transactions(id, user_id)
        ON DELETE CASCADE,

    FOREIGN KEY (category_id, user_id)
        REFERENCES public.categories(id, user_id)
);

-- ==========================================
-- 6. DATABASE INDEXES
-- ==========================================

CREATE INDEX IF NOT EXISTS transactions_user_date_idx
    ON public.transactions(user_id, transaction_date DESC);

CREATE INDEX IF NOT EXISTS transactions_account_idx
    ON public.transactions(account_id);

CREATE INDEX IF NOT EXISTS transactions_category_idx
    ON public.transactions(category_id);

CREATE INDEX IF NOT EXISTS transactions_destination_idx
    ON public.transactions(destination_account_id);

CREATE INDEX IF NOT EXISTS transaction_splits_transaction_idx
    ON public.transaction_splits(transaction_id);

-- ==========================================
-- 7. ROW LEVEL SECURITY
-- ==========================================

DO $$
DECLARE
    table_name text;
BEGIN
    FOREACH table_name IN ARRAY ARRAY[
        'financial_accounts',
        'categories',
        'transactions',
        'budgets',
        'transaction_splits'
    ]
    LOOP
        EXECUTE format(
            'ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY',
            table_name
        );

        EXECUTE format(
            'REVOKE ALL ON public.%I FROM anon',
            table_name
        );

        EXECUTE format(
            'GRANT SELECT, INSERT, UPDATE, DELETE
             ON public.%I TO authenticated',
            table_name
        );

        EXECUTE format(
            'DROP POLICY IF EXISTS wealth_owner_access
             ON public.%I',
            table_name
        );

        EXECUTE format(
            'CREATE POLICY wealth_owner_access
             ON public.%I
             FOR ALL TO authenticated
             USING ((SELECT auth.uid()) = user_id)
             WITH CHECK ((SELECT auth.uid()) = user_id)',
            table_name
        );
    END LOOP;
END $$;

COMMIT;

-- ==========================================
-- 8. REFRESH SUPABASE SCHEMA CACHE
-- ==========================================

NOTIFY pgrst, 'reload schema';
