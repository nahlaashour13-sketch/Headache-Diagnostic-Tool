import { DiagnosisResult, Answer, Section, Question, MenstrualCycleTrackingAnswer, MenstrualCycleMonth, FollowUpResponse, FollowUpAnswers, Localized } from '../types';
import { evaluateHeadacheDiagnostic } from '../diagnosticEngine';

/**
 * Professional Bilingual Medical Report Generator
 * Designed for clinical documentation standards.
 */

const getFormattedAnswerBilingual = (question: Question | undefined, value: any, allAnswers: Answer): Localized<string> => {
    const na = { en: 'Not answered', ar: 'لم تتم الإجابة' };
    if (value === undefined || value === null || (Array.isArray(value) && value.length === 0)) return na;
    if (!question) return { en: String(value), ar: String(value) };

    if (question.type === 'multiple-choice' && Array.isArray(value)) {
        const labels = value.map(v => {
            const opt = question.options?.find(o => o.value === v);
            return opt ? opt.label : { en: String(v), ar: String(v) };
        });
        let detailsEn = '';
        let detailsAr = '';
        if (value.includes('other')) {
            const other = allAnswers[`${question.id}_other`];
            if (other) {
                detailsEn = ` (Details: ${other})`;
                detailsAr = ` (التفاصيل: ${other})`;
            }
        }
        return {
            en: `${labels.map(l => l.en).join(', ')}${detailsEn}`,
            ar: `${labels.map(l => l.ar).join('، ')}${detailsAr}`
        };
    }

    if (question.type === 'single-choice' || question.type === 'scale') {
        const opt = question.options?.find(o => o.value === value);
        return opt ? opt.label : { en: String(value), ar: String(value) };
    }

    if (question.type === 'yes-no') {
        const valStr = String(value).toLowerCase();
        if (valStr === 'yes' || value === true) {
            return { en: 'Yes', ar: 'نعم' };
        }
        if (valStr === 'no' || value === false) {
            return { en: 'No', ar: 'لا' };
        }
        if (valStr === 'unknown') {
            return { en: "I don't know / Not sure", ar: 'لا أعلم / غير متأكد' };
        }
        return { en: String(value), ar: String(value) };
    }

    if (question.type === 'menstrual-tracking') {
        const tracking = value as MenstrualCycleTrackingAnswer;
        if (!tracking) return { en: "No data", ar: "لا توجد بيانات" };
        const summaryEn: string[] = [];
        const summaryAr: string[] = [];
        ['month1', 'month2', 'month3'].forEach((mKey, idx) => {
            const entry = tracking[mKey] as MenstrualCycleMonth;
            if (entry && entry.hadPeriod === 'yes') {
                summaryEn.push(`Cycle ${idx + 1}: Perimenstrual headaches reported.`);
                summaryAr.push(`الدورة ${idx + 1}: تم الإبلاغ عن صداع حول فترة الحيض.`);
            }
        });
        return { en: summaryEn.join(' ') || 'None', ar: summaryAr.join(' ') || 'لا يوجد' };
    }

    return { en: String(value), ar: String(value) };
};

export const generatePDFReport = async (
    data: {
        result: DiagnosisResult;
        answers: Answer;
        sections: Section[];
        followUpResponse: FollowUpResponse | null;
        followUpAnswers: FollowUpAnswers;
    },
    filename: string
): Promise<void> => {
    const { result, answers, sections, followUpResponse, followUpAnswers } = data;

    // Create a temporary off-screen but rendered element for capture
    // This is more reliable for fonts and layout than a completely detached node
    const reportContainer = document.createElement('div');
    reportContainer.id = 'medical-report-export-buffer';
    reportContainer.style.position = 'fixed';
    reportContainer.style.left = '-9999px';
    reportContainer.style.top = '0';
    reportContainer.style.width = '800px'; // Consistent width for calculation
    reportContainer.style.background = 'white';
    reportContainer.style.color = 'black';
    reportContainer.style.zIndex = '-1';
    document.body.appendChild(reportContainer);

    const caseId = `HDA-${Date.now().toString().slice(-6)}`;
    const dateStr = new Date().toLocaleDateString('en-GB');

    // Single deterministic source of truth for red flags
    const engineResult = evaluateHeadacheDiagnostic(answers);
    const confirmedPositive = engineResult.redFlags.filter(r => r.status === 'present');
    const unresolvedUnknown = engineResult.redFlags.filter(r => r.status === 'unknown');

    // Medical Report Template
    const reportHtml = `
        <div style="padding: 50px; font-family: 'Tinos', 'Amiri', serif; line-height: 1.6; background-color: white;">
            
            <!-- 1. Report Title -->
            <div style="text-align: center; border-bottom: 2px solid black; padding-bottom: 20px; margin-bottom: 30px;">
                <h1 style="font-size: 22pt; margin: 0; font-weight: bold; text-transform: uppercase;">Medical Diagnostic Report</h1>
                <h1 dir="rtl" style="font-size: 22pt; margin: 5px 0 0 0; font-weight: bold;">تقرير التشخيص الطبي</h1>
            </div>

            <!-- 2. Patient / Case Information -->
            <div style="margin-bottom: 30px; display: flex; flex-wrap: wrap; gap: 20px; border: 1px solid #eee; padding: 15px;">
                <div style="flex: 1; min-width: 300px;">
                    <p style="margin: 4px 0; font-size: 13pt;"><strong>Patient:</strong> ${answers.name || 'Not Provided'}</p>
                    <p style="margin: 4px 0; font-size: 13pt;"><strong>Age:</strong> ${answers.age || 'N/A'}</p>
                    <p style="margin: 4px 0; font-size: 13pt;"><strong>Gender:</strong> ${answers.gender_at_birth || 'N/A'}</p>
                    <p style="margin: 4px 0; font-size: 13pt;"><strong>Date:</strong> ${dateStr}</p>
                    <p style="margin: 4px 0; font-size: 13pt;"><strong>Case ID:</strong> ${caseId}</p>
                </div>
                <div dir="rtl" style="flex: 1; min-width: 300px; text-align: right; border-right: 1px solid #eee; padding-right: 15px;">
                    <p style="margin: 4px 0; font-size: 13pt;"><strong>المريض:</strong> ${answers.name || 'غير متوفر'}</p>
                    <p style="margin: 4px 0; font-size: 13pt;"><strong>العمر:</strong> ${answers.age || 'غير متوفر'}</p>
                    <p style="margin: 4px 0; font-size: 13pt;"><strong>الجنس:</strong> ${answers.gender_at_birth === 'female' ? 'أنثى' : 'ذكر'}</p>
                    <p style="margin: 4px 0; font-size: 13pt;"><strong>التاريخ:</strong> ${dateStr}</p>
                    <p style="margin: 4px 0; font-size: 13pt;"><strong>رقم الحالة:</strong> ${caseId}</p>
                </div>
            </div>

            <!-- 3. AI Diagnostic Summary -->
            <div style="margin-bottom: 30px; padding: 20px; border: 1px solid #ddd; background-color: #fcfcfc;">
                <h2 style="font-size: 16pt; margin: 0 0 10px 0; font-weight: bold;">3. AI Diagnostic Summary / ملخص التشخيص</h2>
                <div style="font-size: 14pt; margin-bottom: 5px;">
                    <strong>Primary Category:</strong> ${result.potentialDiagnosis}
                </div>
                <div style="font-size: 14pt;">
                    <strong>Confidence Level:</strong> ${result.confidence || 'Moderate'}
                </div>
            </div>

            <!-- 4. Clinical Findings -->
            <div style="margin-bottom: 30px;">
                <h2 style="font-size: 16pt; margin: 0 0 10px 0; font-weight: bold; border-bottom: 1px solid #ccc;">4. Clinical Findings & Red-Flag Screening / النتائج السريرية وفحص علامات الخطر</h2>
                <div style="font-size: 13pt; text-align: justify; margin-bottom: 15px;">
                    Patient presents with a frequency of ${answers.headache_frequency || 0} headache days per month. 
                    Typical intensity is rated at ${answers.severity_vas || 0}/10 on the VAS scale.
                </div>
                ${confirmedPositive.length > 0 ? `
                    <div style="color: #900; border: 1.5px solid #d32f2f; padding: 12px; background: #fff5f5; border-radius: 4px;">
                        <strong style="font-size: 13pt;">Alert: Clinical Red Flags Identified / تنبيه: تم تحديد علامات خطر سريرية</strong>
                        <ul style="margin: 8px 0 0 20px; font-size: 12pt; line-height: 1.5;">
                            ${confirmedPositive.map(f => `<li><strong>${f.category}:</strong> ${f.rationale.en}<div dir="rtl" style="font-size: 11pt; color: #700; margin-top: 2px;">${f.rationale.ar}</div></li>`).join('')}
                        </ul>
                        ${unresolvedUnknown.length > 0 ? `
                            <div style="margin-top: 8px; font-size: 11pt; color: #800; border-top: 1px solid #ffcdd2; padding-top: 6px;">
                                <strong>Note:</strong> Additional questions remain unresolved (${unresolvedUnknown.map(f => f.category).join(', ')}).
                            </div>
                        ` : ''}
                        <p style="margin: 8px 0 0 0; font-size: 11pt; color: #900;">Prompt medical or neurological evaluation is recommended to investigate secondary headache causes.</p>
                    </div>
                ` : (unresolvedUnknown.length > 0 ? `
                    <div style="border: 1px solid #ccd0d5; padding: 12px; background: #f8f9fa; border-radius: 4px;">
                        <strong style="font-size: 13pt; color: #333;">Red-Flag Screening: Incomplete / فحص علامات الخطر: غير مكتمل</strong>
                        <p style="margin: 5px 0; font-size: 12pt; color: #444;">
                            Some red-flag questions remain unresolved and require clarification.
                            <br/><span dir="rtl" style="display:block; font-size: 11pt; color: #555; margin-top: 2px;">بعض أسئلة علامات الخطر لا تزال غير محسومة وتتطلب توضيحاً.</span>
                        </p>
                        <div style="margin-top: 8px; font-size: 11pt;">
                            <strong style="color: #444;">Unresolved / Uncertain Items:</strong>
                            <ul style="margin: 4px 0 0 20px; color: #555;">
                                ${unresolvedUnknown.map(f => `<li><strong>${f.category}:</strong> ${f.rationale.en}</li>`).join('')}
                            </ul>
                        </div>
                    </div>
                ` : `
                    <div style="border: 1px solid #e0e0e0; padding: 12px; background: #fcfcfc; border-radius: 4px;">
                        <strong style="font-size: 13pt; color: #2e7d32;">Red-Flag Screening: No positive red flags identified / فحص علامات الخطر: لم يتم تحديد أي علامات خطر</strong>
                        <p style="margin: 5px 0 0 0; font-size: 12pt; color: #333;">
                            All evaluated secondary headache red-flag criteria were confirmed negative based on patient responses.
                            <br/><span dir="rtl" style="display:block; font-size: 11pt; color: #555; margin-top: 2px;">تم تأكيد سلبية جميع معايير علامات الخطر الثانوية المفحوصة بناءً على إجابات المريض.</span>
                        </p>
                    </div>
                `)}
            </div>

            <!-- 5. AI-Based Interpretation -->
            <div style="margin-bottom: 30px;">
                <h2 style="font-size: 16pt; margin: 0 0 10px 0; font-weight: bold; border-bottom: 1px solid #ccc;">5. AI-Based Interpretation / التفسير</h2>
                <div style="font-size: 13pt; text-align: justify; line-height: 1.7;">
                    ${result.interpretation}
                </div>
                <p style="font-style: italic; font-size: 11pt; margin-top: 15px; color: #555;">
                    Note: This interpretation is a decision-support insight and should not be used as the sole basis for clinical decisions.
                    <br/>ملاحظة: هذا التفسير هو رؤية لدعم القرار ولا ينبغي استخدامه كأساس وحيد للقرارات السريرية.
                </p>
            </div>

            <!-- 6. Recommendations -->
            <div style="margin-bottom: 30px;">
                <h2 style="font-size: 16pt; margin: 0 0 10px 0; font-weight: bold; border-bottom: 1px solid #ccc;">6. Recommendations / التوصيات</h2>
                <div style="font-size: 13pt; line-height: 1.6;">
                    ${result.recommendations}
                </div>
            </div>

            <!-- 7. Disclaimer -->
            <div style="margin-top: 50px; padding: 20px; border-top: 1px solid black; font-size: 10pt; color: #333; text-align: center;">
                <p style="margin-bottom: 5px;"><strong>Medical Disclaimer:</strong> This report is for informational purposes only and does not substitute for professional medical advice, diagnosis, or treatment. Seek the advice of a physician for any medical concerns.</p>
                <p dir="rtl"><strong>إخلاء مسؤولية طبية:</strong> هذا التقرير للأغراض المعلوماتية فقط ولا يحل محل المشورة الطبية المتخصصة أو التشخيص أو العلاج. اطلب مشورة الطبيب لأي مخاوف طبية.</p>
            </div>

            <!-- Consolidated Data Dump (New Page) -->
            <div style="page-break-before: always; margin-top: 40px;">
                <h2 style="text-align: center; font-size: 18pt; margin-bottom: 30px; border-bottom: 1px solid black;">Detailed Patient Responses / سجل الإجابات الكامل</h2>
                ${sections.map(section => {
                    const answered = section.questions.filter(q => q.type !== 'info' && answers[q.id]);
                    if (answered.length === 0) return '';
                    return `
                        <div style="margin-bottom: 20px;">
                            <h3 style="font-size: 14pt; background: #eee; padding: 5px 10px;">${section.title.en} | ${section.title.ar}</h3>
                            ${answered.map(q => {
                                const ans = getFormattedAnswerBilingual(q, answers[q.id], answers);
                                return `
                                    <div style="padding: 10px; border-bottom: 1px solid #f0f0f0;">
                                        <div style="display: flex; justify-content: space-between; font-weight: bold;">
                                            <span style="width: 48%">${String(q.question_text.en).replace(/<[^>]*>?/gm, '')}</span>
                                            <span dir="rtl" style="width: 48%; text-align: right;">${String(q.question_text.ar).replace(/<[^>]*>?/gm, '')}</span>
                                        </div>
                                        <div style="display: flex; justify-content: space-between; font-size: 12pt; color: #666; margin-top: 5px;">
                                            <span style="width: 48%">${ans.en}</span>
                                            <span dir="rtl" style="width: 48%; text-align: right;">${ans.ar}</span>
                                        </div>
                                    </div>
                                `;
                            }).join('')}
                        </div>
                    `;
                }).join('')}
            </div>
        </div>
    `;

    reportContainer.innerHTML = reportHtml;

    // Await fonts specifically to prevent empty text
    await document.fonts.ready;
    // Small timeout to ensure DOM engine paints the text
    await new Promise(resolve => setTimeout(resolve, 500));

    const { jsPDF } = (window as any).jspdf;
    const doc = new jsPDF({
        orientation: 'p',
        unit: 'pt',
        format: 'a4',
        hotfixes: ['px_scaling']
    });

    try {
        await doc.html(reportContainer, {
            callback: function (pdf: any) {
                pdf.save(filename);
                // Clean up buffer
                if (document.body.contains(reportContainer)) {
                    document.body.removeChild(reportContainer);
                }
            },
            margin: [30, 30, 30, 30],
            autoPaging: 'text',
            x: 0,
            y: 0,
            width: 535, // Approx content width for A4
            windowWidth: 800 // The virtual width of our rendering buffer
        });
    } catch (error) {
        console.error("PDF Export failed:", error);
        alert("An error occurred while generating the PDF. Please try again.");
        if (document.body.contains(reportContainer)) {
            document.body.removeChild(reportContainer);
        }
    }
};