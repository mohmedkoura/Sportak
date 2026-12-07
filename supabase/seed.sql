-- ========================================================
-- SPORTAK SUPABASE SEED DATA
-- Description: Sample exercises, verified captains, and plans
-- ========================================================

-- 1. SEED EXERCISES LIBRARY
INSERT INTO public.exercises (id, name, muscle_group, secondary_muscles, equipment, difficulty, description, tips, video_url, rating, rating_count)
VALUES
    (
        'e1111111-1111-1111-1111-111111111111',
        'تجميع صدر بالبار (Bench Press)',
        'صدر',
        ARRAY['ترايسبس', 'أكتاف أمامية'],
        'بار وأوزان',
        'متوسط',
        'تمرين إثبات قوة الجزء العلوي من الجسم واستهداف عضلات الصدر الرئيسية.',
        ARRAY['حافظ على أسفل الظهر في قوس طبيعي', 'أنزل البار حتى يلمس وسط الصدر بثبات'],
        'https://example.com/videos/bench_press.mp4',
        4.90,
        45
    ),
    (
        'e2222222-2222-2222-2222-222222222222',
        'سكوات بالبار (Barbell Squat)',
        'أرجل',
        ARRAY['ترابيس', 'أسفل الظهر'],
        'بار وأوزان',
        'متقدم',
        'التمرين الأول لبناء كتل عضلية قوية في الأرجل والجلوتس.',
        ARRAY['حافظ على الصدر مرفوعاً والظهر مستقيماً', 'انزل حتى تكون الفخذان موازية للأرض'],
        'https://example.com/videos/squat.mp4',
        4.95,
        60
    ),
    (
        'e3333333-3333-3333-3333-333333333333',
        'عقلة قبضات واسعة (Pull-ups)',
        'ظهر',
        ARRAY['بايسبس'],
        'جهاز عقلة',
        'متوسط',
        'تمرين السحب العلوي المفضل لتوسيع عضلات الظهر اللاتس.',
        ARRAY['اسحب حتى يصبح ذقنك فوق البار', 'عد إلى نقطة البداية بتنسيق وبطء'],
        'https://example.com/videos/pullups.mp4',
        4.85,
        38
    )
ON CONFLICT (id) DO NOTHING;

-- 2. SEED CAPTAIN USERS & PROFILES (Sample Data for Demo)
DO $$
DECLARE
    cap1_id UUID := 'c1111111-1111-1111-1111-111111111111';
    cap2_id UUID := 'c2222222-2222-2222-2222-222222222222';
BEGIN
    -- Profile 1: Captain Ahmed
    INSERT INTO public.profiles (id, role, name, phone, email, avatar_url, verified, sport, level, goal, age)
    VALUES (cap1_id, 'captain', 'كابتن أحمد الشريف', '01011112222', 'ahmed.captain@sportak.com', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb', true, 'كمال أجسام', 'متقدم', 'تنشيف وبناء عضلات', 32)
    ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, verified = true;

    INSERT INTO public.captains (id, title, bio, category, tags, experience_years, achievements, rating, reviews_count, trainees_count)
    VALUES (cap1_id, 'مدرب كمال أجسام وتغذية رياضية', 'خبرة أكثر من 8 سنوات في تدريب وتأهيل الأبطال وتصميم البرامج التدريبية المخصصة.', 'كمال أجسام', ARRAY['كمال أجسام', 'تضخيم', 'تنشيف'], '8', 'مدرب معتمد من الإتحاد الدولي للياقة البدنية IFBB', 4.90, 24, 15)
    ON CONFLICT (id) DO UPDATE SET rating = 4.90, reviews_count = 24, trainees_count = 15;

    -- Plans for Captain 1
    INSERT INTO public.plans (id, captain_id, name, description, price, price_label, period, popular, discount, features)
    VALUES
        ('p1111111-1111-1111-1111-111111111111', cap1_id, 'الباقة الشهرية المباشرة', 'برنامج تدريبي وتغذية مخصصين لك مع متابعة أسبوعية وتعديل مستمر.', 600.00, '600 ج.م / شهرياً', 'شهر واحد', true, NULL, ARRAY['برنامج تدريبي مخصص', 'خطة تغذية محددة السعرات', 'متابعة أسبوعية في الشات', 'رد على جميع الاستفسارات خلال 24 ساعة']),
        ('p2222222-2222-2222-2222-222222222222', cap1_id, 'باقة 3 شهور التوفيرية', 'التزام تام لمدة 3 شهور للوصول إلى التحول الكامل لجسمك.', 1500.00, '1500 ج.م / 3 شهور', '3 شهور', false, 'وفر 300 ج.م', ARRAY['شامل كافة مميزات الباقة الشهرية', 'خصم خاص 300 جنيه', 'تعديل البرامج التدريبية شهرياً', 'استشارات فلاش بالفيديو'])
    ON CONFLICT (id) DO NOTHING;

    -- Profile 2: Captain Sarah
    INSERT INTO public.profiles (id, role, name, phone, email, avatar_url, verified, sport, level, goal, age)
    VALUES (cap2_id, 'captain', 'كابتن سارة محمود', '01022223333', 'sarah.captain@sportak.com', 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2', true, 'فتنس', 'متوسط', 'تخسيس وتنسيق القوام', 29)
    ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, verified = true;

    INSERT INTO public.captains (id, title, bio, category, tags, experience_years, achievements, rating, reviews_count, trainees_count)
    VALUES (cap2_id, 'مدربة لياقة وتخسيس سيدات', 'أساعدك على الوصول للياقتك المثالية بطرق صحية وبدون حرمان.', 'فتنس', ARRAY['فتنس', 'تخسيس', 'يوغا'], '5', 'شهادة CPT المعتمدة للتغذية واللياقة البدنية', 4.80, 18, 12)
    ON CONFLICT (id) DO UPDATE SET rating = 4.80, reviews_count = 18, trainees_count = 12;

    -- Plans for Captain 2
    INSERT INTO public.plans (id, captain_id, name, description, price, price_label, period, popular, discount, features)
    VALUES
        ('p3333333-3333-3333-3333-333333333333', cap2_id, 'باقة الفتنس الأساسية', 'تمارين فتنس للتخسيس وتنسيق القوام تناسب التمارين المنزلية أو الجيم.', 500.00, '500 ج.م / شهرياً', 'شهر واحد', true, NULL, ARRAY['تمارين منزلية / جيم', 'جدول وجبات مرن', 'دعم مستمر عبر الرسائل'])
    ON CONFLICT (id) DO NOTHING;
END $$;
