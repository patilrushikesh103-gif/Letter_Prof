(window.CASES = window.CASES || []).push({
  id: 'dka',
  title: 'Three days without insulin',
  summary: 'A 19-year-old student (50 kg) with type 1 diabetes arrives vomiting and breathing deeply. One result will change your usual plan.',
  topic: 'Endocrine emergencies: diabetic ketoacidosis',
  start: 'arrival',
  objectives: [
    'Sequence fluids, potassium and insulin safely',
    'Treat the ketosis, not only the glucose',
    'Apply resolution criteria and move to subcutaneous insulin without relapse'
  ],
  refs: [
    { id: 'ADA2024', text: 'Umpierrez GE, Davis GM, ElSayed NA, et al. Hyperglycaemic crises in adults with diabetes: a consensus report. Diabetologia. 2024;67(8):1455-1479. Also in Diabetes Care. 2024;47(8):1257-1275.', url: 'https://doi.org/10.1007/s00125-024-06183-8' }
  ],
  nodes: {
    arrival: {
      title: 'Arrival in the emergency department', time: '0 h',
      text: 'She ran out of insulin during exams and has vomited since yesterday. Her breath smells of acetone. The potassium result will take 15 minutes.',
      vitals: { hr: 126, bp: '92/58', rr: 32, spo2: 99, gcs: 14, temp: 37.2 },
      findings: ['Glucose 486 mg/dL (27 mmol/L)', 'β-hydroxybutyrate 6.4 mmol/L', 'Venous pH 7.05, bicarbonate 8 mmol/L', 'Potassium pending'],
      prompt: 'What do you start now?',
      options: [
        { text: 'Isotonic crystalloid at 500–1,000 mL/h, holding insulin until potassium is known', quality: 'best', next: 'potassium', tag: 'Certain', refs: ['ADA2024'],
          feedback: 'Fluids come first, with an ECG while you wait: 500–1,000 mL/h for the first 2–4 hours in adults without cardiac or renal compromise. Insulin is urgent, but it drives potassium into cells, so a 15-minute wait for the result is well spent.' },
        { text: 'Insulin 0.1 U/kg IV bolus and a 0.1 U/kg/h infusion at once, as it is the definitive treatment', quality: 'danger', next: 'hypok', tag: 'Certain', refs: ['ADA2024'],
          feedback: 'Between 5% and 10% of patients with DKA arrive with low or low-normal potassium. Insulin given blind to them can cause a life-threatening arrhythmia.' },
        { text: 'Sodium bicarbonate 100 mmol IV to correct the acidosis, followed by isotonic fluids', quality: 'danger', next: 'hypok', tag: 'Certain', refs: ['ADA2024'],
          feedback: 'Routine bicarbonate is not recommended and raises the risk of hypokalaemia. It is considered only when pH is below 7.0. Hers is 7.05.' },
        { text: '0.45% saline at a slow 250 mL/h, to avoid precipitating cerebral oedema', quality: 'poor', next: 'potassium', tag: 'Certain', refs: ['ADA2024'],
          feedback: 'She is volume-depleted and needs isotonic fluid at an adequate rate. Cerebral oedema is rare in adults with DKA.' }
      ]
    },
    potassium: {
      title: 'The potassium is back', time: '20 min',
      text: 'The first litre is running and she has passed urine. The laboratory phones: potassium 3.1 mmol/L.',
      vitals: { hr: 116, bp: '100/62', rr: 30, spo2: 99, gcs: 14, temp: 37.2 },
      findings: ['Potassium 3.1 mmol/L', 'Sodium 131, chloride 97 mmol/L', 'Anion gap 26 mmol/L', 'ECG: flat T waves'],
      prompt: 'What is your next step?',
      options: [
        { text: 'Give potassium 10 mmol/h with cardiac monitoring, and delay insulin until it exceeds 3.5', quality: 'best', next: 'insulin', tag: 'Certain', refs: ['ADA2024'],
          feedback: 'This is the exception to “start insulin early”. Total-body depletion is typically 3–6 mmol/kg, so a low serum level on arrival signals a severe deficit.' },
        { text: 'Start insulin at 0.1 U/kg/h with 20 mmol potassium added to each litre of fluid', quality: 'danger', next: 'hypok', tag: 'Certain', refs: ['ADA2024'],
          feedback: 'That is standard care when potassium is above 3.5 mmol/L. At 3.1, insulin will outpace the replacement.' },
        { text: 'Start insulin at a cautious half rate, 0.05 U/kg/h, and recheck the potassium in 4 hours', quality: 'danger', next: 'hypok', tag: 'Certain', refs: ['ADA2024'],
          feedback: 'A lower rate still shifts potassium, none has been replaced, and 4 hours is too long to wait.' }
      ]
    },
    hypok: {
      title: 'Ventricular ectopics', time: '1–2 h',
      text: 'She says her legs feel heavy. The monitor shows frequent ventricular ectopics.',
      vitals: { hr: 118, bp: '94/56', rr: 26, spo2: 97, gcs: 14, temp: 37.1 }, rhythm: 'ectopic',
      findings: ['Potassium 2.3 mmol/L', 'ECG: U waves, ventricular ectopics', 'Proximal weakness'],
      prompt: 'What do you do?',
      options: [
        { text: 'Pause any insulin and replace potassium IV in critical care with ECG monitoring', quality: 'best', next: 'insulin', tag: 'Certain', refs: ['ADA2024'],
          feedback: 'Potassium of 2.5 mmol/L or less during treatment carries higher mortality (adjusted OR 4.9, 95% CI 1.3–18.8). Use your local high-concentration protocol for rate and line.' },
        { text: 'Continue the current treatment, and add oral potassium chloride syrup every 4 hours', quality: 'danger', next: 'arrest', tag: 'Certain', refs: ['ADA2024'],
          feedback: 'She is vomiting and has an unstable rhythm. Oral replacement is too slow and unreliable.' },
        { text: 'Give sodium bicarbonate 100 mmol IV, as the acidosis is irritating the heart', quality: 'danger', next: 'arrest', tag: 'Certain', refs: ['ADA2024'],
          feedback: 'Bicarbonate lowers serum potassium further.' }
      ]
    },
    insulin: {
      title: 'Potassium now 3.7', time: '3–4 h',
      text: 'The monitor shows sinus rhythm and she is passing urine. Ketones have barely moved.',
      vitals: { hr: 108, bp: '106/66', rr: 28, spo2: 99, gcs: 15, temp: 37.0 },
      findings: ['Potassium 3.7 mmol/L', 'Glucose 410 mg/dL (22.8 mmol/L)', 'β-hydroxybutyrate 6.0 mmol/L', 'pH 7.08, bicarbonate 9 mmol/L'],
      prompt: 'How do you give insulin?',
      options: [
        { text: 'IV infusion at 5 U/h, with 20–30 mmol potassium in each litre', quality: 'best', next: 'glucose', tag: 'Certain', refs: ['ADA2024'],
          feedback: 'The fixed rate is 0.1 U/kg/h, which is 5 U/h at 50 kg. Aim to keep potassium at 4–5 mmol/L; check at 2 hours after starting insulin and every 4 hours after that.' },
        { text: 'IV infusion at 5 U/h, without potassium now that the level is normal', quality: 'danger', next: 'hypok', tag: 'Certain', refs: ['ADA2024'],
          feedback: 'Replacement is indicated below 5.0 mmol/L. A level of 3.7 will fall quickly on insulin.' },
        { text: 'Subcutaneous rapid-acting insulin every 2 hours on the general ward', quality: 'poor', next: 'glucose', tag: 'Certain', refs: ['ADA2024'],
          feedback: 'This works for uncomplicated mild or moderate DKA. Her bicarbonate below 10 mmol/L makes this severe, so she needs IV insulin and a high-care bed. Your senior changes the plan.' }
      ]
    },
    glucose: {
      title: 'Glucose falling fast', time: '10 h',
      text: 'She feels better and asks for food. The intern suggests that the insulin can come off, since the sugar is nearly controlled.',
      vitals: { hr: 94, bp: '112/70', rr: 22, spo2: 99, gcs: 15, temp: 36.9 },
      findings: ['Glucose 230 mg/dL (12.8 mmol/L)', 'β-hydroxybutyrate 3.4 mmol/L', 'pH 7.19, bicarbonate 12 mmol/L', 'Potassium 4.2 mmol/L'],
      prompt: 'What do you change?',
      options: [
        { text: 'Add 5–10% dextrose and reduce insulin to 2.5 U/h', quality: 'best', next: 'resolved', tag: 'Certain', refs: ['ADA2024'],
          feedback: 'Below 250 mg/dL (13.9 mmol/L), halve insulin to 0.05 U/kg/h. Dextrose lets insulin continue until ketosis clears. Hold glucose near 200 mg/dL (11.1 mmol/L).' },
        { text: 'Stop the insulin infusion and start a meal-time sliding scale', quality: 'danger', next: 'rebound', tag: 'Certain', refs: ['ADA2024'],
          feedback: 'Glucose corrects before ketoacidosis does. With ketones at 3.4 mmol/L she still has active DKA.' },
        { text: 'Continue insulin at 5 U/h with 0.9% saline until ketones clear', quality: 'danger', next: 'hypo', tag: 'Certain', refs: ['ADA2024'],
          feedback: 'Continuing insulin is right, but without dextrose and a lower rate she will become hypoglycaemic.' }
      ]
    },
    hypo: {
      title: 'Confused and sweating', time: '12 h',
      text: 'She is trembling and does not know where she is.',
      vitals: { hr: 122, bp: '124/76', rr: 20, spo2: 99, gcs: 13, temp: 36.6 },
      findings: ['Glucose 44 mg/dL (2.4 mmol/L)', 'β-hydroxybutyrate 2.1 mmol/L', 'Potassium 3.9 mmol/L'],
      prompt: 'How do you correct this?',
      options: [
        { text: 'Give IV dextrose now, then run dextrose with insulin at 0.05 U/kg/h', quality: 'best', next: 'resolved', tag: 'Certain', refs: ['ADA2024'],
          feedback: 'Correct the glucose at once but do not abandon insulin, as she is still ketotic. Check glucose every 1–2 hours.' },
        { text: 'Give IV dextrose now, stop insulin overnight and restart it tomorrow', quality: 'danger', next: 'rebound', tag: 'Certain', refs: ['ADA2024'],
          feedback: 'A person with type 1 diabetes and no insulin will become ketoacidotic again within hours.' }
      ]
    },
    rebound: {
      title: 'Ketosis returns', time: 'Several hours later',
      text: 'She is vomiting again and breathing deeply.',
      vitals: { hr: 118, bp: '102/64', rr: 30, spo2: 99, gcs: 14, temp: 37.0 },
      findings: ['Glucose 340 mg/dL (18.9 mmol/L)', 'β-hydroxybutyrate 5.8 mmol/L', 'pH 7.14, bicarbonate 10 mmol/L', 'Potassium 4.6 mmol/L'],
      prompt: 'What is the right response?',
      options: [
        { text: 'Restart IV insulin at 0.1 U/kg/h with fluids and potassium', quality: 'best', next: 'resolved', tag: 'Certain', refs: ['ADA2024'],
          feedback: 'Start the pathway again, and this time continue until ketones and pH meet the resolution criteria. Potassium of 4.6 is below 5.0, so replacement continues.' },
        { text: 'Give sodium bicarbonate, with correction doses of insulin when glucose is high', quality: 'danger', next: 'prolonged', tag: 'Certain', refs: ['ADA2024'],
          feedback: 'Bicarbonate is not indicated at pH 7.14, and intermittent doses do not reliably suppress ketogenesis.' },
        { text: 'Give a larger subcutaneous sliding-scale dose and recheck in 6 hours', quality: 'danger', next: 'prolonged', tag: 'Likely', refs: ['ADA2024'],
          feedback: 'This is the approach that caused the relapse. She needs continuous insulin and closer monitoring.' }
      ]
    },
    resolved: {
      title: 'Is it over?', time: '18–24 h',
      text: 'She is eating breakfast. The IV insulin is still running. The intern is worried that the bicarbonate is “still low”.',
      vitals: { hr: 82, bp: '116/72', rr: 16, spo2: 99, gcs: 15, temp: 36.8 },
      findings: ['Glucose 180 mg/dL (10 mmol/L)', 'β-hydroxybutyrate 0.4 mmol/L', 'pH 7.32, bicarbonate 17 mmol/L', 'Sodium 138, chloride 112 mmol/L'],
      prompt: 'What do you do with the insulin?',
      options: [
        { text: 'Give subcutaneous basal and meal-time insulin, and stop the infusion 1–2 hours later', quality: 'best', next: 'discharge', tag: 'Certain', refs: ['ADA2024'],
          feedback: 'DKA has resolved. That needs ketones below 0.6 mmol/L plus either pH of 7.3 or above or bicarbonate of 18 or above. She meets it on pH. The anion gap is 9, so the low bicarbonate is hyperchloraemic, from saline.' },
        { text: 'Stop the infusion now that she is eating, and give her first basal insulin dose at bedtime', quality: 'danger', next: 'rebound', tag: 'Certain', refs: ['ADA2024'],
          feedback: 'IV insulin wears off within minutes, which leaves her without insulin all day. Overlap by 1–2 hours.' },
        { text: 'Continue the infusion until the bicarbonate reaches 18 mmol/L, then switch', quality: 'ok', next: 'discharge', tag: 'Certain', refs: ['ADA2024'],
          feedback: 'Safe, but unnecessary. pH or bicarbonate will do, not both. Hyperchloraemic acidosis commonly delays transition when it is mistaken for persistent DKA.' }
      ]
    },
    discharge: {
      title: 'Before she goes home', time: 'Day 3',
      text: 'She is well. She mentions that she had been stretching her last insulin vial to save money.',
      vitals: { hr: 76, bp: '114/70', rr: 14, spo2: 99, gcs: 15, temp: 36.7 },
      findings: ['Eating normally', 'Ketones negative'],
      prompt: 'Which plan best prevents another admission?',
      options: [
        { text: 'Secure insulin she can afford, teach sick-day rules, and book early review', quality: 'best', next: 'well', tag: 'Likely', refs: ['ADA2024'],
          feedback: 'The precipitant was cost, so the plan has to solve cost. Sick-day rules cover ketone testing and never stopping basal insulin, so the next illness does not become DKA.' },
        { text: 'Restart her previous prescription, advise better adherence and book review in 6 months', quality: 'poor', next: 'readmitted', tag: 'Likely', refs: ['ADA2024'],
          feedback: 'The same prescription she could not afford will fail in the same way.' },
        { text: 'Prescribe premixed insulin, and tell her to skip doses on days she is not eating', quality: 'danger', next: 'readmitted', tag: 'Certain', refs: ['ADA2024'],
          feedback: 'Omitting insulin while unwell is a classic cause of DKA. Basal insulin continues even when she is not eating.' }
      ]
    },
    well: { title: 'Back in class', outcome: 'good', text: 'At her two-week review she has a month’s insulin in the fridge, ketone strips in her bag and a number to call.', vitals: { hr: 74, bp: '114/70', rr: 14, spo2: 99, gcs: 15, temp: 36.7 } },
    readmitted: { title: 'Back within weeks', outcome: 'mixed', text: 'She recovers from this episode but returns with another. The cause of the first was never dealt with.', vitals: { hr: 120, bp: '96/60', rr: 30, spo2: 99, gcs: 14, temp: 37.1 } },
    prolonged: { title: 'A long intensive care stay', outcome: 'mixed', text: 'Ketoacidosis persists for another two days before continuous insulin is restarted. She survives, after avoidable complications.', vitals: { hr: 124, bp: '90/54', rr: 32, spo2: 97, gcs: 13, temp: 37.6 } },
    arrest: { title: 'Ventricular fibrillation', outcome: 'bad', text: 'She arrests and cannot be resuscitated. DKA was treatable; severe hypokalaemia killed her.', vitals: { hr: 0, bp: '—', rr: 0, spo2: '—', gcs: 3, temp: 36.8 }, rhythm: 'vf' }
  }
});
