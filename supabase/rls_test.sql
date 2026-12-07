-- ========================================================
-- SPORTAK SUPABASE RLS TEST SCRIPT
-- اختبارات التحقق من سياسات RLS بعد الإصلاحات
-- يُشغل يدوياً في Supabase SQL Editor بصلاحيات service_role أو postgres
-- ========================================================

-- تنظيف أي بيانات اختبار سابقة
DELETE FROM public.payments WHERE subscription_id IN (
    SELECT id FROM public.subscriptions WHERE trainee_id LIKE 'test-%' OR captain_id LIKE 'test-%'
);
DELETE FROM public.subscriptions WHERE trainee_id LIKE 'test-%' OR captain_id LIKE 'test-%';
DELETE FROM public.profiles WHERE id LIKE 'test-%';
DELETE FROM auth.users WHERE id LIKE 'test-%';

-- ========================================================
-- 1. إنشاء حسابي اختبار: متدرب وكابتن
-- ========================================================
DO $$
DECLARE
    trainee_id UUID := 'test-trainee-1111-1111-111111111111';
    captain_id UUID := 'test-captain-2222-2222-222222222222';
    plan_id UUID;
    sub_id UUID;
    payment_id UUID;
BEGIN
    -- إنشاء المستخدمين في auth.users
    INSERT INTO auth.users (id, instance_id, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, role, aud)
    VALUES
        (trainee_id, '00000000-0000-0000-0000-000000000000', 'test.trainee@sportak.com', crypt('Test123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"Test Trainee","role":"trainee"}', now(), now(), 'authenticated', 'authenticated'),
        (captain_id, '00000000-0000-0000-0000-000000000000', 'test.captain@sportak.com', crypt('Test123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"Test Captain","role":"captain"}', now(), now(), 'authenticated', 'authenticated')
    ON CONFLICT (id) DO NOTHING;

    -- إنشاء البروفايلات
    INSERT INTO public.profiles (id, role, name, phone, email, verified, sport, level, goal, age)
    VALUES
        (trainee_id, 'trainee', 'Test Trainee', '01000001111', 'test.trainee@sportak.com', false, 'فتنس', 'مبتدئ', 'تخسيس', 25),
        (captain_id, 'captain', 'Test Captain', '01000002222', 'test.captain@sportak.com', true, 'كمال أجسام', 'متقدم', 'تضخيم', 30)
    ON CONFLICT (id) DO UPDATE SET
        name = EXCLUDED.name,
        phone = EXCLUDED.phone,
        email = EXCLUDED.email,
        verified = EXCLUDED.verified;

    -- إنشاء الكابتن
    INSERT INTO public.captains (id, title, bio, category, tags, experience_years, achievements)
    VALUES (captain_id, 'مدرب اختبار', 'سيرة ذاتية للاختبار', 'فتنس', ARRAY['اختبار'], '5', 'شهادات اختبار')
    ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title;

    -- إنشاء باقة للكابتن
    INSERT INTO public.plans (id, captain_id, name, description, price, price_label, period, popular, features)
    VALUES (
        'test-plan-3333-3333-333333333333', captain_id,
        'باقة اختبار', 'باقة للاختبار فقط', 500.00, '500 ج.م / شهر', 'شهر واحد', true,
        ARRAY['ميزة اختبار']
    )
    ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name
    RETURNING id INTO plan_id;

    IF plan_id IS NULL THEN
        SELECT id INTO plan_id FROM public.plans WHERE id = 'test-plan-3333-3333-333333333333';
    END IF;

    RAISE NOTICE 'Setup complete. Trainee: %, Captain: %, Plan: %', trainee_id, captain_id, plan_id;
END $$;