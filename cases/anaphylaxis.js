(window.CASES = window.CASES || []).push({
  id: 'anaphylaxis',
  title: 'Collapse during a ceftriaxone infusion',
  summary: 'A 28-year-old woman (60 kg) becomes breathless and hypotensive minutes into her first antibiotic dose on the surgical ward.',
  topic: 'Emergency pharmacology: anaphylaxis',
  start: 'onset',
  objectives: [
    'Recognise anaphylaxis and give adrenaline by the correct route, dose and site',
    'Escalate when the first dose fails',
    'Plan observation, investigation and discharge'
  ],
  refs: [
    { id: 'WAO2020', text: 'Cardona V, Ansotegui IJ, Ebisawa M, et al. World Allergy Organization anaphylaxis guidance 2020. World Allergy Organ J. 2020;13(10):100472.', url: 'https://doi.org/10.1016/j.waojou.2020.100472' },
    { id: 'RCUK2022', text: 'Whyte AF, Soar J, Dodd A, et al. Emergency treatment of anaphylaxis: concise clinical guidance. Clin Med (Lond). 2022;22(4):332-339.', url: 'https://doi.org/10.7861/clinmed.2022-0073' }
  ],
  nodes: {
    onset: {
      title: 'Minutes into the infusion', time: '0 min',
      text: 'She is scratching her arms, her voice is hoarse and she says she cannot breathe. Ceftriaxone is still running. She takes no regular medicines and has no known allergies.',
      vitals: { hr: 128, bp: '78/40', rr: 30, spo2: 90, gcs: 15 },
      findings: ['Widespread urticaria', 'Bilateral expiratory wheeze', 'Baseline BP this morning 116/74'],
      prompt: 'What do you do first?',
      options: [
        { text: 'Stop the infusion, call for help and give adrenaline 0.5 mg IM into the anterolateral thigh', quality: 'best', next: 'second', tag: 'Certain', refs: ['WAO2020', 'RCUK2022'],
          feedback: 'IM adrenaline is first-line: 0.01 mg/kg to a maximum of 0.5 mg, which is 0.5 mL of 1 mg/mL (1:1000). At 60 kg she needs the full 0.5 mg. Remove the trigger and call for help at the same time.' },
        { text: 'Stop the infusion and give hydrocortisone 200 mg IV with chlorphenamine 10 mg IV, then reassess', quality: 'danger', next: 'delay', tag: 'Certain', refs: ['WAO2020'],
          feedback: 'Neither drug treats airway obstruction or shock. Antihistamines mainly relieve skin symptoms, and rapid IV chlorphenamine can itself lower blood pressure. Steroids may give no acute benefit. The harm is the delay to adrenaline.' },
        { text: 'Stop the infusion and push adrenaline 0.5 mg IV, undiluted, for the fastest possible effect', quality: 'danger', next: 'arrhythmia', tag: 'Certain', refs: ['WAO2020'],
          feedback: 'Bolus IV adrenaline can cause fatal arrhythmias. The IV route is not recommended for initial treatment. If it is used later, it belongs in a monitored patient, preferably as a pump infusion run by experienced staff.' },
        { text: 'Stop the infusion, start oxygen and IV fluids, and send a tryptase to confirm the diagnosis before giving drugs', quality: 'danger', next: 'delay', tag: 'Certain', refs: ['WAO2020'],
          feedback: 'Oxygen and fluids help, but anaphylaxis is a clinical diagnosis: she already has skin, airway and circulatory involvement. A normal tryptase would not exclude it, and waiting delays adrenaline.' }
      ]
    },
    delay: {
      title: 'No adrenaline yet', time: '8 min',
      text: 'She is now drowsy and grey. The wheeze is quieter because very little air is moving.',
      vitals: { hr: 142, bp: '62/30', rr: 36, spo2: 82, gcs: 12 },
      findings: ['Lip and tongue swelling', 'Poor air entry', 'Capillary refill 5 s'],
      prompt: 'What now?',
      options: [
        { text: 'Lay her flat and give adrenaline 0.5 mg IM into the thigh', quality: 'best', next: 'second', tag: 'Certain', refs: ['WAO2020'],
          feedback: 'Late, but still the right treatment. Every other measure is an addition to adrenaline, not a replacement for it.' },
        { text: 'Lay her flat and give adrenaline 0.5 mg subcutaneously over the deltoid', quality: 'poor', next: 'second', tag: 'Likely', refs: ['WAO2020'],
          feedback: 'Right drug, wrong route and site. Guidance specifies IM injection into the vastus lateralis. Absorption from under the skin is likely to be slower, particularly in shock.' },
        { text: 'Give a second dose of hydrocortisone with nebulised salbutamol 5 mg for the bronchospasm', quality: 'danger', next: 'arrest', tag: 'Certain', refs: ['WAO2020'],
          feedback: 'Salbutamol is an adjunct for bronchoconstriction. It does nothing for shock or laryngeal oedema. She has still not had adrenaline.' }
      ]
    },
    arrhythmia: {
      title: 'Broad-complex tachycardia', time: 'Seconds after the IV bolus',
      text: 'She clutches her chest. The monitor shows runs of ventricular tachycardia between sinus beats. She still has a pulse.',
      vitals: { hr: 176, bp: '88/50', rr: 32, spo2: 91, gcs: 14 }, rhythm: 'vt',
      findings: ['Palpable pulse', 'Chest tightness', 'Wheeze still present'],
      prompt: 'How do you respond?',
      options: [
        { text: 'Stop IV boluses, attach defibrillator pads, give oxygen and call the arrest team', quality: 'best', next: 'second', tag: 'Likely', refs: ['WAO2020'],
          feedback: 'IV adrenaline has a short action, so runs of VT often settle once boluses stop. If anaphylaxis persists, go back to IM dosing with monitoring.' },
        { text: 'Give metoprolol 5 mg IV slowly to control the rate, then recheck the blood pressure in 5 minutes', quality: 'danger', next: 'arrest', tag: 'Likely', refs: ['WAO2020'],
          feedback: 'Beta-blockade opposes the drug keeping her alive. Patients on beta-blockers can respond poorly to adrenaline, which is why glucagon is considered for them.' },
        { text: 'Repeat the adrenaline IV bolus, as she is still wheezy and her blood pressure is low', quality: 'danger', next: 'arrest', tag: 'Certain', refs: ['WAO2020'],
          feedback: 'This repeats the cause of the arrhythmia.' }
      ]
    },
    second: {
      title: 'Five minutes after IM adrenaline', time: '5 min after dose 1',
      text: 'Slightly better, but still wheezy and hypotensive. She feels faint and wants to get up to use the toilet.',
      vitals: { hr: 124, bp: '82/45', rr: 28, spo2: 92, gcs: 15 },
      findings: ['Persistent wheeze', 'One 20G cannula in place'],
      prompt: 'What is your next step?',
      options: [
        { text: 'Keep her flat, repeat adrenaline 0.5 mg IM, and give oxygen and crystalloid 20 mL/kg', quality: 'best', next: 'refractory', tag: 'Certain', refs: ['WAO2020'],
          feedback: 'Repeat IM adrenaline every 5–15 minutes if symptoms persist. For 60 kg, 20 mL/kg is 1,200 mL, ideally through a wide-bore cannula. Supine suits hypotension; sitting is reserved for patients whose main problem is breathing.' },
        { text: 'Continue oxygen and wait 30 minutes for the first dose to take full effect before considering another', quality: 'danger', next: 'collapse', tag: 'Certain', refs: ['WAO2020'],
          feedback: 'The repeat interval is 5–15 minutes. Persistent hypotension at 5 minutes is an indication for another dose.' },
        { text: 'Help her walk slowly to the toilet with a nurse on each side, then repeat the observations', quality: 'danger', next: 'collapse', tag: 'Likely', refs: ['WAO2020'],
          feedback: 'She is vasodilated and leaking plasma. Standing cuts venous return and can precipitate collapse. Keep her flat.' }
      ]
    },
    collapse: {
      title: 'She loses consciousness', time: 'Moments later',
      text: 'She slumps to the floor. There is a weak carotid pulse and she is breathing.',
      vitals: { hr: 146, bp: '54/28', rr: 34, spo2: 84, gcs: 7 },
      findings: ['Weak central pulse', 'Radial pulse absent'],
      prompt: 'Your immediate action?',
      options: [
        { text: 'Protect the airway, keep her flat, repeat IM adrenaline, and give oxygen and fluids', quality: 'best', next: 'refractory', tag: 'Certain', refs: ['WAO2020'],
          feedback: 'Correct: adrenaline, position, oxygen and volume together, and call the arrest team. If she lies on her back, someone must hold the airway; if left unsupported, she needs the recovery position. Start CPR if the pulse is lost.' },
        { text: 'Give glucagon 1 mg IV as the next-line agent, since she has not responded to adrenaline', quality: 'poor', next: 'arrest', tag: 'Likely', refs: ['WAO2020'],
          feedback: 'Glucagon is considered when adrenaline fails, particularly in patients on beta-blockers, and the evidence is very limited. She takes no beta-blocker and has had too little adrenaline.' },
        { text: 'Give hydrocortisone 200 mg IV and rapid fluids, and wait for the blood pressure to respond', quality: 'danger', next: 'arrest', tag: 'Certain', refs: ['WAO2020'],
          feedback: 'Steroids do not reverse acute shock.' }
      ]
    },
    refractory: {
      title: 'Still hypotensive after repeated IM doses', time: '20 min',
      text: 'Repeated IM adrenaline and 1,200 mL of crystalloid have helped the wheeze, but her blood pressure will not hold.',
      vitals: { hr: 130, bp: '80/42', rr: 26, spo2: 95, gcs: 14 },
      findings: ['Wheeze reduced', 'Warm, flushed peripheries', 'Now on a cardiac monitor'],
      prompt: 'How do you escalate?',
      options: [
        { text: 'Arrange a monitored adrenaline infusion by pump, repeating IM doses until it runs', quality: 'best', next: 'stable', tag: 'Certain', refs: ['WAO2020'],
          feedback: 'Call critical care early. This is the place for IV adrenaline: refractory disease, continuous monitoring, an infusion pump and staff who know the protocol. Follow your local dilution chart.' },
        { text: 'Accept that the adrenaline limit has been reached, and switch to IV antihistamine and steroid', quality: 'danger', next: 'icu', tag: 'Certain', refs: ['WAO2020'],
          feedback: 'The 0.5 mg ceiling applies to each dose, not to the whole episode. Doses are repeated while the reaction is refractory.' },
        { text: 'Give adrenaline 0.5 mg as an undiluted IV push, now that she is on a cardiac monitor', quality: 'danger', next: 'arrhythmia', tag: 'Certain', refs: ['WAO2020'],
          feedback: 'A monitor detects the arrhythmia; it does not prevent it. Use a dilute, titrated infusion.' }
      ]
    },
    stable: {
      title: 'Stable on the high-dependency unit', time: '90 min',
      text: 'The infusion has been weaned off. She is comfortable and asks when she can go home.',
      vitals: { hr: 92, bp: '112/70', rr: 16, spo2: 98, gcs: 15 },
      findings: ['Chest clear', 'Urticaria fading', 'Surgical team wants an alternative antibiotic'],
      prompt: 'What is the plan for the next few hours?',
      options: [
        { text: 'Send a tryptase now and continue monitored observation, longer than usual because she needed several doses', quality: 'best', next: 'discharge', tag: 'Certain', refs: ['WAO2020'],
          feedback: 'Tryptase peaks 1–2 hours after onset, so this is the right moment. About half of biphasic reactions occur within the first 6–12 hours; severe reactions and multiple adrenaline doses call for observation.' },
        { text: 'Discharge her at 2 hours with cetirizine, as she is symptom-free', quality: 'danger', next: 'biphasic', tag: 'Certain', refs: ['WAO2020'],
          feedback: 'She had a severe reaction needing repeated adrenaline, and the usual window for a biphasic reaction is still open.' },
        { text: 'Observe her, but skip the tryptase because a normal result would rule out anaphylaxis and confuse the notes', quality: 'poor', next: 'discharge', tag: 'Certain', refs: ['WAO2020'],
          feedback: 'Observation is right. The reasoning about tryptase is not: a normal level does not exclude anaphylaxis, and a raised one supports the diagnosis and later allergy work-up.' }
      ]
    },
    discharge: {
      title: 'Ready to leave', time: 'Next day',
      text: 'She has had no recurrence. Her surgical infection is responding to a drug from another class.',
      vitals: { hr: 78, bp: '118/74', rr: 14, spo2: 99, gcs: 15 },
      findings: ['Asymptomatic for 24 h'],
      prompt: 'Which discharge plan is best?',
      options: [
        { text: 'Name the drug on her record, give an action plan with adrenaline, and refer to an allergist', quality: 'best', next: 'well', tag: 'Certain', refs: ['WAO2020'],
          feedback: 'Give the plan in writing and have her teach it back. Baseline tryptase is taken at least 24 hours after symptoms resolve. The guidance advises providing adrenaline; where auto-injectors are unavailable, teach an alternative such as a pre-filled syringe. For a drug allergy confined to hospital use, how much an auto-injector adds is a specialist judgement.' },
        { text: 'Write “drug allergy” in the notes, and discharge her with an antihistamine to take if it ever recurs', quality: 'poor', next: 'unprepared', tag: 'Certain', refs: ['WAO2020'],
          feedback: 'The record names no drug, and an antihistamine is not a rescue treatment for anaphylaxis.' },
        { text: 'Give a supervised ceftriaxone test dose on the ward, with steroid cover, to settle the diagnosis', quality: 'danger', next: 'biphasic', tag: 'Certain', refs: ['WAO2020'],
          feedback: 'Avoidance and a safe substitute are mandatory. Any skin test or graded challenge belongs in specialist hands, and only when there is no alternative.' }
      ]
    },
    well: { title: 'Home, safe and prepared', outcome: 'good', text: 'She leaves with a named drug allergy on her record, a plan she can repeat back to you and an allergy appointment.', vitals: { hr: 76, bp: '118/74', rr: 14, spo2: 99, gcs: 15 } },
    unprepared: { title: 'Survived, but unprotected', outcome: 'mixed', text: 'Four months later another clinic asks about allergies. She says “some injection”. Nobody can tell which drug to avoid.', vitals: { hr: 80, bp: '120/76', rr: 14, spo2: 99, gcs: 15 } },
    biphasic: { title: 'The reaction returns', outcome: 'mixed', text: 'Urticaria, wheeze and hypotension recur. She is resuscitated with IM adrenaline and admitted to intensive care. This episode was avoidable.', vitals: { hr: 134, bp: '74/38', rr: 32, spo2: 88, gcs: 13 } },
    icu: { title: 'Prolonged shock', outcome: 'mixed', text: 'Without further adrenaline she remains in shock until the critical care team arrives. She survives with acute kidney injury and a long intensive care stay.', vitals: { hr: 138, bp: '64/34', rr: 30, spo2: 90, gcs: 11 } },
    arrest: { title: 'Cardiac arrest', outcome: 'bad', text: 'She loses her pulse. Despite resuscitation she does not survive. Trace the path back to the moment effective adrenaline was delayed or misused.', vitals: { hr: 0, bp: '—', rr: 0, spo2: '—', gcs: 3 }, rhythm: 'flat' }
  }
});
