-- ========================================================
-- SPORTAK SUPABASE MIGRATION 20260307000003: TRIGGERS & FUNCTIONS
-- Description: Security Definer functions & automation triggers
-- ========================================================

-- --------------------------------------------------------
-- 1. AUTOMATIC PROFILE & CAPTAIN CREATION ON SIGNUP
-- --------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    user_role_val public.user_role;
    raw_role TEXT;
    user_name TEXT;
    user_phone TEXT;
BEGIN
    raw_role := LOWER(COALESCE(NEW.raw_user_meta_data->>'role', 'trainee'));
    IF raw_role = 'captain' THEN
        user_role_val := 'captain'::public.user_role;
    ELSE
        user_role_val := 'trainee'::public.user_role;
    END IF;

    user_name := COALESCE(NEW.raw_user_meta_data->>'name', SPLIT_PART(NEW.email, '@', 1));
    user_phone := NEW.raw_user_meta_data->>'phone';

    -- Insert into profiles
    INSERT INTO public.profiles (id, role, name, phone, email, verified)
    VALUES (NEW.id, user_role_val, user_name, user_phone, NEW.email, false)
    ON CONFLICT (id) DO NOTHING;

    -- If captain, insert into captains table as well
    IF user_role_val = 'captain' THEN
        INSERT INTO public.captains (id, title, category, experience_years)
        VALUES (
            NEW.id,
            COALESCE(NEW.raw_user_meta_data->>'title', 'مدرب شخصي'),
            COALESCE(NEW.raw_user_meta_data->>'category', 'فتنس'),
            COALESCE(NEW.raw_user_meta_data->>'experienceYears', '1')
        )
        ON CONFLICT (id) DO NOTHING;
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- --------------------------------------------------------
-- 2. PREVENT DIRECT SENSITIVE COLUMN UPDATES IN PROFILES
-- --------------------------------------------------------
CREATE OR REPLACE FUNCTION public.prevent_profile_sensitive_updates()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    -- Prevent normal authenticated users from modifying role or verified status directly,
    -- allowing when auth.uid() IS NULL (SQL Editor / Dashboard) or when run by postgres/service_role.
    IF (OLD.role IS DISTINCT FROM NEW.role OR OLD.verified IS DISTINCT FROM NEW.verified) THEN
        IF auth.uid() IS NOT NULL
           AND current_user NOT IN ('postgres', 'service_role')
           AND (auth.jwt()->>'role' IS DISTINCT FROM 'service_role') THEN
            RAISE EXCEPTION 'Unprivileged attempt to modify sensitive profile attributes (role or verified status)';
        END IF;
    END IF;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS check_profile_sensitive_updates ON public.profiles;
CREATE TRIGGER check_profile_sensitive_updates
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.prevent_profile_sensitive_updates();

-- --------------------------------------------------------
-- 3. PREVENT UNAUTHORIZED CAPTAINS COUNTER MODIFICATIONS (Item 5)
-- --------------------------------------------------------
CREATE OR REPLACE FUNCTION public.prevent_captain_counter_tampering()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    IF (OLD.rating IS DISTINCT FROM NEW.rating OR
        OLD.reviews_count IS DISTINCT FROM NEW.reviews_count OR
        OLD.trainees_count IS DISTINCT FROM NEW.trainees_count) THEN

        -- Allow if called from inside another trigger (pg_trigger_depth() > 1)
        -- or if executed by admin / service_role / SQL editor / postgres.
        IF pg_trigger_depth() = 1 AND
           auth.uid() IS NOT NULL AND
           current_user NOT IN ('postgres', 'service_role') AND
           (auth.jwt()->>'role' IS DISTINCT FROM 'service_role') THEN
            RAISE EXCEPTION 'Unprivileged attempt to modify captain rating, reviews_count, or trainees_count directly';
        END IF;
    END IF;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS check_captain_counter_tampering ON public.captains;
CREATE TRIGGER check_captain_counter_tampering
    BEFORE UPDATE ON public.captains
    FOR EACH ROW EXECUTE FUNCTION public.prevent_captain_counter_tampering();

-- --------------------------------------------------------
-- 4. AUTOMATIC CAPTAIN RATING & REVIEWS RECALCULATION
-- --------------------------------------------------------
CREATE OR REPLACE FUNCTION public.update_captain_rating_and_reviews()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    target_captain_id UUID;
    avg_val NUMERIC(3,2);
    count_val INT;
BEGIN
    IF (TG_OP = 'DELETE') THEN
        target_captain_id := OLD.captain_id;
    ELSE
        target_captain_id := NEW.captain_id;
    END IF;

    SELECT COALESCE(AVG(rating), 0)::NUMERIC(3,2), COUNT(*)
    INTO avg_val, count_val
    FROM public.reviews
    WHERE captain_id = target_captain_id AND review_type = 'trainee_to_captain';

    UPDATE public.captains
    SET rating = avg_val,
        reviews_count = count_val,
        updated_at = now()
    WHERE id = target_captain_id;

    RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS on_review_change ON public.reviews;
CREATE TRIGGER on_review_change
    AFTER INSERT OR UPDATE OR DELETE ON public.reviews
    FOR EACH ROW EXECUTE FUNCTION public.update_captain_rating_and_reviews();

-- --------------------------------------------------------
-- 5. SUBSCRIPTIONS ENFORCEMENT & STATUS TAMPERING PREVENTION (Item 3)
-- --------------------------------------------------------
CREATE OR REPLACE FUNCTION public.enforce_subscription_pending_status()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    -- Ensure newly created subscriptions start with status 'pending' unless created by service_role / admin
    IF (auth.jwt()->>'role' IS DISTINCT FROM 'service_role') AND current_user NOT IN ('postgres', 'service_role') THEN
        NEW.status := 'pending';
    END IF;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS set_subscription_pending_on_insert ON public.subscriptions;
CREATE TRIGGER set_subscription_pending_on_insert
    BEFORE INSERT ON public.subscriptions
    FOR EACH ROW EXECUTE FUNCTION public.enforce_subscription_pending_status();

CREATE OR REPLACE FUNCTION public.prevent_subscription_status_tampering()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    IF (OLD.status IS DISTINCT FROM NEW.status) THEN
        -- Check if direct user update (pg_trigger_depth() = 1)
        IF pg_trigger_depth() = 1 AND
           auth.uid() IS NOT NULL AND
           current_user NOT IN ('postgres', 'service_role') AND
           (auth.jwt()->>'role' IS DISTINCT FROM 'service_role') THEN

            -- Trainee cannot change status at all
            IF auth.uid() = OLD.trainee_id THEN
                RAISE EXCEPTION 'Trainees are not allowed to modify subscription status';
            END IF;

            -- Captain cannot activate subscriptions directly without verified payment
            IF auth.uid() = OLD.captain_id THEN
                IF NEW.status = 'active' THEN
                    RAISE EXCEPTION 'Captains cannot activate subscriptions directly without payment verification';
                END IF;
            END IF;
        END IF;
    END IF;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS check_subscription_status_tampering ON public.subscriptions;
CREATE TRIGGER check_subscription_status_tampering
    BEFORE UPDATE ON public.subscriptions
    FOR EACH ROW EXECUTE FUNCTION public.prevent_subscription_status_tampering();

-- --------------------------------------------------------
-- 6. AUTOMATIC SUBSCRIPTION ACTIVATION ON PAYMENT VERIFICATION
-- --------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_payment_verification()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    IF (NEW.status = 'verified' AND OLD.status IS DISTINCT FROM 'verified') THEN
        -- Mark payment verified timestamp
        NEW.verified_at := now();

        -- Automatically activate linked subscription (triggers with depth > 1 bypassing direct update restriction)
        UPDATE public.subscriptions
        SET status = 'active',
            updated_at = now()
        WHERE id = NEW.subscription_id;

        -- Update trainees count on captain profile
        UPDATE public.captains
        SET trainees_count = trainees_count + 1,
            updated_at = now()
        WHERE id = NEW.captain_id;
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_payment_status_update ON public.payments;
CREATE TRIGGER on_payment_status_update
    BEFORE UPDATE ON public.payments
    FOR EACH ROW EXECUTE FUNCTION public.handle_payment_verification();

-- --------------------------------------------------------
-- 7. PROFILES COLUMN PRIVACY & SENSITIVE DATA ACCESS HELPER (Item 6)
-- --------------------------------------------------------
CREATE OR REPLACE FUNCTION public.can_view_sensitive_profile_info(target_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT
        (auth.uid() = target_id)
        OR (auth.uid() IS NULL)
        OR (auth.jwt()->>'role' = 'service_role')
        OR (current_user IN ('postgres', 'service_role'))
        OR EXISTS (
            SELECT 1 FROM public.subscriptions s
            WHERE s.status = 'active'
              AND (
                (s.trainee_id = target_id AND s.captain_id = auth.uid())
                OR
                (s.captain_id = target_id AND s.trainee_id = auth.uid())
              )
        );
$$;

-- Secure view for profiles exposing full details to owner/subscribed partner, and public fields to others
-- SECURITY BARRIER ensures view predicates are evaluated before underlying table access
CREATE OR REPLACE VIEW public.profiles_view
WITH (security_barrier = true)
AS
SELECT
    id,
    role,
    name,
    avatar_url,
    verified,
    sport,
    level,
    goal,
    age,
    CASE WHEN public.can_view_sensitive_profile_info(id) THEN phone ELSE NULL END AS phone,
    CASE WHEN public.can_view_sensitive_profile_info(id) THEN email ELSE NULL END AS email,
    created_at,
    updated_at
FROM public.profiles;

GRANT SELECT ON public.profiles_view TO anon, authenticated;

-- --------------------------------------------------------
-- 8. GENERIC UPDATED_AT TIMESTAMP TRIGGER (Item 9)
-- --------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS set_profiles_updated_at ON public.profiles;
CREATE TRIGGER set_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_captains_updated_at ON public.captains;
CREATE TRIGGER set_captains_updated_at BEFORE UPDATE ON public.captains FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_plans_updated_at ON public.plans;
CREATE TRIGGER set_plans_updated_at BEFORE UPDATE ON public.plans FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_subscriptions_updated_at ON public.subscriptions;
CREATE TRIGGER set_subscriptions_updated_at BEFORE UPDATE ON public.subscriptions FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_programs_updated_at ON public.programs;
CREATE TRIGGER set_programs_updated_at BEFORE UPDATE ON public.programs FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_meal_plans_updated_at ON public.meal_plans;
CREATE TRIGGER set_meal_plans_updated_at BEFORE UPDATE ON public.meal_plans FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
