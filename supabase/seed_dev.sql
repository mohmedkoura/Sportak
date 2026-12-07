-- ========================================================
-- SPORTAK SUPABASE SEED DEV DATA (DEVELOPMENT ONLY / للتطوير فقط)
-- تنبيه مهم: هذا الملف مخصص لبيئة التطوير والاختبار المحلي فقط.
-- يقوم بإنشاء حسابات وهمية في auth.users أولاً لضمان عدم حدوث خطأ المفتاح الأجنبي (Foreign Key).
-- ========================================================

DO $$
DECLARE
    cap1_id UUID := 'c1111111-1111-1111-1111-111111111111';
    cap2_id UUID := 'c2222222-2222-2222-2222-222222222222';
BEGIN
    -- 1. Create Mock Auth Users if they don't exist
    INSERT INTO auth.users (id, instance_id, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, role, aud)
    VALUES
        (cap1_id, '00000000-0000-0000-0000-000000000000', 'ahmed.captain@sportak.com', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"كابتن أحمد الشريف","role":"captain"}', now(), now(), 'authenticated', 'authenticated'),
        (cap2_id, '00000000-0000-0000-0000-000000000000', 'sarah.captain@sportak.com', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"كابتن سارة محمود","role":"captain"}', now(), now(), 'authenticated', 'authenticated')
    ON CONFLICT (id) DO NOTHING;

    -- 2. Profiles & Captains Data
    INSERT INTO public.profiles (id, role, name, phone, email, avatar_url, verified, sport, level, goal, age)
    VALUES (cap1_id, 'captain', 'كابتن أحمد الشريف', '01011112222', 'ahmed.captain@sportak.com', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb', true, 'كمال أجسام', 'متقدم', 'تنشيف وبناء عضلات', 32)
    ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, verified = true;

    INSERT INTO public.captains (id, title, bio, category, tags, experience_years, achievements, rating, reviews_count, trainees_count)
    VALUES (cap1_id, 'مدرب كمال أجسام وتغذية رياضية', 'خبرة أكثر من 8 سنوات في تدريب وتأهيل الأبطال وتصميم البرامج التدريبية المخصصة.', 'كمال أجسام', ARRAY['كمال أجسام', 'تضخيم', 'تنشيف'], '8', 'مدرب معتمد من الإتحاد الدولي للياقة البدنية IFBB', 4.90, 24, 15)
    ON CONFLICT (id) DO UPDATE SET rating = 4.90, reviews_count = 24, trainees_count = 15;

    INSERT INTO public.plans (id, captain_id, name, description, price, price_label, period, popular, discount, features)
    VALUES
        ('p1111111-1111-1111-1111-111111111111', cap1_id, 'الباقة الشهرية المباشرة', 'برنامج تدريبي وتغذية مخصصين لك مع متابعة أسبوعية وتعديل مستمر.', 600.00, '600 ج.م / شهرياً', 'شهر واحد', true, NULL, ARRAY['برنامج تدريبي مخصص', 'خطة تغذية محددة السعرات', 'متابعة أسبوعية في الشات', 'رد على جميع الاستفسارات خلال 24 ساعة']),
        ('p2222222-2222-2222-2222-222222222222', cap1_id, 'باقة 3 شهور التوفيرية', 'التزام تام لمدة 3 شهور للوصول إلى التحول الكامل لجسمك.', 1500.00, '1500 ج.م / 3 شهور', '3 شهور', false, 'وفر 300 ج.م', ARRAY['شامل كافة مميزات الباقة الشهرية', 'خصم خاص 300 جنيه', 'تعديل البرامج التدريبية شهرياً', 'استشارات فلاش بالفيديو'])
    ON CONFLICT (id) DO NOTHING;

    INSERT INTO public.profiles (id, role, name, phone, email, avatar_url, verified, sport, level, goal, age)
    VALUES (cap2_id, 'captain', 'كابتن سارة محمود', '01022223333', 'sarah.captain@sportak.com', 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2', true, 'فتنس', 'متوسط', 'تخسيس وتنسيق القوام', 29)
    ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, verified = true;

    INSERT INTO public.captains (id, title, bio, category, tags, experience_years, achievements, rating, reviews_count, trainees_count)
    VALUES (cap2_id, 'مدربة لياقة وتخسيس سيدات', 'أساعدك على الوصول للياقتك المثالية بطرق صحية وبدون حرمان.', 'فتنس', ARRAY['فتنس', 'تخسيس', 'يوغا'], '5', 'شهادة CPT المعتمدة للتغذية واللياقة البدنية', 4.80, 18, 12)
    ON CONFLICT (id) DO UPDATE SET rating = 4.80, reviews_count = 18, trainees_count = 12;

    INSERT INTO public.plans (id, captain_id, name, description, price, price_label, period, popular, discount, features)
    VALUES
        ('p3333333-3333-3333-3333-333333333333', cap2_id, 'باقة الفتنس الأساسية', 'تمارين فتنس للتخسيس وتنسيق القوام تناسب التمارين المنزلية أو الجيم.', 500.00, '500 ج.م / شهرياً', 'شهر واحد', true, NULL, ARRAY['تمارين منزلية / جيم', 'جدول وجبات مرن', 'دعم مستمر عبر الرسائل'])
    ON CONFLICT (id) DO NOTHING;
END $$;
