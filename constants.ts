import React from 'react';
import { Section, Question, Answer, Option } from './types';

export const INITIAL_ANSWERS: Answer = {};

const hit6Questions = [
  {
    en: 'When you have headaches, how often is the pain severe?',
    ar: 'عندما تُصاب بالصداع، كم مرة يكون الألم شديداً؟'
  },
  {
    en: 'How often do headaches limit your ability to do usual daily activities including household work, work, or school?',
    ar: 'كم مرة يحد الصداع من قدرتك على القيام بالأنشطة اليومية المعتادة بما في ذلك الأعمال المنزلية أو العمل أو المدرسة؟'
  },
  {
    en: 'When you have a headache, how often do you wish you could lie down?',
    ar: 'عندما تُصاب بالصداع، كم مرة تتمنى أن تستلقي؟'
  },
  {
    en: 'In the past 4 weeks, how often have you felt too tired to do work or daily activities because of your headaches?',
    ar: 'في الأسابيع الأربعة الماضية، كم مرة شعرت بالتعب الشديد للقيام بالعمل أو الأنشطة اليومية بسبب الصداع؟'
  },
  {
    en: 'In the past 4 weeks, how often have you felt fed up or irritated because of your headaches?',
    ar: 'في الأسابيع الأربعة الماضية، كم مرة شعرت بالضيق أو الانزعاج بسبب الصداع؟'
  },
  {
    en: 'In the past 4 weeks, how often did headaches limit your ability to concentrate on work or daily activities?',
    ar: 'في الأسابيع الأربعة الماضية، كم مرة حدّ الصداع من قدرتك على التركيز في العمل أو الأنشطة اليومية؟'
  }
];

const hit6Options: Option[] = [
  { value: 'Never', label: { en: 'Never', ar: 'أبداً' } },
  { value: 'Rarely', label: { en: 'Rarely', ar: 'نادراً' } },
  { value: 'Sometimes', label: { en: 'Sometimes', ar: 'أحياناً' } },
  { value: 'Often', label: { en: 'Often', ar: 'غالباً' } },
  { value: 'Always', label: { en: 'Always', ar: 'دائماً' } },
];

const moodAndAnxietyScaleOptions: Option[] = [
  { value: 'Not at all', label: { en: 'Not at all', ar: 'إطلاقاً' } },
  { value: 'Several days', label: { en: 'Several days', ar: 'لعدة أيام' } },
  { value: 'More than half the days', label: { en: 'More than half the days', ar: 'لأكثر من نصف الأيام' } },
  { value: 'Nearly every day', label: { en: 'Nearly every day', ar: 'يومياً تقريباً' } },
];

export const SECTIONS: Section[] = [
  {
    id: 'personal_info',
    title: { en: '1. Personal Profile & Demographics', ar: '١. الملف الشخصي والديموغرافي' },
    description: { en: 'Basic demographic and hormonal context necessary for clinical evaluation.', ar: 'معلومات شخصية وهرمونية أساسية لازمة للتقييم السريري الدقيق.' },
    questions: [
      {
        id: 'name',
        sectionId: 'personal_info',
        question_text: { en: 'What is your name?', ar: 'ما هو اسمك؟' },
        type: 'text',
        symptom_category: 'personal_identifier',
        placeholder: { en: 'E.g., Sarah', ar: 'مثال: سارة' },
        validation: (value) => (value && (value as string).length > 1 ? null : 'Please enter a valid name.'),
      },
      {
        id: 'age',
        sectionId: 'personal_info',
        question_text: { en: 'What is your current age?', ar: 'كم عمرك الحالي؟' },
        type: 'number',
        symptom_category: 'demographics',
        placeholder: { en: 'E.g., 32', ar: 'مثال: 32' },
        min: 5, max: 120,
        validation: (value) => (value && Number(value) >= 5 && Number(value) <= 120 ? null : 'Please enter a valid age.'),
      },
      {
        id: 'gender_at_birth',
        sectionId: 'personal_info',
        question_text: { en: 'What was your biological sex assigned at birth?', ar: 'ما هو الجنس البيولوجي عند الولادة؟' },
        type: 'single-choice',
        options: [
          { label: { en: 'Female', ar: 'أنثى' }, value: 'female' },
          { label: { en: 'Male', ar: 'ذكر' }, value: 'male' },
          { label: { en: 'Prefer not to say', ar: 'أفضل عدم الإجابة' }, value: 'prefer_not_say' },
        ],
        symptom_category: 'demographics',
      },
      {
        id: 'reproductive_status',
        sectionId: 'personal_info',
        question_text: { en: 'What is your current hormonal / reproductive status?', ar: 'ما هي حالتك الهرمونية / الإنجابية الحالية؟' },
        type: 'single-choice',
        symptom_category: 'reproductive_status',
        dependsOn: { questionId: 'gender_at_birth', expectedValue: 'female' },
        options: [
          { label: { en: 'Regular menstrual cycles', ar: 'دورات شهرية منتظمة' }, value: 'regular_cycles' },
          { label: { en: 'Irregular menstrual cycles / Perimenopause', ar: 'دورات غير منتظمة / مرحلة ما قبل انقطاع الطمث' }, value: 'perimenopause' },
          { label: { en: 'Post-menopausal (natural or surgical)', ar: 'مرحلة ما بعد انقطاع الطمث (طبيعي أو جراحي)' }, value: 'post_menopausal' },
          { label: { en: 'Currently pregnant or breastfeeding', ar: 'حامل حالياً أو مرضعة' }, value: 'pregnant_breastfeeding' },
          { label: { en: 'Using hormonal birth control or HRT', ar: 'استخدام موانع الحمل الهرمونية أو العلاج الهرموني البديل' }, value: 'hormonal_contraception' },
        ]
      }
    ],
  },
  {
    id: 'medical_history_lifestyle',
    title: { en: '2. Medical History, Lifestyle & Triggers', ar: '٢. التاريخ الطبي، نمط الحياة والمحفزات' },
    description: { en: 'Understanding underlying medical conditions, daily habits, and specific headache triggers.', ar: 'فهم الحالات الطبية المصاحبة، العادات اليومية، ومحفزات الصداع المحددة.' },
    questions: [
      {
        id: 'occupation',
        sectionId: 'medical_history_lifestyle',
        question_text: { en: 'Which of the following best describes your main daily occupation or workstation routine? (Select all that apply)', ar: 'أي مما يلي يصف طبيعة عملك أو نمط نشاطك اليومي الرئيسي؟ (اختر كل ما ينطبق)' },
        type: 'multiple-choice',
        symptom_category: 'lifestyle',
        options: [
          { label: { en: 'Desk job with heavy screen time (>6 hours/day)', ar: 'عمل مكتبي مع استخدام مكثف للشاشات (>6 ساعات/يوم)' }, value: 'desk_job' },
          { label: { en: 'Student / Academic work', ar: 'طالب / عمل أكاديمي' }, value: 'student' },
          { label: { en: 'Healthcare or high-stress shift worker', ar: 'عامل في القطاع الصحي أو ورديات عالية التوتر' }, value: 'healthcare' },
          { label: { en: 'Manual labor / Physically demanding job', ar: 'عمل يدوي / مجهود بدني شاق' }, value: 'manual_labor' },
          { label: { en: 'Long-distance driver / Transportation worker', ar: 'سائق مسافات طويلة / نقل' }, value: 'driver' },
          { label: { en: 'Homemaker / Caregiver', ar: 'رب/ربة منزل / رعاية أسرية' }, value: 'homemaker' },
          { label: { en: 'Other', ar: 'أخرى' }, value: 'other' },
        ],
      },
      {
        id: 'occupation_other',
        sectionId: 'medical_history_lifestyle',
        question_text: { en: 'If other occupation, please specify:', ar: 'إذا كانت المهنة أخرى، يرجى التحديد:' },
        type: 'textarea',
        symptom_category: 'lifestyle',
        dependsOn: { questionId: 'occupation', expectedValue: 'other' },
        placeholder: { en: 'E.g., Freelance designer working late night hours', ar: 'مثال: مصمم حر يعمل في ساعات متأخرة من الليل' },
      },
      {
        id: 'screen_time',
        sectionId: 'medical_history_lifestyle',
        question_text: { en: 'On average, how many hours per day do you spend looking at digital screens?', ar: 'كم ساعة يومياً تقضيها في النظر إلى الشاشات الرقمية؟' },
        type: 'single-choice',
        symptom_category: 'lifestyle',
        options: [
          { label: { en: 'Less than 2 hours', ar: 'أقل من ساعتين' }, value: '0-2' },
          { label: { en: '2 to 4 hours', ar: 'من ساعتين إلى 4 ساعات' }, value: '2-4' },
          { label: { en: '5 to 8 hours', ar: 'من 5 إلى 8 ساعات' }, value: '5-8' },
          { label: { en: 'More than 8 hours', ar: 'أكثر من 8 ساعات' }, value: '8+' },
        ],
      },
      {
        id: 'known_triggers',
        sectionId: 'medical_history_lifestyle',
        question_text: { en: 'Which of the following specific triggers reliably provoke or worsen your headaches? (Select all that apply)', ar: 'أي من المحفزات التالية تؤدي بشكل ملحوظ إلى تحفيز أو تفاقم الصداع لديك؟ (اختر كل ما ينطبق)' },
        type: 'multiple-choice',
        symptom_category: 'triggers',
        options: [
          { label: { en: 'Sleep deprivation or irregular sleep schedules', ar: 'قلة النوم أو عدم انتظام مواعيد النوم' }, value: 'sleep_deprivation' },
          { label: { en: 'Oversleeping or sleeping in on weekends', ar: 'النوم الزائد أو النوم المتأخر في عطلة نهاية الأسبوع' }, value: 'oversleeping' },
          { label: { en: 'High psychological stress or anxiety', ar: 'التوتر النفسي الشديد أو القلق' }, value: 'psychological_stress' },
          { label: { en: 'Stress "let-down" (relaxation after a high-stress period / weekend migraine)', ar: 'الانخفاض المفاجئ للتوتر (الاسترخاء بعد فترة ضغط / صداع نهاية الأسبوع)' }, value: 'stress_letdown' },
          { label: { en: 'Dehydration or skipping meals / fasting', ar: 'الجفاف أو تفويت الوجبات / الصيام' }, value: 'dehydration_fasting' },
          { label: { en: 'Weather, humidity, or barometric pressure changes', ar: 'تغيرات الطقس أو الرطوبة أو الضغط الجوي' }, value: 'weather_barometric' },
          { label: { en: 'Bright sunlight, glares, or flickering lights', ar: 'أشعة الشمس الساطعة، التوهج، أو الأضواء الخافقة' }, value: 'bright_lights' },
          { label: { en: 'Loud noises or noisy environments', ar: 'الأصوات العالية أو البيئات الصاخبة' }, value: 'loud_noises' },
          { label: { en: 'Strong odors (perfumes, smoke, cleaning chemicals)', ar: 'الروائح القوية (العطور، الدخان، مواد التنظيف)' }, value: 'strong_odors' },
          { label: { en: 'Specific foods (aged cheese, cured meats/nitrates, chocolate, MSG)', ar: 'أطعمة معينة (الأجبان المعتقة، اللحوم المصنعة/النترات، الشوكولاتة، الملح الصيني)' }, value: 'specific_foods' },
          { label: { en: 'Alcohol (especially red wine or beer)', ar: 'الكحوليات (خاصة النبيذ الأحمر أو البيرة)' }, value: 'alcohol' },
          { label: { en: 'Caffeine intake excess OR caffeine withdrawal', ar: 'الإفراط في الكافيين أو الانقطاع عنه' }, value: 'caffeine' },
          { label: { en: 'Neck strain, posture issues, or physical exertion', ar: 'إجهاد الرقبة، وضعية الجلوس، أو المجهود البدني' }, value: 'neck_strain_exertion' },
          { label: { en: 'Hormonal fluctuations (menstruation/ovulation)', ar: 'التغيرات الهرمونية (الحيض/الإباضة)' }, value: 'hormonal' },
          { label: { en: 'None identified / Not sure', ar: 'لا يوجد محفزات محددة / غير أستطيع التحديد' }, value: 'none' },
        ]
      },
      {
        id: 'past_surgeries',
        sectionId: 'medical_history_lifestyle',
        question_text: { en: 'Have you ever had any of the following surgeries? (Select all that apply)', ar: 'هل أجريت أيًا من العمليات الجراحية التالية؟ (اختر كل ما ينطبق)' },
        type: 'multiple-choice',
        symptom_category: 'medical_history',
        options: [
          { label: { en: 'Head or Brain surgery / Procedure', ar: 'جراحة أو إجراء في الرأس أو الدماغ' }, value: 'head_surgery' },
          { label: { en: 'Neck, Cervical Spine, or Back surgery', ar: 'جراحة في الرقبة أو العمود الفقري العنقي' }, value: 'neck_surgery' },
          { label: { en: 'Sinus or Nasal surgery (e.g. Septoplasty)', ar: 'جراحة الجيوب الأنفية أو الحاجز الأفي' }, value: 'sinus_surgery' },
          { label: { en: 'Dental, Jaw, or TMJ procedure (wisdom teeth, jaw realignment)', ar: 'جراحة أو إجراء في الأسنان أو الفك (ضرس العقل، تعديل الفك)' }, value: 'dental_surgery' },
          { label: { en: 'None of the above', ar: 'لا شيء مما سبق' }, value: 'none' },
          { label: { en: 'Other surgery', ar: 'جراحة أخرى' }, value: 'other' },
        ]
      },
      {
        id: 'past_surgeries_other',
        sectionId: 'medical_history_lifestyle',
        question_text: { en: 'If other, please list the surgery and year:', ar: 'إذا كانت الإجابة جراحة أخرى، يرجى ذكرها مع السنة:' },
        type: 'textarea',
        symptom_category: 'medical_history',
        dependsOn: { questionId: 'past_surgeries', expectedValue: 'other' },
        placeholder: { en: 'E.g., Ear surgery (2018)', ar: 'مثال: جراحة بالأذن (2018)' },
      },
      {
        id: 'medical_conditions',
        sectionId: 'medical_history_lifestyle',
        question_text: { en: 'Have you been formally diagnosed with any of these co-existing conditions? (Select all that apply)', ar: 'هل تم تشخيصك رسمياً بأي من الحالات الطبية التالية؟ (اختر كل ما ينطبق)' },
        type: 'multiple-choice',
        symptom_category: 'medical_history',
        options: [
          { label: { en: 'High Blood Pressure (Hypertension)', ar: 'ارتفاع ضغط الدم' }, value: 'hypertension' },
          { label: { en: 'Anxiety or Clinical Depression', ar: 'القلق النفسي أو الاكتئاب الطبي' }, value: 'anxiety_depression' },
          { label: { en: 'Chronic Sinusitis or Allergic Rhinitis', ar: 'التهاب الجيوب الأنفية المزمن أو الحساسية' }, value: 'sinusitis' },
          { label: { en: 'Thyroid Disorder (Hypo- or Hyperthyroidism)', ar: 'اضطراب الغدة الدرقية (قصور أو فرط نشاط)' }, value: 'thyroid' },
          { label: { en: 'Sleep Apnea, Sleep Disturbances, or Chronic Insomnia', ar: 'انقطاع التنفس أثناء النوم أو الأرق المزمن' }, value: 'sleep_apnea' },
          { label: { en: 'Fibromyalgia or Chronic Fatigue Syndrome', ar: 'متلازمة الألم العضلي الليفي (فيبروميالجيا) أو التعب المزمن' }, value: 'fibromyalgia' },
          { label: { en: 'TMJ (Temporomandibular Jaw) dysfunction or Teeth Grinding (Bruxism)', ar: 'اضطراب المفصل الفكي الصدغي أو صرير الأسنان' }, value: 'tmj' },
          { label: { en: 'IBS (Irritable Bowel Syndrome) or GI Reflux', ar: 'القولون العصبي أو ارتجاع المريء' }, value: 'ibs' },
          { label: { en: 'Raynaud\'s phenomenon / Cold sensitivity in hands', ar: 'ظاهرة رينو / حساس المفرطة لبرودة الأطراف' }, value: 'raynauds' },
          { label: { en: 'None of the above', ar: 'لا شيء مما سبق' }, value: 'none' },
          { label: { en: 'Other condition', ar: 'حالة طبية أخرى' }, value: 'other' },
        ]
      },
      {
        id: 'medical_conditions_other',
        sectionId: 'medical_history_lifestyle',
        question_text: { en: 'If other medical conditions, please list:', ar: 'إذا كانت هناك حالات طبية أخرى، يرجى ذكرها:' },
        type: 'textarea',
        symptom_category: 'medical_history',
        dependsOn: { questionId: 'medical_conditions', expectedValue: 'other' },
        placeholder: { en: 'E.g., Diabetes, Asthma, Epilepsy', ar: 'مثال: السكري، الربو، الصرع' },
      },
      {
        id: 'regular_medications',
        sectionId: 'medical_history_lifestyle',
        question_text: { en: 'Do you take any regular daily medications (excluding acute headache pain relievers)? (Select all that apply)', ar: 'هل تتناول أي أدوية يومية بانتظام (باستثناء مسكنات الصداع الحادة)؟ (اختر كل ما ينطبق)' },
        type: 'multiple-choice',
        symptom_category: 'medical_history',
        options: [
          { label: { en: 'Blood pressure or heart medication', ar: 'أدوية ضغط الدم أو القلب' }, value: 'bp_meds' },
          { label: { en: 'Antidepressants or anti-anxiety medications', ar: 'مضادات الاكتئاب أو مزيلات القلق' }, value: 'psych_meds' },
          { label: { en: 'Hormone therapy (Thyroid, Estrogen, Progesterone, HRT)', ar: 'العلاج الهرموني (الغدة الدرقية، الاستروجين، البروجسترون)' }, value: 'hormone_therapy' },
          { label: { en: 'Chronic pain medications for other body areas', ar: 'مسكنات للألم المزمن في أجزاء أخرى من الجسم' }, value: 'other_painkillers' },
          { label: { en: 'None of the above', ar: 'لا شيء مما سبق' }, value: 'none' },
          { label: { en: 'Other regular medications', ar: 'أدوية منتظمة أخرى' }, value: 'other' },
        ]
      },
      {
        id: 'regular_medications_other',
        sectionId: 'medical_history_lifestyle',
        question_text: { en: 'If other, please list the medication names and dosages if known:', ar: 'إذا كانت هناك أدوية أخرى، يرجى ذكر أسماء الأدوية والجرعات إن أمكن:' },
        type: 'textarea',
        symptom_category: 'medical_history',
        dependsOn: { questionId: 'regular_medications', expectedValue: 'other' },
        placeholder: { en: 'E.g., Metformin 500mg, Levothyroxine 75mcg', ar: 'مثال: ميتفورمين 500مج، ليفوثيروكسين 75ميكروجيرام' },
      },
    ]
  },
  {
    id: 'headache_basics',
    title: { en: '3. General Headache Frequency & Evolution Pattern', ar: '٣. النمط العام لتكرار الصداع وتطوره' },
    description: { en: 'Evaluating monthly headache burden, age of onset, and temporal progression pattern.', ar: 'تقييم عبء الصداع الشهري، عمر البداية، ونمط التطور بمرور الوقت.' },
    questions: [
      {
        id: 'headache_frequency',
        sectionId: 'headache_basics',
        question_text: { en: 'On average, on how many days per month do you experience ANY type of headache?', ar: 'في المتوسط، في كم يوماً بالشهر تعاني من أي نوع من الصداع؟' },
        type: 'number',
        min: 0, max: 30,
        symptom_category: 'frequency',
        placeholder: { en: 'E.g., 8', ar: 'مثال: 8' },
        validation: (value) => (value !== undefined && Number(value) >= 0 && Number(value) <= 30 ? null : 'Enter days per month (0-30)'),
      },
      {
        id: 'headache_onset_age',
        sectionId: 'headache_basics',
        question_text: { en: 'At what age did your recurrent headaches first begin?', ar: 'في أي عمر بدأ الصداع المتكرر بالظهور لأول مرة؟' },
        type: 'number',
        min: 1, max: 100,
        symptom_category: 'onset',
        placeholder: { en: 'E.g., 18', ar: 'مثال: 18' },
      },
      {
        id: 'lifetime_headache_attacks',
        sectionId: 'headache_basics',
        question_text: { en: 'How many headache attacks have you experienced in your lifetime?', ar: 'كم عدد نوبات الصداع التي تعرضت لها في حياتك؟' },
        type: 'single-choice',
        symptom_category: 'lifetime_attacks',
        options: [
          { label: { en: 'Less than 5 attacks (1 to 4)', ar: 'أقل من 5 نوبات (1 إلى 4)' }, value: '1_to_4' },
          { label: { en: 'At least 5 attacks or more', ar: '5 نوبات أو أكثر' }, value: '5_or_more' },
          { label: { en: "I don't know / Not sure", ar: 'لا أعلم / غير متأكد' }, value: 'unknown' },
        ],
      },
      {
        id: 'attack_progression',
        sectionId: 'headache_basics',
        question_text: { en: 'How has your headache pattern evolved over the past year?', ar: 'كيف تطور نمط الصداع لديك خلال العام الماضي؟' },
        type: 'single-choice',
        symptom_category: 'progression',
        options: [
          { label: { en: 'Stable and predictable frequency for years', ar: 'مستقر ومنتظم بنفس التكرار منذ سنوات' }, value: 'stable' },
          { label: { en: 'Gradually becoming more frequent over recent months', ar: 'يزداد تكراره تدريجياً خلال الأشهر الأخيرة' }, value: 'gradually_increasing' },
          { label: { en: 'Sudden, recent onset or dramatic pattern change in recent weeks', ar: 'بداية مفاجئة أو تغير دراماتيكي في النمط خلال الأسابيع الأخيرة' }, value: 'sudden_change' },
          { label: { en: "I don't know / Not sure", ar: 'لا أعلم / غير متأكد' }, value: 'unknown' },
        ]
      },
      {
        id: 'first_or_worst',
        sectionId: 'headache_basics',
        question_text: { en: 'Is this current headache pattern the "first" or "worst" headache of your life?', ar: 'هل نمط الصداع الحالي هو "أول" أو "أسوأ" صداع في حياتك؟' },
        type: 'yes-no',
        symptom_category: 'severity_pattern',
      },
      {
        id: 'thunderclap_onset',
        sectionId: 'headache_basics',
        question_text: { en: 'CRITICAL: Have you ever experienced a headache that reached maximum severe intensity in LESS THAN 1 MINUTE (like a sudden explosion or lightning bolt)?', ar: 'هام جداً: هل سبق لك أن عانيت من صداع وصل إلى أقصى درجات الشدة في أقل من دقيقة واحدة (مثل انفجار مفاجئ أو صاعقة)؟' },
        type: 'yes-no',
        symptom_category: 'RedFlags_Thunderclap',
      },
    ],
  },
  {
    id: 'migraine_characteristics',
    title: { en: '4. Clinical Attack Characteristics (ICHD-3 Criteria)', ar: '٤. الخصائص السريرية للنوبة (معايير ICHD-3)' },
    description: { en: 'Detailed analysis of a typical severe headache attack according to ICHD-3 guidelines.', ar: 'تحليل دقيق لنوبة الصداع الشديدة النموذجية وفقاً للتصنيف الدولي للصداع ICHD-3.' },
    questions: [
      {
        id: 'duration',
        sectionId: 'migraine_characteristics',
        question_text: { en: 'When you have a severe attack, how long does the pain typically last if untreated or treated unsuccessfully?', ar: 'عندما تصاب بنوبة شديدة، كم من الوقت يستمر الألم عادةً إذا لم يُعالج أو عُولج دون جدوى؟' },
        type: 'single-choice',
        options: [
          { label: { en: 'Less than 30 minutes', ar: 'أقل من 30 دقيقة' }, value: '<30min' },
          { label: { en: '30 minutes to 4 hours', ar: 'من 30 دقيقة إلى 4 ساعات' }, value: '30min-4hr' },
          { label: { en: '4 to 72 hours (1 to 3 days)', ar: 'من 4 إلى 72 ساعة (1 إلى 3 أيام)' }, value: '4-72hr' },
          { label: { en: 'More than 72 hours (>3 days continuously / status migrainosus)', ar: 'أكثر من 72 ساعة (أكثر من 3 أيام متواصلة)' }, value: '>72hr' },
          { label: { en: "I don't know / Not sure", ar: 'لا أعلم / غير متأكد' }, value: 'unknown' },
        ],
        symptom_category: 'duration',
      },
      {
        id: 'quality',
        sectionId: 'migraine_characteristics',
        question_text: { en: 'How would you describe the specific quality of the headache pain? (Select all that apply)', ar: 'كيف تصف طبيعة ألم الصداع المحددة؟ (اختر كل ما ينطبق)' },
        type: 'multiple-choice',
        options: [
          { label: { en: 'Pulsating or throbbing (rhythmic beating with pulse)', ar: 'نابض أو خافق (ينبض مع ضربات القلب)' }, value: 'pulsating' },
          { label: { en: 'Pressing or tightening (like a vice or tight band around head)', ar: 'ضاغط أو مشدود (مثل طوق أو عصابة مشدودة حول الرأس)' }, value: 'pressing' },
          { label: { en: 'Stabbing, sharp, or "ice-pick" pain', ar: 'طعن أو حاد أو ألم شبيه بوخز الإبر' }, value: 'stabbing' },
          { label: { en: 'Burning or searing sensation', ar: 'حارق أو لافح' }, value: 'burning' },
          { label: { en: 'Dull ache / Constant heavy pressure', ar: 'ألم خفيف مستمر / ضغط ثقيل' }, value: 'dull' },
          { label: { en: "I don't know / Not sure", ar: 'لا أعلم / غير متأكد' }, value: 'unknown' },
        ],
        symptom_category: 'quality',
      },
      {
        id: 'location',
        sectionId: 'migraine_characteristics',
        question_text: { en: 'Where is the headache pain located during a typical attack? (Select all that apply)', ar: 'أين يقع ألم الصداع أثناء النوبة النموذجية؟ (اختر كل ما ينطبق)' },
        type: 'multiple-choice',
        options: [
          { label: { en: 'Strictly on ONE side of the head (Unilateral)', ar: 'في جانب واحد فقط من الرأس (أحادي الجانب)' }, value: 'unilateral' },
          { label: { en: 'Switches sides between different attacks', ar: 'يتبادل الجوانب من نوبة إلى أخرى' }, value: 'alternating_sides' },
          { label: { en: 'On BOTH sides of the head (Bilateral)', ar: 'في كلا جانبي الرأس (ثنائي الجانب)' }, value: 'bilateral' },
          { label: { en: 'Frontal area / Forehead', ar: 'مقدمة الرأس / الجبهة' }, value: 'frontal' },
          { label: { en: 'Temples (one or both sides)', ar: 'الصدغين (جانب واحد أو كلاهما)' }, value: 'temporal' },
          { label: { en: 'Behind or around one eye (Periorbital)', ar: 'خلف أو حول عين واحدة' }, value: 'periorbital' },
          { label: { en: 'Back of the head (Occipital) or upper neck', ar: 'مؤخرة الرأس أو أعلى الرقبة' }, value: 'occipital' },
          { label: { en: "I don't know / Not sure", ar: 'لا أعلم / غير متأكد' }, value: 'unknown' },
        ],
        symptom_category: 'location',
      },
      {
        id: 'severity_vas',
        sectionId: 'migraine_characteristics',
        question_text: { en: 'On a scale from 0 to 10 (0 = no pain, 10 = worst pain imaginable), how severe is a typical bad attack?', ar: 'على مقياس من 0 إلى 10 (0 = لا يوجد ألم، 10 = أسوأ ألم ممكن)، ما مدى شدة النوبة النموذجية؟' },
        type: 'vas',
        min: 0, max: 10,
        symptom_category: 'severity',
      },
      {
        id: 'aggravation_activity',
        sectionId: 'migraine_characteristics',
        question_text: { en: 'Is the pain significantly aggravated by routine physical activity (e.g., walking, climbing stairs, bending over)?', ar: 'هل يتفاقم الألم بشكل ملحوظ بسبب النشاط البدني الروتيني (مثل المشي، صعود السلالم، أو الانحناء)؟' },
        type: 'yes-no',
        symptom_category: 'aggravation',
      },
      {
        id: 'behavioral_response',
        sectionId: 'migraine_characteristics',
        question_text: { en: 'What is your natural instinct or behavioral need during a severe headache attack?', ar: 'ما هي رغبتك أو سلوكك الطبيعي أثناء نوبة الصداع الشديدة؟' },
        type: 'single-choice',
        symptom_category: 'behavioral_response',
        options: [
          { label: { en: 'Need to lie down still in a dark, quiet room', ar: 'الحاجة الماسة للاستلقاء بلا حركة في غرفة مظلمة وهادئة' }, value: 'lie_down_dark' },
          { label: { en: 'Agitated, restless, pacing the floor, or rocking back and forth', ar: 'شعور بالقلق الشديد والحركة المستمرة أو المشي جيئة وذهاباً' }, value: 'restless_pacing' },
          { label: { en: 'Able to continue normal light daily activities without lying down', ar: 'القدرة على مواصلة الأنشطة الخفيفة العادية دون الحاجة للاستلقاء' }, value: 'continue_activity' },
          { label: { en: "I don't know / Not sure", ar: 'لا أعلم / غير متأكد' }, value: 'unknown' },
        ]
      }
    ],
  },
  {
    id: 'associated_symptoms',
    title: { en: '5. Associated Symptoms & Sensory Hypersensitivity', ar: '٥. الأعراض المصاحبة وفرط الحساسية الحسية' },
    description: { en: 'Evaluating gastrointestinal, sensory, scalp, and vestibular symptoms occurring during attacks.', ar: 'تقييم الأعراض الهضمية، والحسية، وحساسية فروة الرأس، والدوار أثناء النوبات.' },
    questions: [
      {
        id: 'nausea_vomiting',
        sectionId: 'associated_symptoms',
        question_text: { en: 'Do you experience nausea and/or vomiting during your headache attacks?', ar: 'هل تعاني من الغثيان و/أو القيء أثناء نوبات الصداع؟' },
        type: 'single-choice',
        options: [
          { label: { en: 'No nausea or vomiting', ar: 'لا يوجد غثيان أو قيء' }, value: 'no' },
          { label: { en: 'Nausea only (feeling sick to stomach)', ar: 'غثيان فقط (شعور بالغثيان في المعدة)' }, value: 'nausea_only' },
          { label: { en: 'Vomiting (with or without nausea)', ar: 'قيء (مع أو بدون غثيان)' }, value: 'vomiting' },
          { label: { en: "I don't know / Not sure", ar: 'لا أعلم / غير متأكد' }, value: 'unknown' },
        ],
        symptom_category: 'gastrointestinal',
      },
      {
        id: 'photophobia_phonophobia',
        sectionId: 'associated_symptoms',
        question_text: { en: 'Do you experience hypersensitivity to light (photophobia) and/or sound (phonophobia)?', ar: 'هل تعاني من حساسيه مفرطة للضوء (رهاب الضوء) و/أو للصوت (رهاب الصوت)؟' },
        type: 'single-choice',
        options: [
          { label: { en: 'Neither light nor sound sensitivity', ar: 'لا توجد حساسية للضوء ولا للصوت' }, value: 'none' },
          { label: { en: 'Sensitivity to light only (prefer dark sunglasses/blinds)', ar: 'حساسية للضوء فقط (تفضيل النظارات المظلمة/إغلاق الستائر)' }, value: 'photophobia_only' },
          { label: { en: 'Sensitivity to sound only (prefer absolute quiet)', ar: 'حساسية للصوت فقط (تفضيل الهدوء التام)' }, value: 'phonophobia_only' },
          { label: { en: 'BOTH light AND sound sensitivity', ar: 'حساسية لكل من الضوء والصوت معاً' }, value: 'both' },
          { label: { en: "I don't know / Not sure", ar: 'لا أعلم / غير متأكد' }, value: 'unknown' },
        ],
        symptom_category: 'sensory_sensitivity',
      },
      {
        id: 'osmophobia',
        sectionId: 'associated_symptoms',
        question_text: { en: 'Osmophobia: Do strong smells, perfumes, cooking odors, or cigarette smoke become intolerable or make you nauseous during an attack?', ar: 'رهاب الروائح: هل تجد أن الروائح القوية، العطور، روائح الطهي، أو الدخان تصبح غير مطاقة أو تسبب لك الغثيان أثناء الصداع؟' },
        type: 'yes-no',
        symptom_category: 'sensory_sensitivity',
      },
      {
        id: 'cutaneous_allodynia',
        sectionId: 'associated_symptoms',
        question_text: { en: 'Cutaneous Allodynia: Does your scalp, face, or neck feel painfully sensitive to normal light touch (e.g. hair brushing, washing face, wearing glasses or earrings, or resting head on a pillow) during a headache?', ar: 'فرط الحساسية الجلدية (Allodynia): هل تصبح فروة رأسك أو وجهك أو رقبتك مؤلمة عند اللمس الخفيف العادي (مثل تمشيط الشعر، غسل الوجه، ارتداء النظارات أو الأقراط، أو الاستلقاء على الوسادة) أثناء الصداع؟' },
        type: 'yes-no',
        symptom_category: 'allodynia',
      },
      {
        id: 'vestibular_symptoms',
        sectionId: 'associated_symptoms',
        question_text: { en: 'Vestibular Symptoms: Do you experience vertigo (spinning sensation), motion sensitivity, unsteadiness, or spatial disorientation before or during headaches?', ar: 'أعراض الدوار والدوخة: هل تعاني من الدوار (شعور بدوران الغرفة)، حساسية الحركة، عدم الاتزان، أو التوهان المكايني قبل أو أثناء الصداع؟' },
        type: 'yes-no',
        symptom_category: 'vestibular',
      }
    ],
  },
  {
    id: 'aura_symptoms',
    title: { en: '6. Prodrome, Neurological Aura & Postdrome', ar: '٦. الأعراض البادرة، الأورة العصبية والإنهاك اللاحق' },
    description: { en: 'Assessing warning signs before the headache, neurological aura phenomena, and recovery phase.', ar: 'تقييم علامات التحذير قبل الصداع، ظاهرة الأورة العصبية، ومرحلة التعافي.' },
    questions: [
      {
        id: 'aura_explanation',
        sectionId: 'aura_symptoms',
        type: 'info',
        symptom_category: 'aura_info',
        question_text: {
          en: React.createElement('div', { className: "text-sm text-slate-300" },
            React.createElement('p', { className: "font-semibold text-blue-300 mb-2" }, 'Neurological Phases of a Migraine Attack:'),
            React.createElement('ul', { className: "list-disc list-inside space-y-1.5" },
              React.createElement('li', null, React.createElement('strong', null, 'Prodrome (Premonitory):'), " Subtle physical/emotional warning signs hours or up to 2 days BEFORE headache onset."),
              React.createElement('li', null, React.createElement('strong', null, 'Aura:'), " Reversible neurological symptoms (visual, sensory, speech) developing over 5-20 min and lasting <60 min right before or during headache."),
              React.createElement('li', null, React.createElement('strong', null, 'Postdrome ("Migraine Hangover"):'), " Feeling drained, foggy, or exhausted for 24-48 hours AFTER the pain stops.")
            )
          ),
          ar: React.createElement('div', { className: "text-sm text-slate-300 text-right", dir: "rtl" },
            React.createElement('p', { className: "font-semibold text-blue-300 mb-2" }, 'المراحل العصبية لنوبة الشقيقة (الصداع النصفي):'),
            React.createElement('ul', { className: "list-disc list-inside space-y-1.5" },
              React.createElement('li', null, React.createElement('strong', null, 'المرحلة البادرة (Prodrome):'), " علامات تحذيرية بدنية أو نفسية خفيفة تسبق الصداع بساعات أو يومين."),
              React.createElement('li', null, React.createElement('strong', null, 'الأورة العصبية (Aura):'), " أعراض عصبية مؤقتة (بصرية، حسية، نطقية) تتطور خلال 5-20 دقيقة وتستمر أقل من 60 دقيقة قبل الصداع أو أثناءه."),
              React.createElement('li', null, React.createElement('strong', null, 'إنهاك ما بعد النوبة (Postdrome):'), " الشعور بالإرهاق، التشوش الذهني، أو الإنهاك لمدة 24-48 ساعة بعد انتهاء الألم.")
            )
          )
        },
      },
      {
        id: 'prodrome_symptoms',
        sectionId: 'aura_symptoms',
        question_text: { en: 'Do you experience any of these warning symptoms in the hours or days BEFORE a headache starts? (Select all that apply)', ar: 'هل تعاني من أي من أعراض التحذير هذه في الساعات أو الأيام التي تسبق بدء الصداع؟ (اختر كل ما ينطبق)' },
        type: 'multiple-choice',
        symptom_category: 'prodrome',
        options: [
          { label: { en: 'Uncontrollable repetitive yawning', ar: 'تثاؤب متكرر غير قادر على التحكم فيه' }, value: 'yawning' },
          { label: { en: 'Neck stiffness or discomfort', ar: 'تيبس أو عدم راحة في الرقبة' }, value: 'neck_stiffness' },
          { label: { en: 'Specific intense food cravings (sweets, salt, carbs)', ar: 'رغبة شديدة في تناول أطعمة معينة (حلويات، مالحة)' }, value: 'food_cravings' },
          { label: { en: 'Sudden mood changes (irritability, euphoria, depression)', ar: 'تغيرات مزاجية مفاجئة (عصبية، نشوة، إحباط)' }, value: 'mood_changes' },
          { label: { en: 'Fluid retention or increased urination frequency', ar: 'احتباس السوائل أو كثرة التبول' }, value: 'fluid_retention' },
          { label: { en: 'Extreme fatigue or mental sluggishness', ar: 'تعب شديد أو خمول ذهني' }, value: 'extreme_fatigue' },
          { label: { en: 'None / No noticeable warning signs', ar: 'لا توجد علامات تحذيرية ملحوظة' }, value: 'none' },
          { label: { en: "I don't know / Not sure", ar: 'لا أعلم / غير متأكد' }, value: 'unknown' },
        ]
      },
      {
        id: 'has_aura',
        sectionId: 'aura_symptoms',
        question_text: { en: 'Do you ever experience temporary, fully reversible neurological symptoms (Aura) right before or during your headaches?', ar: 'هل تشعر بأي أعراض عصبية مؤقتة وقابلة للشفاء تماماً (أورة) مباشرة قبل الصداع أو أثناءه؟' },
        type: 'yes-no',
        symptom_category: 'aura_presence',
      },
      {
        id: 'aura_visual',
        sectionId: 'aura_symptoms',
        question_text: { en: 'Visual Aura: Flashing lights, shimmering zig-zag lines, fortification spectra, blind spots (scotoma), or visual distortion?', ar: 'الأورة البصرية: أضواء وامضة، خطوط متعرجة لامعة، بقع عمياء، أو تشوه في الرؤية؟' },
        type: 'yes-no',
        symptom_category: 'aura_type',
        dependsOn: { questionId: 'has_aura', expectedValue: 'yes' },
      },
      {
        id: 'aura_sensory',
        sectionId: 'aura_symptoms',
        question_text: { en: 'Sensory Aura: Tingling, pins-and-needles starting in hand/fingers and creeping slowly up the arm to the face/tongue, followed by numbness?', ar: 'الأورة الحسية: وخز أو تنميل يبدأ في اليد/الأصابع وينتشر ببطء إلى الذراع والوجه/اللسان، يليه خدر؟' },
        type: 'yes-no',
        symptom_category: 'aura_type',
        dependsOn: { questionId: 'has_aura', expectedValue: 'yes' },
      },
      {
        id: 'aura_speech',
        sectionId: 'aura_symptoms',
        question_text: { en: 'Speech/Language Aura: Difficulty finding words, slurred speech, or temporary inability to articulate words?', ar: 'أورة الكلام/اللغة: صعوبة العثور على الكلمات، كلام متداخل، أو ثقل مؤقت في اللسان؟' },
        type: 'yes-no',
        symptom_category: 'aura_type',
        dependsOn: { questionId: 'has_aura', expectedValue: 'yes' },
      },
      {
        id: 'aura_motor',
        sectionId: 'aura_symptoms',
        question_text: { en: 'Motor Aura: True physical weakness or heaviness in the arm or leg on one side of the body? (Hemiplegic type)', ar: 'الأورة الحركية: ضعف بدني حقيقي أو ثقل في الذراع أو الساق على جانب واحد من الجسم؟ (نوع الصداع النصفي الفالجي)' },
        type: 'yes-no',
        symptom_category: 'aura_type',
        dependsOn: { questionId: 'has_aura', expectedValue: 'yes' },
      },
      {
        id: 'lifetime_aura_attacks',
        sectionId: 'aura_symptoms',
        question_text: { en: 'How many aura attacks have you experienced in your lifetime?', ar: 'كم عدد نوبات الأورة التي تعرضت لها في حياتك؟' },
        type: 'single-choice',
        symptom_category: 'lifetime_aura_attacks',
        dependsOn: { questionId: 'has_aura', expectedValue: 'yes' },
        options: [
          { label: { en: '1 attack', ar: 'نوبة واحدة' }, value: '1' },
          { label: { en: 'At least 2 attacks or more', ar: 'نوبتان أو أكثر' }, value: '2_or_more' },
          { label: { en: "I don't know / Not sure", ar: 'لا أعلم / غير متأكد' }, value: 'unknown' },
        ],
      },
      {
        id: 'aura_duration',
        sectionId: 'aura_symptoms',
        question_text: { en: 'How long do your aura symptoms typically last?', ar: 'كم من الوقت تستمر أعراض الأورة لديك عادةً؟' },
        type: 'single-choice',
        options: [
          { label: { en: 'Less than 5 minutes', ar: 'أقل من 5 دقائق' }, value: '<5min' },
          { label: { en: '5 to 60 minutes (standard ICHD-3 aura duration)', ar: 'من 5 إلى 60 دقيقة (المدة القياسية للأورة وفق ICHD-3)' }, value: '5-60min' },
          { label: { en: 'More than 60 minutes (prolonged aura)', ar: 'أكثر من 60 دقيقة (أورة ممتدة)' }, value: '>60min' },
          { label: { en: "I don't know / Not sure", ar: 'لا أعلم / غير متأكد' }, value: 'unknown' },
        ],
        symptom_category: 'aura_duration',
        dependsOn: { questionId: 'has_aura', expectedValue: 'yes' },
      },
      {
        id: 'aura_headache_timing',
        sectionId: 'aura_symptoms',
        question_text: { en: 'How does the aura timing relate to the headache pain?', ar: 'كيف يرتبط توقيت الأورة ببدء ألم الصداع؟' },
        type: 'single-choice',
        options: [
          { label: { en: 'Aura occurs BEFORE the headache starts (usually within 60 min)', ar: 'تحدث الأورة قَبل بدء الصداع (عادةً خلال 60 دقيقة)' }, value: 'before' },
          { label: { en: 'Aura continues DURING the headache pain', ar: 'تستمر الأورة أثناء ألم الصداع' }, value: 'during' },
          { label: { en: 'Aura occurs WITHOUT any headache following (silent aura)', ar: 'تحدث الأورة دون حدوث أي صداع بعدها (أورة صامتة)' }, value: 'no_headache' },
          { label: { en: "I don't know / Not sure", ar: 'لا أعلم / غير متأكد' }, value: 'unknown' },
        ],
        symptom_category: 'aura_headache_relation',
        dependsOn: { questionId: 'has_aura', expectedValue: 'yes' },
      },
      {
        id: 'auraGradualSpread',
        sectionId: 'aura_symptoms',
        question_text: {
          en: 'Does at least one aura symptom spread gradually over 5 minutes or more?',
          ar: 'هل ينتشر عرض واحد على الأقل من أعراض الأورة تدريجيًا على مدى ٥ دقائق أو أكثر؟'
        },
        type: 'yes-no',
        symptom_category: 'aura_characteristics',
        dependsOn: { questionId: 'has_aura', expectedValue: 'yes' },
      },
      {
        id: 'auraSuccessiveSymptoms',
        sectionId: 'aura_symptoms',
        question_text: {
          en: 'Do two or more different aura symptoms occur in succession (one after the other)?',
          ar: 'هل تحدث نوبتان أو أكثر من أعراض الأورة المختلفة بالتتابع (عرض يلي الآخر)؟'
        },
        type: 'yes-no',
        symptom_category: 'aura_characteristics',
        dependsOn: { questionId: 'has_aura', expectedValue: 'yes' },
      },
      {
        id: 'auraPositiveSymptom',
        sectionId: 'aura_symptoms',
        question_text: {
          en: 'Is at least one aura symptom positive (e.g. flickering lights, shimmering zig-zags, spots, or pins and needles/tingling)?',
          ar: 'هل يتضمن عرض واحد على الأقل ظاهرة إيجابية (مثل أضواء وامضة، خطوط متعرجة لامعة، أو وخز/تنميل إيجابي)؟'
        },
        type: 'yes-no',
        symptom_category: 'aura_characteristics',
        dependsOn: { questionId: 'has_aura', expectedValue: 'yes' },
      },
      {
        id: 'auraUnilateralSymptom',
        sectionId: 'aura_symptoms',
        question_text: {
          en: 'Is at least one visual or sensory aura symptom clearly unilateral (affecting only one side of your field of vision or body)?',
          ar: 'هل يوجد عرض بصري أو حسي واحد على الأقل يحدث في جانب واحد فقط (يؤثر على نصف مجال الرؤية أو جانب واحد من الجسم)؟'
        },
        type: 'yes-no',
        symptom_category: 'aura_characteristics',
        dependsOn: { questionId: 'has_aura', expectedValue: 'yes' },
      },
      {
        id: 'postdrome_symptoms',
        sectionId: 'aura_symptoms',
        question_text: { en: 'Do you experience "Migraine Hangover" (Postdrome) symptoms after the headache pain resolves? (Select all that apply)', ar: 'هل تعاني من أعراض "إنهاك ما بعد النوبة" (Postdrome) بعد انتهاء ألم الصداع؟ (اختر كل ما ينطبق)' },
        type: 'multiple-choice',
        symptom_category: 'postdrome',
        options: [
          { label: { en: 'Profound physical exhaustion and fatigue', ar: 'إرهاق بدني وإعياء شديد' }, value: 'exhaustion' },
          { label: { en: 'Cognitive fog / Difficulty concentrating or thinking clearly', ar: 'تشوش ذهني / صعوبة في التركيز أو التفكير بوضوح' }, value: 'brain_fog' },
          { label: { en: 'Mild residual head soreness or neck stiffness', ar: 'ألم خفيف متبقي في الرأس أو تيبس بالرقبة' }, value: 'residual_soreness' },
          { label: { en: 'Dizziness or lightheadedness', ar: 'دوخة أو خفة في الرأس' }, value: 'dizziness' },
          { label: { en: 'Feeling unusually refreshed or euphoric (rare)', ar: 'شعور غير عادي بالانتعاش أو النشوة' }, value: 'euphoria' },
          { label: { en: 'None / Immediate full recovery', ar: 'لا يوجد / تعافي كامل ومباشر' }, value: 'none' },
          { label: { en: "I don't know / Not sure", ar: 'لا أعلم / غير متأكد' }, value: 'unknown' },
        ]
      }
    ],
  },
  {
    id: 'differential_diagnosis',
    title: { en: '7. Differential Diagnosis & Trigeminal Autonomic Features', ar: '٧. التشخيص التفريقي والأعراض الاستقلالية' },
    description: { en: 'Differentiating Migraine from Tension-Type, Cluster/TACs, and Medication Overuse Headache (MOH).', ar: 'التمييز بين الصداع النصفي، صداع التوتر، الصداع العنقودي، والصداع الناتج عن الإفراط في المسكنات.' },
    questions: [
      {
        id: 'cluster_orbital_autonomic',
        sectionId: 'differential_diagnosis',
        question_text: { en: 'Cranial Autonomic Features: During severe unilateral attacks (around one eye/temple), do you experience any of the following ON THE SAME SIDE? (Select all that apply)', ar: 'الأعراض الاستقلالية الجمجمية: أثناء النوبات الشديدة أحادية الجانب (حول عين واحدة/الصدغ)، هل تعاني من أي مما يلي على نفس الجانب؟ (اختر كل ما ينطبق)' },
        type: 'multiple-choice',
        symptom_category: 'Cluster_Autonomic',
        options: [
          { label: { en: 'Eye redness (conjunctival injection) or tearing (lacrimation)', ar: 'احمرار العين أو تدميع العين بكثرة' }, value: 'eye_redness_tearing' },
          { label: { en: 'Nasal congestion (stuffy nose) or runny nose (rhinorrhea)', ar: 'انسداد الأنف أو سيلان الأنف' }, value: 'nasal_congestion_rhinorrhea' },
          { label: { en: 'Eyelid swelling (edema) or drooping (ptosis)', ar: 'تورم الجفن أو هبوط الجفن' }, value: 'eyelid_swelling_drooping' },
          { label: { en: 'Forehead or facial sweating / flushing', ar: 'تعرق الجبهة أو الوجه / احمرار الوجه' }, value: 'facial_sweating' },
          { label: { en: 'Constricted pupil in the affected eye (miosis)', ar: 'تضيق حدقة العين المأثورة' }, value: 'miosis' },
          { label: { en: 'Sense of restlessness or agitation (inability to sit still)', ar: 'شعور بالقلق الحركي والتململ (عدم القدرة على الجلوس)' }, value: 'agitation' },
          { label: { en: 'None of the above', ar: 'لا شيء مما سبق' }, value: 'none' },
          { label: { en: "I don't know / Not sure", ar: 'لا أعلم / غير متأكد' }, value: 'unknown' },
        ]
      },
      {
        id: 'tension_pressing_bilateral',
        sectionId: 'differential_diagnosis',
        question_text: { en: 'Tension Pattern Check: Do you also get mild-to-moderate, pressing/tightening headaches on BOTH sides of the head that do NOT cause nausea and do NOT stop you from working?', ar: 'فحص نمط التوتر: هل تعاني أيضاً من صداع خفيف إلى متوسط، ضاغط كالطوق على كلا جانبي الرأس، لا يسبب الغثيان ولا يمنعك من ممارسة عملك؟' },
        type: 'yes-no',
        symptom_category: 'TensionTypeHeadache_Differential',
      },
      {
        id: 'medication_overuse_freq',
        sectionId: 'differential_diagnosis',
        question_text: { en: 'Medication Overuse Screening: On average, on how many days per month do you take acute painkillers or migraine relievers (NSAIDs, Triptans, Opioids, Paracetamol, Excedrin)?', ar: 'فحص الإفراط في الأدوية: في المتوسط، في كم يوماً بالشهر تتناول مسكنات الألم الحادة أو أدوية الصداع (مثل الإيبوبروفين، التريبتانات، البنادول المركب، المخدرات)؟' },
        type: 'number', min: 0, max: 30,
        placeholder: { en: 'Number of days per month', ar: 'عدد الأيام في الشهر' },
        symptom_category: 'MedicationOveruseHeadache_Differential',
      },
      {
        id: 'medication_overuse_type',
        sectionId: 'differential_diagnosis',
        question_text: { en: 'Which specific acute pain medications do you use most frequently?', ar: 'ما هي مسكنات الألم الحادة المحددة التي تستخدمها بأعلى تكرار؟' },
        type: 'textarea',
        placeholder: { en: 'E.g., Sumatriptan 50mg (10 days/mo), Ibuprofen 400mg (15 days/mo)', ar: 'مثال: سوماتريبتان 50مج (10 أيام/شهر)، إيبوبروفين 400مج (15 يوم/شهر)' },
        symptom_category: 'MedicationOveruseHeadache_Differential',
      },
      {
        id: 'medication_overuse_rebound',
        sectionId: 'differential_diagnosis',
        question_text: { en: 'Rebound Pattern: Have you noticed that as you take painkillers more frequently, your headaches have become more frequent, chronic, or harder to treat?', ar: 'نمط الارتداد: هل لاحظت أنه كلما زاد تكرار تناولك للمسكنات، أصبح الصداع أكثر تكراراً، أو مزمناً، أو أصعب في الاستجابة للعلاج؟' },
        type: 'yes-no',
        symptom_category: 'MedicationOveruseHeadache_Differential',
      },
      {
        id: 'past_preventive_treatments',
        sectionId: 'differential_diagnosis',
        question_text: { en: 'Have you ever tried daily PREVENTIVE medications or injections prescribed for headache prevention? (Select all that apply)', ar: 'هل سبق لك تجربة أدوية أو حقن وقائية يومية مخصصة لمنع حدوث الصداع؟ (اختر كل ما ينطبق)' },
        type: 'multiple-choice',
        symptom_category: 'preventive_history',
        options: [
          { label: { en: 'Beta-blockers (e.g., Propranolol, Metoprolol)', ar: 'حاصرات بيتا (مثل بروبرانولول)' }, value: 'beta_blockers' },
          { label: { en: 'Anticonvulsants / Neuromodulators (e.g., Topiramate, Valproate)', ar: 'منظمات الأعصاب / مضادات الصرع (مثل توبيرامات)' }, value: 'anticonvulsants' },
          { label: { en: 'Antidepressants (e.g., Amitriptyline, Venlafaxine)', ar: 'مضادات الاكتئاب الوقائية (مثل أميتريبتيلين)' }, value: 'antidepressants' },
          { label: { en: 'CGRP Monoclonal Antibody Injections (e.g., Aimovig, Ajovy, Emgality)', ar: 'حقن أجسام مضادة لـ CGRP (مثل أيموفيج، أجوفي، إمغاليتي)' }, value: 'cgrp_mabs' },
          { label: { en: 'Oral CGRP Gepants for prevention (e.g., Qulipta, Nurtec)', ar: 'أقراص CGRP الوقائية (مثل كوليبتا)' }, value: 'cgrp_gepants' },
          { label: { en: 'OnabotulinumtoxinA (Botox) medical protocol for chronic migraine', ar: 'حقن البوتوكس الطبي الخاص بالشقيقة المزمنة' }, value: 'botox' },
          { label: { en: 'Daily Supplements (Magnesium, Vitamin B2 Riboflavin, CoQ10)', ar: 'المكملات اليومية (المغنيسيوم، فيتامين ب2 ريبوفلافين)' }, value: 'supplements' },
          { label: { en: 'None / Never tried preventive treatment', ar: 'لم أجرب أي علاج وقائي من قبل' }, value: 'none' },
        ]
      }
    ],
  },
  {
    id: 'red_flags',
    title: { en: '8. Secondary Headache Red Flags (SNOOP10 Criteria)', ar: '٨. علامات الخطر للصداع الثانوي (معايير SNOOP10)' },
    description: { en: 'Screening for potentially serious secondary causes requiring immediate medical evaluation.', ar: 'فحص الأسباب الثانوية الخطيرة التي تستدعي التقييم الطبي الفوري.' },
    questions: [
      {
        id: 'red_flag_systemic_symptoms',
        sectionId: 'red_flags',
        question_text: { en: 'Systemic Symptoms: Have you experienced unexplained fever, night sweats, weight loss, or do you have a history of cancer or immunosuppression/HIV?', ar: 'الأعراض الجهازية: هل عانيت مؤخراً من حمى غير مبررة، تعرق ليلي، فقدان وزن، أو هل لديك تاريخ مرضي مع السرطان أو نقص المناعة؟' },
        type: 'yes-no',
        symptom_category: 'RedFlags_SNOOP',
      },
      {
        id: 'red_flag_neuro_deficits',
        sectionId: 'red_flags',
        question_text: { en: 'Neurological Deficits: Do you have persistent, non-resolving neurological symptoms such as permanent weakness, facial droop, double vision, loss of vision, or balance ataxia?', ar: 'الأعراض العصبية المستمرة: هل تعاني من أعراض عصبية دائمة لا تزول مثل ضعف دائم، ارتخاء بالوجه، رؤية مزدوجة، فقدان الرؤية، أو اختلال التوازن؟' },
        type: 'yes-no',
        symptom_category: 'RedFlags_SNOOP',
      },
      {
        id: 'positional_headache_pattern',
        sectionId: 'red_flags',
        question_text: { en: 'Positional Impact: Which statement best describes how your head/body position affects your headache?', ar: 'تأثير وضعية الجسم: أي من العبارات التالية تصف بدقة كيف تؤثر وضعية جسمك على الصداع؟' },
        type: 'single-choice',
        symptom_category: 'RedFlags_Positional',
        options: [
          {
            value: 'low_pressure_pattern',
            label: {
              en: 'Headache starts/worsens rapidly upon sitting or standing upright, and resolves within 20-30 min of lying flat (Orthostatic / Low CSF pressure pattern)',
              ar: 'يبدأ الصداع أو يتفاقم بسرعة عند الجلوس أو الوقوف، ويزول خلال 20-30 دقيقة من الاستلقاء مسطحاً (نمط انخفاض ضغط السائل النخاعي)'
            }
          },
          {
            value: 'high_pressure_pattern',
            label: {
              en: 'Headache is markedly worse when lying flat, wakes me from sleep, or is accompanied by morning vomiting (High intracranial pressure pattern)',
              ar: 'يزداد الصداع سوءاً بشكل ملحوظ عند الاستلقاء مسطحاً، يوقظني من النوم، أو يصاحبه قيء صباحي (نمط ارتفاع الضغط داخل الجمجمة)'
            }
          },
          {
            value: 'cervicogenic_pattern',
            label: {
              en: 'Headache is directly triggered or reproduced by neck movement, awkward neck posture, or pressing neck muscles',
              ar: 'ينتج الصداع مباشرة عن حركة الرقبة أو وضعية الرقبة المجهدة أو الضغط على عضلات الرقبة'
            }
          },
          {
            value: 'none',
            label: {
              en: 'Body position does not consistently affect my headache',
              ar: 'لا تؤثر وضعية الجسم بشكل مستمر على الصداع'
            }
          },
          {
            value: 'unknown',
            label: {
              en: "I don't know / Not sure",
              ar: 'لا أعلم / غير متأكد'
            }
          }
        ]
      },
      {
        id: 'valsalva_cough_trigger',
        sectionId: 'red_flags',
        question_text: { en: 'Valsalva/Exertion Trigger: Is your headache sharply provoked or intensified by coughing, sneezing, straining, bending forward, or heavy lifting?', ar: 'تحفيز المناورة/المجهود: هل ينجم الصداع أو يشتد بحادة عند السعال، العطس، الانحناء للأمام، أو رفع الأثقال؟' },
        type: 'yes-no',
        symptom_category: 'RedFlags_Valsalva',
      },
      {
        id: 'red_flag_jaw_claudication',
        sectionId: 'red_flags',
        question_text: { en: 'Giant Cell Arteritis Screening (Age > 50): Do you experience jaw pain/fatigue while chewing, scalp tenderness when touching hair, or sudden vision loss?', ar: 'فحص التهاب الشرايين الخلوية العملاقة (للعمر فوق 50): هل تعاني من ألم بالفك عند المضغ، إيلام بفرواة الرأس عند لمس الشعر، أو فقدان بصر مفاجئ؟' },
        type: 'yes-no',
        symptom_category: 'RedFlags_GCA',
        dependsOn: { questionId: 'age', expectedValue: '>50' },
      }
    ],
  },
  {
    id: 'menstrual_history',
    title: { en: '9. Menstrual & Hormonal Headache Link', ar: '٩. العلاقة بين الصداع والدورة الشهرية والهرمونات' },
    description: { en: 'Evaluating hormonal triggers, perimenstrual timing, and ICHD-3 menstrual migraine criteria.', ar: 'تقييم المحفزات الهرمونية، التوقيت حول الحيض، ومعايير الصداع النصفي الطمثي.' },
    questions: [
      {
        id: 'currently_menstruates',
        sectionId: 'menstrual_history',
        question_text: { en: 'Do you currently experience active menstrual periods?', ar: 'هل لديكِ دورة شهرية حالية؟' },
        type: 'yes-no',
        symptom_category: 'menstrual_status',
        dependsOn: { questionId: 'gender_at_birth', expectedValue: 'female' },
      },
      {
        id: 'menarche_age',
        sectionId: 'menstrual_history',
        question_text: { en: 'At what age did your menstrual periods first begin (menarche)?', ar: 'في أي عمر بدأت الدورة الشهرية الأولى (الحيض الأول)؟' },
        type: 'number',
        min: 7, max: 20,
        symptom_category: 'menarche',
        placeholder: { en: 'E.g., 13', ar: 'مثال: 13' },
        dependsOn: { questionId: 'currently_menstruates', expectedValue: 'yes' },
      },
      {
        id: 'cycle_regularity',
        sectionId: 'menstrual_history',
        question_text: { en: 'Are your menstrual cycles predictable and regular in length?', ar: 'هل دورتك الشهرية منتظمة وقابلة للتوقع من حيث الطول؟' },
        type: 'yes-no',
        symptom_category: 'menstrual_cycle',
        dependsOn: { questionId: 'currently_menstruates', expectedValue: 'yes' },
      },
      {
        id: 'cycle_length',
        sectionId: 'menstrual_history',
        question_text: { en: 'What is the average length of your menstrual cycle (from Day 1 of one period to Day 1 of the next)?', ar: 'ما هو المتوسط الزمني لدورتك الشهرية (من اليوم الأول للدورة إلى اليوم الأول للدورة التالية)؟' },
        type: 'number',
        min: 20, max: 45,
        placeholder: { en: 'E.g., 28 days', ar: 'مثال: 28 يوماً' },
        symptom_category: 'menstrual_cycle',
        dependsOn: { questionId: 'cycle_regularity', expectedValue: 'yes' },
      },
      {
        id: 'headache_menstrual_association',
        sectionId: 'menstrual_history',
        question_text: { en: 'Do your headache attacks consistently cluster around your menstrual period?', ar: 'هل تتجمع نوبات الصداع لديكِ بشكل مستمر حول فترة الدورة الشهرية؟' },
        type: 'yes-no',
        symptom_category: 'menstrual_migraine_link',
        dependsOn: { questionId: 'currently_menstruates', expectedValue: 'yes' },
      },
      {
        id: 'headaches_outside_menstrual_period',
        sectionId: 'menstrual_history',
        question_text: { en: 'Subtype Check: In addition to perimenstrual headaches (Days -2 to +3), do you ALSO get headache attacks at other times during the month?', ar: 'تحديد النوع الفرعي: بالإضافة إلى صداع فترة الحيض (الأيام -2 إلى +3)، هل تصابين *أيضاً* بالنوبات في أوقات أخرى خلال باقي الشهر؟' },
        type: 'yes-no',
        symptom_category: 'menstrual_migraine_differentiation',
        dependsOn: { questionId: 'headache_menstrual_association', expectedValue: 'yes' },
      },
      {
        id: 'menstrual_headache_timing_info',
        sectionId: 'menstrual_history',
        type: 'info',
        symptom_category: 'menstrual_migraine_criteria_info',
        dependsOn: { questionId: 'headache_menstrual_association', expectedValue: 'yes' },
        question_text: {
          en: React.createElement('div', { className: "text-sm text-slate-300" },
            React.createElement('p', { className: "font-semibold text-blue-300 mb-2" }, 'ICHD-3 Perimenstrual Diagnostic Window:'),
            React.createElement('p', null, 'The clinical perimenstrual window spans 5 days: Day -2 and Day -1 BEFORE bleeding starts, through Day 1, Day 2, and Day 3 OF menstruation.')
          ),
          ar: React.createElement('div', { className: "text-sm text-slate-300 text-right", dir: "rtl" },
            React.createElement('p', { className: "font-semibold text-blue-300 mb-2" }, 'النافذة التشخيصية لما حول الحيض حسب ICHD-3:'),
            React.createElement('p', null, 'تمتد النافذة السريرية لما حول الحيض 5 أيام: اليوم -2 واليوم -1 قبل بدء النزيف، وحتى اليوم 1 واليوم 2 واليوم 3 من الطمث.')
          )
        },
      },
      {
        id: 'menstrual_tracking_last_3_months',
        sectionId: 'menstrual_history',
        question_text: { en: 'Perimenstrual Headache Log for Last 3 Cycles (Day -2 to Day +3):', ar: 'سجل الصداع لما حول الحيض لآخر 3 دورات شهرية (اليوم -2 إلى اليوم +3):' },
        type: 'menstrual-tracking',
        symptom_category: 'menstrual_migraine_diagnosis_tracking',
        dependsOn: { questionId: 'headache_menstrual_association', expectedValue: 'yes' },
      },
      {
        id: 'other_menstrual_symptoms',
        sectionId: 'menstrual_history',
        question_text: { en: 'Do you experience other significant gynecological or menstrual symptoms? (Select all that apply)', ar: 'هل تعانين من أعراض نسائية أو طمثية أخرى مهمة؟ (اختر كل ما ينطبق)' },
        type: 'multiple-choice',
        symptom_category: 'menstrual_comorbidities',
        dependsOn: { questionId: 'currently_menstruates', expectedValue: 'yes' },
        options: [
          { label: { en: 'Severe dysmenorrhea (painful menstrual cramps)', ar: 'عسر طمث شديد (تقلصات طمثية مؤلمة)' }, value: 'cramps' },
          { label: { en: 'PMS / PMDD mood swings or irritability', ar: 'تقلبات مزاجية شديدة قبل الحيض (متلازمة ما قبل الحيض)' }, value: 'mood_changes' },
          { label: { en: 'Significant abdominal bloating or fluid retention', ar: 'انتفاخ بطني شديد أو احتباس سوائل' }, value: 'bloating' },
          { label: { en: 'Breast tenderness or swelling', ar: 'إيلام أو تورم الثدي' }, value: 'breast_tenderness' },
          { label: { en: 'Severe perimenstrual fatigue', ar: 'إرهاق شديد حول فترة الحيض' }, value: 'fatigue' },
          { label: { en: 'None significant', ar: 'لا توجد أعراض مهمة' }, value: 'none' },
        ],
      },
      {
        id: 'hormonal_contraceptives',
        sectionId: 'menstrual_history',
        question_text: { en: 'Are you currently using any hormonal contraceptives or HRT?', ar: 'هل تستخدمين حالياً أي وسائل منع حمل هرمونية أو علاجاً هرمونياً بديلًا؟' },
        type: 'yes-no',
        symptom_category: 'medication_history',
        dependsOn: { questionId: 'gender_at_birth', expectedValue: 'female' },
      },
      {
        id: 'contraceptive_details',
        sectionId: 'menstrual_history',
        question_text: { en: 'If yes, please specify the form and name (e.g. Combined oral pill, Progestin-only pill, Mirena IUD, patch, ring):', ar: 'إذا كانت الإجابة بنعم، يرجى تحديد النوع والاسم (مثل حبوب مركبة، حبوب بروجستين فقط، لولب هرموني، لاصقة، حلقة):' },
        type: 'text',
        placeholder: { en: 'E.g., Combined estrogen-progestin pill', ar: 'مثال: حبوب منع حمل مركبة' },
        symptom_category: 'medication_history',
        dependsOn: { questionId: 'hormonal_contraceptives', expectedValue: 'yes' },
      }
    ],
  },
  {
    id: 'impact_scales_midas',
    title: { en: '10. Headache Disability Assessment (MIDAS)', ar: '١٠. تقييم إعاقة الصداع (مقياس MIDAS)' },
    description: { en: 'Quantifying functional disability across work, household, and social domains over the LAST 3 MONTHS.', ar: 'قياس التأثير الوظيفي على العمل والمنزل والأنشطة الاجتماعية خلال الأشهر الثلاثة الماضية.' },
    questions: [
      {
        id: 'midas_q1',
        sectionId: 'impact_scales_midas',
        question_text: { en: '1. On how many days in the last 3 months did you miss work or school because of your headaches?', ar: '1. في الأشهر الثلاثة الماضية، كم يوماً تغيبت عن العمل أو المدرسة بسبب الصداع؟' },
        type: 'number', min: 0, max: 90, placeholder: { en: 'Number of days', ar: 'عدد الأيام' },
        symptom_category: 'MIDAS',
      },
      {
        id: 'midas_q2',
        sectionId: 'impact_scales_midas',
        question_text: { en: '2. On how many days in the last 3 months was your productivity at work or school reduced by half or more because of your headaches? (Do not include days counted in question 1)', ar: '2. في الأشهر الثلاثة الماضية، في كم يوم انخفضت إنتاجيتك في العمل أو المدرسة إلى النصف أو أكثر بسبب الصداع؟ (لا تدرج الأيام المحسوبة في السؤال 1)' },
        type: 'number', min: 0, max: 90, placeholder: { en: 'Number of days', ar: 'عدد الأيام' },
        symptom_category: 'MIDAS',
      },
      {
        id: 'midas_q3',
        sectionId: 'impact_scales_midas',
        question_text: { en: '3. On how many days in the last 3 months did you not do household work because of your headaches?', ar: '3. في الأشهر الثلاثة الماضية، كم يوماً لم تقم بأعمال المنزل بسبب الصداع؟' },
        type: 'number', min: 0, max: 90, placeholder: { en: 'Number of days', ar: 'عدد الأيام' },
        symptom_category: 'MIDAS',
      },
      {
        id: 'midas_q4',
        sectionId: 'impact_scales_midas',
        question_text: { en: '4. On how many days in the last 3 months was your productivity in household work reduced by half or more because of your headaches? (Do not include days counted in question 3)', ar: '4. في الأشهر الثلاثة الماضية، في كم يوم انخفضت إنتاجيتك في الأعمال المنزلية إلى النصف أو أكثر بسبب الصداع؟ (لا تدرج الأيام المحسوبة في السؤال 3)' },
        type: 'number', min: 0, max: 90, placeholder: { en: 'Number of days', ar: 'عدد الأيام' },
        symptom_category: 'MIDAS',
      },
      {
        id: 'midas_q5',
        sectionId: 'impact_scales_midas',
        question_text: { en: '5. On how many days in the last 3 months did you miss family, social, or leisure activities because of your headaches?', ar: '5. في الأشهر الثلاثة الماضية، كم يوماً فاتتك فيه الأنشطة العائلية أو الاجتماعية أو الترفيهية بسبب الصداع؟' },
        type: 'number', min: 0, max: 90, placeholder: { en: 'Number of days', ar: 'عدد الأيام' },
        symptom_category: 'MIDAS',
      }
    ]
  },
  {
    id: 'impact_scales_hit6',
    title: { en: '11. Headache Impact Test (HIT-6)', ar: '١١. اختبار تأثير الصداع (HIT-6)' },
    description: { en: 'Measuring the overall impact of headaches on your life over the PAST 4 WEEKS.', ar: 'قياس التأثير الإجمالي للصداع على حياتك خلال الأسابيع الأربعة الماضية.' },
    questions: [
      ...(hit6Questions.map((qText, index) => ({
        id: `hit6_q${index + 1}`,
        sectionId: 'impact_scales_hit6',
        question_text: {
          en: `${index + 1}. ${qText.en}`,
          ar: `${index + 1}. ${qText.ar}`
        },
        type: 'scale' as Question['type'],
        options: hit6Options,
        symptom_category: 'HIT-6',
      })))
    ]
  },
  {
    id: 'mood_anxiety_screening',
    title: { en: '12. Mood & Psychological Wellbeing Screen (PHQ-2 / GAD-2)', ar: '١٢. فحص المزاج والصحة النفسية' },
    description: { en: 'Screening for comorbid mood or anxiety factors over the PAST 2 WEEKS.', ar: 'فحص عوامل المزاج والقلق المصاحبة خلال الأسبوعين الماضيين.' },
    questions: [
      {
        id: 'bdi_q1_sadness',
        sectionId: 'mood_anxiety_screening',
        question_text: { en: 'Over the past 2 weeks, how often have you been bothered by feeling down, depressed, or hopeless?', ar: 'خلال الأسبوعين الماضيين، كم مرة انزعجت من الشعور بالإحباط أو الاكتئاب أو اليأس؟' },
        type: 'scale',
        options: moodAndAnxietyScaleOptions,
        symptom_category: 'BDI_Screening',
      },
      {
        id: 'bdi_q2_interest',
        sectionId: 'mood_anxiety_screening',
        question_text: { en: 'Over the past 2 weeks, how often have you been bothered by little interest or pleasure in doing things?', ar: 'خلال الأسبوعين الماضيين، كم مرة انزعجت من قلة الاهتمام أو المتعة في أداء الأشياء؟' },
        type: 'scale',
        options: moodAndAnxietyScaleOptions,
        symptom_category: 'BDI_Screening',
      },
      {
        id: 'bai_q1_nervous',
        sectionId: 'mood_anxiety_screening',
        question_text: { en: 'Over the past 2 weeks, how often have you been bothered by feeling nervous, anxious, or on edge?', ar: 'خلال الأسبوعين الماضيين، كم مرة انزعجت من الشعور بالتوتر أو القلق أو العصبية؟' },
        type: 'scale',
        options: moodAndAnxietyScaleOptions,
        symptom_category: 'BAI_Screening',
      },
      {
        id: 'bai_q2_worry',
        sectionId: 'mood_anxiety_screening',
        question_text: { en: 'Over the past 2 weeks, how often have you been bothered by not being able to stop or control worrying?', ar: 'خلال الأسبوعين الماضيين، كم مرة انزعجت من عدم القدرة على إيقاف القلق أو السيطرة عليه؟' },
        type: 'scale',
        options: moodAndAnxietyScaleOptions,
        symptom_category: 'BAI_Screening',
      }
    ]
  },
];

SECTIONS.forEach(section => {
  section.questions.forEach(q => {
    INITIAL_ANSWERS[q.id] = q.type === 'multiple-choice' ? [] : q.type === 'menstrual-tracking' ? {
      month1: { month: 1, hadPeriod: '', headacheDaysBefore: undefined, headacheDaysDuring: undefined, headacheDaysAfter: undefined },
      month2: { month: 2, hadPeriod: '', headacheDaysBefore: undefined, headacheDaysDuring: undefined, headacheDaysAfter: undefined },
      month3: { month: 3, hadPeriod: '', headacheDaysBefore: undefined, headacheDaysDuring: undefined, headacheDaysAfter: undefined },
    } : undefined;
  });
});
