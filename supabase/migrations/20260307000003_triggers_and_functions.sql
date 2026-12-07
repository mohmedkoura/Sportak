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
    -- Prevent normal authenticated users from modifying role or verified status directly
    IF (OLD.role IS DISTINCT FROM NEW.role OR OLD.verified IS DISTINCT FROM NEW.verified) THEN
        IF (auth.jwt()->>'role' IS DISTINCT FROM 'service_role') THEN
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
-- 3. AUTOMATIC CAPTAIN RATING & REVIEWS RECALCULATION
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
-- 4. AUTOMATIC SUBSCRIPTION ACTIVATION ON PAYMENT VERIFICATION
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

        -- Automatically activate linked subscription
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
-- 5. GENERIC UPDATED_AT TIMESTAMP TRIGGER
-- --------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$;

CREATE TRIGGER set_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER set_captains_updated_at BEFORE UPDATE ON public.captains FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER set_plans_updated_at BEFORE UPDATE ON public.plans FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER set_subscriptions_updated_at BEFORE UPDATE ON public.subscriptions FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER set_programs_updated_at BEFORE UPDATE ON public.programs FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER set_meal_plans_updated_at BEFORE UPDATE ON public.meal_plans FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
