-- ========================================================
-- SPORTAK SUPABASE SEED DATA (PRODUCTION SAFE)
-- Description: Core exercise library reference data ONLY.
-- Captains, plans, and subscriptions are NOT included here.
-- For development test data, use seed_dev.sql (DEVELOPMENT ONLY).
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
