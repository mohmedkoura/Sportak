-- ========================================================
-- SPORTAK SUPABASE MIGRATION 20260307000002: RLS POLICIES
-- Description: Row Level Security for all tables
-- ========================================================

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.captains ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.captain_certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.captain_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workout_days ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.program_exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meal_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.measurements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.issue_reports ENABLE ROW LEVEL SECURITY;

-- --------------------------------------------------------
-- 1. PROFILES POLICIES
-- --------------------------------------------------------
CREATE POLICY "Profiles are viewable by authenticated users"
ON public.profiles FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Users can insert their own profile"
ON public.profiles FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
ON public.profiles FOR UPDATE
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- --------------------------------------------------------
-- 2. CAPTAINS POLICIES
-- --------------------------------------------------------
CREATE POLICY "Captains profiles are viewable by anyone"
ON public.captains FOR SELECT
TO anon, authenticated
USING (true);

CREATE POLICY "Captains can insert their profile"
ON public.captains FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = id);

CREATE POLICY "Captains can update their own profile"
ON public.captains FOR UPDATE
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- --------------------------------------------------------
-- 3. CAPTAIN CERTIFICATES & RESULTS POLICIES
-- --------------------------------------------------------
CREATE POLICY "Certificates public read"
ON public.captain_certificates FOR SELECT
TO anon, authenticated
USING (true);

CREATE POLICY "Captain manage certificates"
ON public.captain_certificates FOR ALL
TO authenticated
USING (auth.uid() = captain_id)
WITH CHECK (auth.uid() = captain_id);

CREATE POLICY "Results public read"
ON public.captain_results FOR SELECT
TO anon, authenticated
USING (true);

CREATE POLICY "Captain manage results"
ON public.captain_results FOR ALL
TO authenticated
USING (auth.uid() = captain_id)
WITH CHECK (auth.uid() = captain_id);

-- --------------------------------------------------------
-- 4. PLANS POLICIES
-- --------------------------------------------------------
CREATE POLICY "Plans public read"
ON public.plans FOR SELECT
TO anon, authenticated
USING (true);

CREATE POLICY "Captains manage plans"
ON public.plans FOR ALL
TO authenticated
USING (auth.uid() = captain_id)
WITH CHECK (auth.uid() = captain_id);

-- --------------------------------------------------------
-- 5. SUBSCRIPTIONS POLICIES
-- --------------------------------------------------------
CREATE POLICY "Subscription read for trainee or captain"
ON public.subscriptions FOR SELECT
TO authenticated
USING (auth.uid() = trainee_id OR auth.uid() = captain_id);

CREATE POLICY "Trainee create subscription"
ON public.subscriptions FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = trainee_id);

CREATE POLICY "Trainee or Captain update subscription"
ON public.subscriptions FOR UPDATE
TO authenticated
USING (auth.uid() = trainee_id OR auth.uid() = captain_id);

-- --------------------------------------------------------
-- 6. PAYMENTS POLICIES
-- --------------------------------------------------------
CREATE POLICY "Payments read for trainee or captain"
ON public.payments FOR SELECT
TO authenticated
USING (auth.uid() = trainee_id OR auth.uid() = captain_id);

CREATE POLICY "Trainee insert payment"
ON public.payments FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = trainee_id AND status = 'pending');

CREATE POLICY "Captain update payment status"
ON public.payments FOR UPDATE
TO authenticated
USING (auth.uid() = captain_id)
WITH CHECK (auth.uid() = captain_id);

-- --------------------------------------------------------
-- 7. PROGRAMS & EXERCISES POLICIES
-- --------------------------------------------------------
CREATE POLICY "Exercises public read"
ON public.exercises FOR SELECT
TO anon, authenticated
USING (true);

CREATE POLICY "Captains insert exercises"
ON public.exercises FOR INSERT
TO authenticated
WITH CHECK (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'captain'));

CREATE POLICY "Programs read for trainee or captain"
ON public.programs FOR SELECT
TO authenticated
USING (auth.uid() = trainee_id OR auth.uid() = captain_id);

CREATE POLICY "Captain manage programs"
ON public.programs FOR ALL
TO authenticated
USING (auth.uid() = captain_id)
WITH CHECK (auth.uid() = captain_id);

CREATE POLICY "Workout days read"
ON public.workout_days FOR SELECT
TO authenticated
USING (EXISTS (
    SELECT 1 FROM public.programs p
    WHERE p.id = program_id AND (p.trainee_id = auth.uid() OR p.captain_id = auth.uid())
));

CREATE POLICY "Captain manage workout days"
ON public.workout_days FOR ALL
TO authenticated
USING (EXISTS (
    SELECT 1 FROM public.programs p WHERE p.id = program_id AND p.captain_id = auth.uid()
));

CREATE POLICY "Program exercises read"
ON public.program_exercises FOR SELECT
TO authenticated
USING (EXISTS (
    SELECT 1 FROM public.workout_days wd
    JOIN public.programs p ON p.id = wd.program_id
    WHERE wd.id = workout_day_id AND (p.trainee_id = auth.uid() OR p.captain_id = auth.uid())
));

CREATE POLICY "Manage program exercises"
ON public.program_exercises FOR ALL
TO authenticated
USING (EXISTS (
    SELECT 1 FROM public.workout_days wd
    JOIN public.programs p ON p.id = wd.program_id
    WHERE wd.id = workout_day_id AND (p.trainee_id = auth.uid() OR p.captain_id = auth.uid())
));

-- --------------------------------------------------------
-- 8. MEAL PLANS & MEALS POLICIES
-- --------------------------------------------------------
CREATE POLICY "Meal plans read"
ON public.meal_plans FOR SELECT
TO authenticated
USING (auth.uid() = trainee_id OR auth.uid() = captain_id);

CREATE POLICY "Captain manage meal plans"
ON public.meal_plans FOR ALL
TO authenticated
USING (auth.uid() = captain_id)
WITH CHECK (auth.uid() = captain_id);

CREATE POLICY "Meals read"
ON public.meals FOR SELECT
TO authenticated
USING (EXISTS (
    SELECT 1 FROM public.meal_plans mp
    WHERE mp.id = meal_plan_id AND (mp.trainee_id = auth.uid() OR mp.captain_id = auth.uid())
));

CREATE POLICY "Captain manage meals"
ON public.meals FOR ALL
TO authenticated
USING (EXISTS (
    SELECT 1 FROM public.meal_plans mp WHERE mp.id = meal_plan_id AND mp.captain_id = auth.uid()
));

-- --------------------------------------------------------
-- 9. MEASUREMENTS POLICIES
-- --------------------------------------------------------
CREATE POLICY "Measurements read for trainee or subscribed captain"
ON public.measurements FOR SELECT
TO authenticated
USING (
    auth.uid() = trainee_id OR EXISTS (
        SELECT 1 FROM public.subscriptions s
        WHERE s.trainee_id = trainee_id AND s.captain_id = auth.uid() AND s.status = 'active'
    )
);

CREATE POLICY "Trainee manage measurements"
ON public.measurements FOR ALL
TO authenticated
USING (auth.uid() = trainee_id)
WITH CHECK (auth.uid() = trainee_id);

-- --------------------------------------------------------
-- 10. REVIEWS POLICIES (Enforce valid subscription check)
-- --------------------------------------------------------
CREATE POLICY "Reviews public read"
ON public.reviews FOR SELECT
TO anon, authenticated
USING (true);

CREATE POLICY "Trainee insert review only with subscription"
ON public.reviews FOR INSERT
TO authenticated
WITH CHECK (
    auth.uid() = trainee_id AND EXISTS (
        SELECT 1 FROM public.subscriptions s
        WHERE s.trainee_id = auth.uid() AND s.captain_id = reviews.captain_id AND s.status IN ('active', 'expired')
    )
);

CREATE POLICY "Trainee update own review"
ON public.reviews FOR UPDATE
TO authenticated
USING (auth.uid() = trainee_id)
WITH CHECK (auth.uid() = trainee_id);

-- --------------------------------------------------------
-- 11. CHAT CONVERSATIONS & MESSAGES POLICIES
-- --------------------------------------------------------
CREATE POLICY "Conversations read for participants"
ON public.conversations FOR SELECT
TO authenticated
USING (auth.uid() = participant_one OR auth.uid() = participant_two);

CREATE POLICY "Conversations insert for participants"
ON public.conversations FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = participant_one OR auth.uid() = participant_two);

CREATE POLICY "Messages read for participants"
ON public.messages FOR SELECT
TO authenticated
USING (EXISTS (
    SELECT 1 FROM public.conversations c
    WHERE c.id = conversation_id AND (c.participant_one = auth.uid() OR c.participant_two = auth.uid())
));

CREATE POLICY "Messages insert for sender"
ON public.messages FOR INSERT
TO authenticated
WITH CHECK (
    auth.uid() = sender_id AND EXISTS (
        SELECT 1 FROM public.conversations c
        WHERE c.id = conversation_id AND (c.participant_one = auth.uid() OR c.participant_two = auth.uid())
    )
);

-- --------------------------------------------------------
-- 12. FAVORITES, NOTIFICATIONS & REPORTS POLICIES
-- --------------------------------------------------------
CREATE POLICY "Favorites manage owner"
ON public.favorites FOR ALL
TO authenticated
USING (auth.uid() = trainee_id)
WITH CHECK (auth.uid() = trainee_id);

CREATE POLICY "Notifications manage owner"
ON public.notifications FOR ALL
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Issue reports manage owner"
ON public.issue_reports FOR ALL
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);
