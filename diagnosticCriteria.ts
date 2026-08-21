import { ICHD3DiagnosisDefinition } from './types';

export const ICHD3_DIAGNOSTIC_CRITERIA: Record<string, ICHD3DiagnosisDefinition> = {
  '1.1': {
    id: '1.1',
    icd3Code: 'ICHD-3 1.1',
    name: {
      en: 'Migraine without aura',
      ar: 'الصداع النصفي (الشقيقة) بدون أورة'
    },
    category: {
      en: 'Primary Headache - Migraine',
      ar: 'صداع أولي - الشقيقة'
    },
    criteria: [
      {
        id: '1.1_criterion_A',
        diagnosisId: '1.1',
        code: 'A',
        icd3Reference: 'ICHD-3 1.1 Criterion A',
        label: {
          en: 'At least 5 attacks fulfilling criteria B–D',
          ar: '٥ نوبات على الأقل تستوفي المعايير من ب إلى د'
        },
        description: {
          en: 'Patient has experienced at least 5 recurrent headache attacks in their lifetime.',
          ar: 'تعرض المريض لـ ٥ نوبات صداع متكررة على الأقل خلال حياته.'
        }
      },
      {
        id: '1.1_criterion_B',
        diagnosisId: '1.1',
        code: 'B',
        icd3Reference: 'ICHD-3 1.1 Criterion B',
        label: {
          en: 'Headache attacks lasting 4–72 hours (untreated or unsuccessfully treated)',
          ar: 'تستمر نوبات الصداع من ٤ إلى ٧٢ ساعة (بدون علاج أو مع علاج غير ناجح)'
        },
        description: {
          en: 'Individual untreated attack duration falls within 4 to 72 hours.',
          ar: 'مدة النوبة الفردية غير المعالجة تقع بين ٤ و ٧٢ ساعة.'
        }
      },
      {
        id: '1.1_criterion_C',
        diagnosisId: '1.1',
        code: 'C',
        icd3Reference: 'ICHD-3 1.1 Criterion C',
        label: {
          en: 'Headache has at least TWO of the following 4 pain characteristics: 1) Unilateral location, 2) Pulsating quality, 3) Moderate or severe intensity, 4) Aggravation by or causing avoidance of routine physical activity',
          ar: 'يتميز الصداع باثنين على الأقل من الخصائص التالية: ١) جانب واحد، ٢) ألم نابض، ٣) شدة متوسطة إلى شديدة، ٤) يزداد سوءاً بالنشاط البدني الروتيني'
        },
        description: {
          en: 'At least 2 out of 4 pain features: Unilateral, Pulsating, Moderate/Severe intensity, Aggravated by routine physical activity.',
          ar: 'استيفاء خصلتين على الأقل من أصل ٤: أحادي الجانب، نابض، متوسط/شديد الشدة، يزداد بالنشاط البدني.'
        }
      },
      {
        id: '1.1_criterion_D',
        diagnosisId: '1.1',
        code: 'D',
        icd3Reference: 'ICHD-3 1.1 Criterion D',
        label: {
          en: 'During headache at least ONE of: 1) Nausea and/or vomiting, 2) Photophobia AND phonophobia',
          ar: 'أثناء الصداع، يوجد واحد على الأقل من: ١) غثيان و/أو قيء، ٢) الانزعاج من الضوء والاهتزاز الصوتي معاً'
        },
        description: {
          en: 'Presence of gastrointestinal distress (nausea/vomiting) OR dual sensory sensitivity (photophobia + phonophobia).',
          ar: 'وجود غثيان/قيء أو حساسية مزدوجة للضوء والصوت معاً.'
        }
      },
      {
        id: '1.1_criterion_E',
        diagnosisId: '1.1',
        code: 'E',
        icd3Reference: 'ICHD-3 1.1 Criterion E',
        label: {
          en: 'Not better accounted for by another ICHD-3 diagnosis',
          ar: 'لا يمكن تفسيره بشكل أفضل بتشخيص آخر من ICHD-3'
        },
        description: {
          en: 'Secondary headache red flags and alternative primary headache types ruled out.',
          ar: 'استبعاد أسباب الصداع الثانوي وعلامات الخطر.'
        }
      }
    ]
  },
  '1.5.1': {
    id: '1.5.1',
    icd3Code: 'ICHD-3 1.5.1',
    name: {
      en: 'Probable migraine without aura',
      ar: 'الصداع النصفي (الشقيقة) المحتمل بدون أورة'
    },
    category: {
      en: 'Primary Headache - Probable Migraine',
      ar: 'صداع أولي - الشقيقة المحتملة'
    },
    criteria: [
      {
        id: '1.5.1_criterion_A',
        diagnosisId: '1.5.1',
        code: 'A',
        icd3Reference: 'ICHD-3 1.5.1 Criterion A',
        label: {
          en: 'Attacks fulfilling all but one of criteria A–D for 1.1 Migraine without aura',
          ar: 'نوبات تستوفي جميع معايير الشقيقة بدون أورة 1.1 (أ-د) باستثناء معيار واحد'
        },
        description: {
          en: 'Clinical phenotype satisfies all core features of 1.1 Migraine without aura (duration 4-72h, >=2 pain features, nausea/sensory sensitivity, explicit absence of aura) except minimum number of attacks (<5 attacks).',
          ar: 'النمط الظاهري السريري يستوفي جميع السمات الأساسية للشقيقة بدون أورة 1.1 (المدة ٤-٧٢ ساعة، صفتان للألم على الأقل، غثيان/حساسية حسية، نفي صريح للأورة) باستثناء الحد الأدنى لعدد النوبات (< ٥ نوبات).'
        }
      },
      {
        id: '1.5.1_criterion_B',
        diagnosisId: '1.5.1',
        code: 'B',
        icd3Reference: 'ICHD-3 1.5.1 Criterion B',
        label: {
          en: 'Not fulfilling ICHD-3 criteria for any other headache disorder',
          ar: 'عدم استيفاء معايير ICHD-3 لأي اضطراب صداع آخر'
        },
        description: {
          en: 'Does not fulfill criteria for 1.1, 1.2, 1.3, or 8.2.',
          ar: 'لا يستوفي معايير الشقيقة المؤكدة 1.1 أو 1.2 أو 1.3 أو 8.2.'
        }
      },
      {
        id: '1.5.1_criterion_C',
        diagnosisId: '1.5.1',
        code: 'C',
        icd3Reference: 'ICHD-3 1.5.1 Criterion C',
        label: {
          en: 'Not better accounted for by another ICHD-3 diagnosis',
          ar: 'لا يمكن تفسيره بشكل أفضل بتشخيص آخر من ICHD-3'
        },
        description: {
          en: 'Secondary causes and red flags evaluated and ruled out.',
          ar: 'استبعاد أسباب الصداع الثانوي وعلامات الخطر.'
        }
      }
    ]
  },
  '1.2': {
    id: '1.2',
    icd3Code: 'ICHD-3 1.2',
    name: {
      en: 'Migraine with aura',
      ar: 'الصداع النصفي (الشقيقة) المصحوب بأورة'
    },
    category: {
      en: 'Primary Headache - Migraine',
      ar: 'صداع أولي - الشقيقة'
    },
    criteria: [
      {
        id: '1.2_criterion_A',
        diagnosisId: '1.2',
        code: 'A',
        icd3Reference: 'ICHD-3 1.2 Criterion A',
        label: {
          en: 'At least 2 attacks fulfilling criteria B and C',
          ar: 'نوبتان على الأقل تستوفيان المعيارين ب وج'
        },
        description: {
          en: 'Patient has experienced at least 2 attacks with fully reversible neurological aura symptoms.',
          ar: 'تعرض المريض لنوبتين على الأقل مصحوبتين بأعراض أورة عصبية قابلة للشفاء.'
        }
      },
      {
        id: '1.2_criterion_B',
        diagnosisId: '1.2',
        code: 'B',
        icd3Reference: 'ICHD-3 1.2 Criterion B',
        label: {
          en: 'One or more of the following fully reversible aura symptoms: Visual, Sensory, Speech/Language, Motor, Brainstem, Retinal',
          ar: 'عرض واحد أو أكثر من أعراض الأورة العصبية المؤقتة القابلة للشفاء: بصرية، حسية، نطقية، حركية، جذع الدماغ، شبكية'
        },
        description: {
          en: 'Presence of transient focal neurological symptoms before or during headache.',
          ar: 'وجود أعراض عصبية بؤرية مؤقتة قبل الصداع أو أثناءه.'
        }
      },
      {
        id: '1.2_criterion_C',
        diagnosisId: '1.2',
        code: 'C',
        icd3Reference: 'ICHD-3 1.2 Criterion C',
        label: {
          en: 'At least 3 of the 6 aura characteristics (Gradual spread >=5min, Successive symptoms, Duration 5-60min, Unilateral symptom, Positive symptom, Accompanied/followed within 60min by headache)',
          ar: 'استيفاء ٣ على الأقل من خصائص الأورة الـ ٦ (انتشار تدريجي >=٥ دقائق، أعراض متتالية، مدة ٥-٦٠ دقيقة، عرض أحادي الجانب، عرض إيجابي، متبوع بالصداع خلال ٦٠ دقيقة)'
        },
        description: {
          en: 'Fulfills ICHD-3 temporal and qualitative aura characteristics (5-60 min duration, onset before/with headache).',
          ar: 'استيفاء الخصائص الزمنية والنوعية للأورة حسب معايير ICHD-3.'
        }
      },
      {
        id: '1.2_criterion_D',
        diagnosisId: '1.2',
        code: 'D',
        icd3Reference: 'ICHD-3 1.2 Criterion D',
        label: {
          en: 'Not better accounted for by another ICHD-3 diagnosis (e.g. TIA ruled out)',
          ar: 'لا يمكن تفسيره بشكل أفضل بتشخيص آخر (مثل نوبة نقص التروية العابرة TIA)'
        },
        description: {
          en: 'Transient ischemic attack and acute vascular events excluded.',
          ar: 'استبعاد النوبات الوعائية الدماغية العابرة.'
        }
      }
    ]
  },
  '1.3': {
    id: '1.3',
    icd3Code: 'ICHD-3 1.3',
    name: {
      en: 'Chronic migraine',
      ar: 'الصداع النصفي (الشقيقة) المزمن'
    },
    category: {
      en: 'Primary Headache - Migraine',
      ar: 'صداع أولي - الشقيقة'
    },
    criteria: [
      {
        id: '1.3_criterion_A',
        diagnosisId: '1.3',
        code: 'A',
        icd3Reference: 'ICHD-3 1.3 Criterion A',
        label: {
          en: 'Headache (migraine-like or tension-like) on >= 15 days/month for > 3 months',
          ar: 'صداع (شقيقي أو توتري) في ١٥ يوماً أو أكثر شهرياً لمدة تزيد عن ٣ أشهر'
        },
        description: {
          en: 'Monthly headache burden meets chronic threshold of at least 15 days per month.',
          ar: 'عبء الصداع الشهري يلبي حد المزمن البالغ ١٥ يوماً على الأقل شهرياً.'
        }
      },
      {
        id: '1.3_criterion_B',
        diagnosisId: '1.3',
        code: 'B',
        icd3Reference: 'ICHD-3 1.3 Criterion B',
        label: {
          en: 'Occurring in a patient who has had at least 5 attacks fulfilling criteria for migraine without aura (1.1) and/or criteria for migraine with aura (1.2)',
          ar: 'يحدث لدى مريض لديه تاريخ من ٥ نوبات على الأقل تستوفي معايير الشقيقة'
        },
        description: {
          en: 'Established background history of primary migraine attacks.',
          ar: 'تاريخ سابق مؤكد لنوبات الشقيقة الأولية.'
        }
      },
      {
        id: '1.3_criterion_C',
        diagnosisId: '1.3',
        code: 'C',
        icd3Reference: 'ICHD-3 1.3 Criterion C',
        label: {
          en: 'On >= 8 days/month for > 3 months, fulfilling criteria for migraine or relieved by triptan/ergot',
          ar: 'في ٨ أيام على الأقل شهرياً، الصداع يلبي معايير الشقيقة أو يستجيب للتريبتان/الإرغوت'
        },
        description: {
          en: 'At least 8 days per month feature full-blown migraine characteristics or specific response to triptans/ergots.',
          ar: '٨ أيام على الأقل شهرياً تحمل خصائص شقيقة كاملة أو استجابة حاسمة للتريبتانات.'
        }
      },
      {
        id: '1.3_criterion_D',
        diagnosisId: '1.3',
        code: 'D',
        icd3Reference: 'ICHD-3 1.3 Criterion D',
        label: {
          en: 'Not better accounted for by another ICHD-3 diagnosis',
          ar: 'لا يمكن تفسيره بشكل أفضل بتشخيص آخر'
        },
        description: {
          en: 'Medication overuse or secondary causes assessed.',
          ar: 'تقييم الإفراط في المسكنات أو الأسباب الثانوية.'
        }
      }
    ]
  },
  '8.2': {
    id: '8.2',
    icd3Code: 'ICHD-3 8.2',
    name: {
      en: 'Medication-overuse headache (MOH)',
      ar: 'الصداع الناتج عن الإفراط في استخدام الأدوية'
    },
    category: {
      en: 'Secondary Headache',
      ar: 'صداع ثانوي'
    },
    criteria: [
      {
        id: '8.2_criterion_A',
        diagnosisId: '8.2',
        code: 'A',
        icd3Reference: 'ICHD-3 8.2 Criterion A',
        label: {
          en: 'Headache occurring on >= 15 days/month in a patient with a pre-existing primary headache disorder',
          ar: 'صداع يحدث في ١٥ يوماً أو أكثر شهرياً لدى مريض يعاني من اضطراب صداع أولي سابق'
        },
        description: {
          en: 'Chronic headache frequency >= 15 days per month.',
          ar: 'تكرار صداع مزمن ١٥ يوماً أو أكثر شهرياً.'
        }
      },
      {
        id: '8.2_criterion_B',
        diagnosisId: '8.2',
        code: 'B',
        icd3Reference: 'ICHD-3 8.2 Criterion B',
        label: {
          en: 'Regular overuse for > 3 months of acute/symptomatic headache treatment (>= 10 days/mo for triptans/ergots/opioids/combination analgesics OR >= 15 days/mo for simple NSAIDs/paracetamol)',
          ar: 'استخدام مفرط ومنتظم لأكثر من ٣ أشهر لأدوية الصداع الحادة (١٠ أيام/شهر للتريبتانات/المسكنات المركبة، أو ١٥ يوماً/شهر للمسكنات البسيطة)'
        },
        description: {
          en: 'Exceeds threshold for acute medication frequency per month over a sustained period.',
          ar: 'تجاوز حد الاستخدام الأسبوعي/الشهري للمسكنات الحادة لفترة مستمرة.'
        }
      },
      {
        id: '8.2_criterion_C',
        diagnosisId: '8.2',
        code: 'C',
        icd3Reference: 'ICHD-3 8.2 Criterion C',
        label: {
          en: 'Not better accounted for by another ICHD-3 diagnosis',
          ar: 'لا يمكن تفسيره بشكل أفضل بتشخيص آخر'
        },
        description: {
          en: 'Rebound pattern confirmed and alternative causes excluded.',
          ar: 'تأكيد نمط ارتداد الصداع واستبعاد الأسباب الأخرى.'
        }
      }
    ]
  },
  'A1.1.1': {
    id: 'A1.1.1',
    icd3Code: 'ICHD-3 Appendix A1.1.1',
    name: {
      en: 'Pure menstrual migraine without aura',
      ar: 'الشقيقة الطمثية النقية بدون أورة'
    },
    category: {
      en: 'Primary Headache - Menstrual Migraine Subtype',
      ar: 'صداع أولي - الشقيقة الطمثية'
    },
    criteria: [
      {
        id: 'A1.1.1_criterion_A',
        diagnosisId: 'A1.1.1',
        code: 'A',
        icd3Reference: 'ICHD-3 Appendix A1.1.1 Criterion A',
        label: {
          en: 'Attacks in a menstruating female fulfilling criteria for 1.1 Migraine without aura',
          ar: 'نوبات لدى أنثى تمارس الدورة الشهرية تستوفي معايير الشقيقة بدون أورة 1.1'
        },
        description: {
          en: 'Patient is a menstruating female meeting criteria for Migraine without aura.',
          ar: 'المريضة أنثى لديها دورة شهرية وتلبي معايير الشقيقة بدون أورة.'
        }
      },
      {
        id: 'A1.1.1_criterion_B',
        diagnosisId: 'A1.1.1',
        code: 'B',
        icd3Reference: 'ICHD-3 Appendix A1.1.1 Criterion B',
        label: {
          en: 'Attacks occur exclusively on Day -2 to +3 of menstruation in at least 2 out of 3 menstrual cycles',
          ar: 'تحدث النوبات حصرياً في الفترة من اليوم -٢ إلى +٣ من الطمث في دوراتين من أصل ٣ دورات على الأقل'
        },
        description: {
          en: 'Strict perimenstrual window clustering verified over at least 3 consecutive cycles.',
          ar: 'تجمع النوبات حصرياً ضمن نافذة الأيام الـ ٥ لما حول الطمث.'
        }
      },
      {
        id: 'A1.1.1_criterion_C',
        diagnosisId: 'A1.1.1',
        code: 'C',
        icd3Reference: 'ICHD-3 Appendix A1.1.1 Criterion C',
        label: {
          en: 'Attacks do NOT occur at any other time of the menstrual cycle',
          ar: 'لا تحدث النوبات في أي وقت آخر من الدورة الشهرية'
        },
        description: {
          en: 'Complete absence of non-menstrual migraine attacks.',
          ar: 'غياب تام لنوبات الصداع النصفي خارج فترة الحيض.'
        }
      }
    ]
  },
  'A1.1.2': {
    id: 'A1.1.2',
    icd3Code: 'ICHD-3 Appendix A1.1.2',
    name: {
      en: 'Menstrually-related migraine without aura',
      ar: 'الشقيقة المرتبطة بالحيض بدون أورة'
    },
    category: {
      en: 'Primary Headache - Menstrual Migraine Subtype',
      ar: 'صداع أولي - الشقيقة المرتبطة بالحيض'
    },
    criteria: [
      {
        id: 'A1.1.2_criterion_A',
        diagnosisId: 'A1.1.2',
        code: 'A',
        icd3Reference: 'ICHD-3 Appendix A1.1.2 Criterion A',
        label: {
          en: 'Attacks in a menstruating female fulfilling criteria for 1.1 Migraine without aura',
          ar: 'نوبات لدى أنثى تمارس الدورة الشهرية تستوفي معايير الشقيقة بدون أورة 1.1'
        },
        description: {
          en: 'Patient is a menstruating female meeting criteria for Migraine without aura.',
          ar: 'المريضة أنثى لديها دورة شهرية وتلبي معايير الشقيقة بدون أورة.'
        }
      },
      {
        id: 'A1.1.2_criterion_B',
        diagnosisId: 'A1.1.2',
        code: 'B',
        icd3Reference: 'ICHD-3 Appendix A1.1.2 Criterion B',
        label: {
          en: 'Attacks occur on Day -2 to +3 of menstruation in at least 2 out of 3 menstrual cycles',
          ar: 'تحدث النوبات في الفترة من اليوم -٢ إلى +٣ من الطمث في دوراتين من أصل ٣ دورات على الأقل'
        },
        description: {
          en: 'Perimenstrual window clustering verified over at least 3 cycles.',
          ar: 'تجمع النوبات في نافذة ما حول الطمث.'
        }
      },
      {
        id: 'A1.1.2_criterion_C',
        diagnosisId: 'A1.1.2',
        code: 'C',
        icd3Reference: 'ICHD-3 Appendix A1.1.2 Criterion C',
        label: {
          en: 'Additional attacks ALSO occur at other times of the menstrual cycle',
          ar: 'تحدث نوبات إضافية أيضاً في أوقات أخرى من الدورة الشهرية'
        },
        description: {
          en: 'Presence of both perimenstrual attacks and non-menstrual attacks during the month.',
          ar: 'وجود نوبات شقيقة حول الطمث بالإضافة إلى نوبات خلال باقي الشهر.'
        }
      }
    ]
  }
};
