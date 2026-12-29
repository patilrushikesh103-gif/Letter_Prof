(window.CASES = window.CASES || []).push({
  id: 'organophosphorus',
  title: 'Found collapsed in the spray shed',
  summary: 'A 42-year-old farmer (60 kg) is brought in drowsy and drowning in secretions, with an open chlorpyrifos container beside him.',
  topic: 'Toxicology: organophosphorus poisoning',
  start: 'arrival',
  objectives: [
    'Resuscitate before decontaminating',
    'Titrate atropine to the right endpoints and recognise toxicity',
    'Weigh conflicting evidence on oximes',
    'Detect intermediate syndrome'
  ],
  refs: [
    { id: 'Lancet2008', text: 'Eddleston M, Buckley NA, Eyer P, Dawson AH. Management of acute organophosphorus pesticide poisoning. Lancet. 2008;371(9612):597-607.', url: 'https://doi.org/10.1016/S0140-6736(07)61202-1' },
    { id: 'Abedin2012', text: 'Abedin MJ, Sayeed AA, Basher A, et al. Open-label randomized clinical trial of atropine bolus injection versus incremental boluses plus infusion for organophosphate poisoning in Bangladesh. J Med Toxicol. 2012;8(2):108-117.', url: 'https://doi.org/10.1007/s13181-012-0214-6' },
    { id: 'Eddleston2009', text: 'Eddleston M, Eyer P, Worek F, et al. Pralidoxime in acute organophosphorus insecticide poisoning: a randomised controlled trial. PLoS Med. 2009;6(6):e1000104.', url: 'https://doi.org/10.1371/journal.pmed.1000104' }
  ],
  nodes: {
    arrival: {
      title: 'Arrival in casualty', time: '0 min',
      text: 'His brother found him an hour ago. His clothes smell of solvent. Frothy secretions are running from his mouth. Oxygen is available and intensive care has been called.',
      vitals: { hr: 52, bp: '84/50', rr: 32, spo2: 82, gcs: 9, temp: 36.4 },
      findings: ['Pinpoint pupils', 'Drenched in sweat', 'Crackles and wheeze throughout', 'Fasciculations in both calves'],
      prompt: 'What is your first priority?',
      options: [
        { text: 'Left lateral position, suction, oxygen, and atropine 3 mg IV with review at 5 minutes', quality: 'best', next: 'fivemin', tag: 'Certain', refs: ['Lancet2008'],
          feedback: 'Airway, oxygen and atropine come together. The recommended first bolus is 1–3 mg by severity. Remove contaminated clothing with standard precautions, without delaying resuscitation.' },
        { text: 'Gastric lavage straight away while he can still swallow, to limit any further absorption', quality: 'danger', next: 'crash', tag: 'Certain', refs: ['Lancet2008'],
          feedback: 'Lavage in a drowsy patient with an unprotected airway invites aspiration. No form of gastric decontamination has been shown to help, and it is considered only after full resuscitation.' },
        { text: 'Oxygen and fluids, then send plasma cholinesterase and treat once it confirms the diagnosis', quality: 'danger', next: 'crash', tag: 'Certain', refs: ['Lancet2008'],
          feedback: 'The toxidrome makes the diagnosis. Results are rarely back in time to change decisions, and butyrylcholinesterase does not track severity.' },
        { text: 'Oxygen first, and hold atropine until SpO₂ is above 94% because of the risk of arrhythmia', quality: 'danger', next: 'crash', tag: 'Likely', refs: ['Lancet2008'],
          feedback: 'This is traditional advice with little evidence behind it. He is hypoxic because of the secretions that atropine will dry.' }
      ]
    },
    crash: {
      title: 'Airway failing', time: 'Minutes later',
      text: 'Secretions fill his airway, he vomits, and his breathing becomes shallow and irregular.',
      vitals: { hr: 44, bp: '70/38', rr: 8, spo2: 68, gcs: 5, temp: 36.2 },
      findings: ['Vomit in the pharynx', 'Coarse crackles, worse on the right', 'Anaesthetist at the bedside'],
      prompt: 'What now?',
      options: [
        { text: 'Suction, intubate and ventilate, and double atropine boluses every 5 minutes', quality: 'best', next: 'endpoint', tag: 'Certain', refs: ['Lancet2008'],
          feedback: 'He meets the criteria for intubation, and he still needs rapid atropinisation. Atropine will not clear crackles caused by aspiration, so expect a focal area to persist.' },
        { text: 'Atropine 0.6 mg IV every 30 minutes, watching the pulse closely to avoid toxicity', quality: 'danger', next: 'death', tag: 'Certain', refs: ['Lancet2008', 'Abedin2012'],
          feedback: 'Too little and too slow. In the Bangladesh trial, incremental boluses plus infusion reached atropinisation in a mean of 24 minutes against 152 minutes with conventional boluses, with mortality of 8% against 22.5%. It was one open-label trial.' },
        { text: 'Pralidoxime 2 g IV on its own, since it acts on the cause and not just the symptoms', quality: 'danger', next: 'death', tag: 'Certain', refs: ['Lancet2008'],
          feedback: 'Oximes do not dry the airway in time. They are given with atropine and ventilation, never in their place.' }
      ]
    },
    fivemin: {
      title: 'Five minutes after atropine 3 mg', time: '5 min',
      text: 'A little better. You can still hear crackles from the end of the bed.',
      vitals: { hr: 64, bp: '88/54', rr: 30, spo2: 88, gcs: 10, temp: 36.5 },
      findings: ['Crackles and wheeze persist', 'Still sweating', 'Pupils pinpoint'],
      prompt: 'How do you continue atropine?',
      options: [
        { text: 'Give 6 mg now, then keep doubling every 5 minutes until he responds', quality: 'best', next: 'endpoint', tag: 'Certain', refs: ['Lancet2008', 'Abedin2012'],
          feedback: 'Double the dose at each 5-minute review until chest, pulse and pressure begin to improve, then stop doubling. The regimen is widely used, but the supporting trial evidence is limited.' },
        { text: 'Repeat 3 mg every 30 minutes, checking the pupils and pulse each time', quality: 'poor', next: 'crash', tag: 'Certain', refs: ['Lancet2008', 'Abedin2012'],
          feedback: 'Fixed doses at long intervals leave him hypoxic for hours. Pupils lag behind and are a poor early guide.' },
        { text: 'Hold further atropine, as the pulse is now rising and tachycardia is a risk', quality: 'danger', next: 'crash', tag: 'Certain', refs: ['Lancet2008'],
          feedback: 'A pulse of 64 is below the target of more than 80, and the chest is wet. Even tachycardia is not a contraindication to atropine here.' },
        { text: 'Give repeated large boluses until both pupils are widely dilated', quality: 'poor', next: 'toxic', tag: 'Certain', refs: ['Lancet2008'],
          feedback: 'Escalating is right, but the endpoint is wrong. Pupils respond late, and very dilated pupils suggest toxicity.' }
      ]
    },
    endpoint: {
      title: 'Chest clear', time: '20–30 min',
      text: 'After a cumulative 21 mg of atropine, the secretions have dried up. His pupils are still small.',
      vitals: { hr: 96, bp: '112/70', rr: 20, spo2: 96, gcs: 12, temp: 37.0 },
      findings: ['No generalised crackles or wheeze', 'Skin dry', 'Pupils 2 mm'],
      prompt: 'What do you do with the atropine?',
      options: [
        { text: 'Start an infusion of about 2–4 mg/h and review him often', quality: 'best', next: 'oxime', tag: 'Certain', refs: ['Lancet2008'],
          feedback: 'The rate is 10–20% of the total loading dose per hour: for 21 mg, 2.1–4.2 mg/h. Check often for both returning secretions and signs of excess.' },
        { text: 'Continue boluses every 5 minutes until his pupils dilate fully', quality: 'poor', next: 'toxic', tag: 'Certain', refs: ['Lancet2008'],
          feedback: 'The targets are met: clear chest, pulse above 80 and systolic pressure above 80 mmHg. Chasing the pupils leads to toxicity.' },
        { text: 'Stop atropine and observe, as he has now been fully treated', quality: 'danger', next: 'crash', tag: 'Certain', refs: ['Lancet2008'],
          feedback: 'The enzyme is still inhibited, so cholinergic features return once atropine wears off.' }
      ]
    },
    toxic: {
      title: 'Agitated, hot and pulling at his lines', time: '1–2 h',
      text: 'He is shouting and picking at the air. The ward is warm. A relative asks whether to tie his hands.',
      vitals: { hr: 148, bp: '138/84', rr: 26, spo2: 96, gcs: 12, temp: 39.1 },
      findings: ['Pupils widely dilated', 'No bowel sounds', 'Palpable bladder', 'Chest clear'],
      prompt: 'How do you manage this?',
      options: [
        { text: 'Pause atropine, cool him, sedate with a benzodiazepine, then restart lower', quality: 'best', next: 'oxime', tag: 'Certain', refs: ['Lancet2008'],
          feedback: 'Agitation, fever, absent bowel sounds and urinary retention mean atropine excess. Pause for 30–60 minutes, let it settle and restart at a lower rate. Check for hypoxia and catheterise if needed.' },
        { text: 'Tie his hands to protect the IV lines, and continue atropine at the same dose', quality: 'danger', next: 'hyperthermia', tag: 'Certain', refs: ['Lancet2008'],
          feedback: 'Restraint in the heat risks severe hyperthermia, and atropine has already stopped him sweating.' },
        { text: 'Give a further atropine bolus, as agitation is a sign of untreated poisoning', quality: 'danger', next: 'hyperthermia', tag: 'Certain', refs: ['Lancet2008'],
          feedback: 'Read the whole picture: a dry clear chest, dilated pupils and a silent abdomen point to excess, not deficiency.' }
      ]
    },
    oxime: {
      title: 'The oxime question', time: '3 h',
      text: 'He is stable on an atropine infusion. Your registrar says pralidoxime is mandatory. The consultant says it does not work. Chlorpyrifos is a diethyl compound.',
      vitals: { hr: 92, bp: '118/72', rr: 20, spo2: 96, gcs: 13, temp: 37.4 },
      findings: ['About 4 h since he was last seen well', 'Pralidoxime chloride in stock'],
      prompt: 'What do you do? More than one answer is defensible.',
      options: [
        { text: 'Give pralidoxime 2 g IV over 20–30 minutes, then 0.5–1 g/h, alongside atropine', quality: 'best', next: 'weakness', tag: 'Likely', refs: ['Lancet2008', 'Eddleston2009'],
          feedback: 'Defensible. WHO advice cited in the 2008 review is to give an oxime to symptomatic patients who need atropine, and enzyme inhibited by diethyl compounds ages slowly (half-life about 33 h). One Indian trial of high-dose pralidoxime in moderate poisoning found lower mortality (1% v 8%). The next trial did not support it.' },
        { text: 'Withhold pralidoxime after senior discussion, and continue atropine', quality: 'best', next: 'weakness', tag: 'Likely', refs: ['Eddleston2009', 'Lancet2008'],
          feedback: 'Defensible. In a placebo-controlled trial of 235 patients, mortality was 24.8% with pralidoxime and 15.8% with placebo (adjusted HR 1.69, 95% CI 0.88–3.26). The interval includes both benefit and harm, so this is absence of proven benefit, not proof of harm. Record your reasoning and follow your unit’s protocol.' },
        { text: 'Give pralidoxime 2 g as a rapid IV push alongside atropine, to reactivate enzyme quickly', quality: 'poor', next: 'weakness', tag: 'Certain', refs: ['Lancet2008'],
          feedback: 'Rapid boluses cause vomiting, tachycardia and diastolic hypertension. Give the loading dose over 20–30 minutes.' },
        { text: 'Start pralidoxime and stop the atropine infusion, to avoid giving two antidotes', quality: 'danger', next: 'crash', tag: 'Certain', refs: ['Lancet2008'],
          feedback: 'They act at different sites. Atropine blocks muscarinic receptors; an oxime may reactivate the enzyme. Stopping atropine lets the secretions return.' }
      ]
    },
    weakness: {
      title: 'Awake, but cannot lift his head', time: '36 h',
      text: 'He is conscious and his chest is dry. The nurse notices he cannot raise his head from the pillow, and his voice is weak.',
      vitals: { hr: 98, bp: '124/78', rr: 34, spo2: 91, gcs: 15, temp: 37.1 },
      findings: ['Neck flexion weak', 'Tidal volume 240 mL (4 mL/kg)', 'No secretions, pupils mid-size'],
      prompt: 'What is happening, and what do you do?',
      options: [
        { text: 'Intermediate syndrome: intubate and ventilate electively', quality: 'best', next: 'recovery', tag: 'Certain', refs: ['Lancet2008'],
          feedback: 'Neck flexor weakness warns of peripheral respiratory failure. A tidal volume below 5 mL/kg is an indication for ventilation. Act before he arrests, and keep testing neck strength.' },
        { text: 'Recurrent cholinergic crisis: double the atropine infusion and review', quality: 'danger', next: 'arrestlate', tag: 'Certain', refs: ['Lancet2008'],
          feedback: 'He has no muscarinic signs. This is failure at the neuromuscular junction, a nicotinic site where atropine has no useful effect.' },
        { text: 'Fatigue after a severe illness: move him to the general ward and mobilise', quality: 'danger', next: 'arrestlate', tag: 'Certain', refs: ['Lancet2008'],
          feedback: 'Intermediate syndrome strikes conscious patients who seem to be recovering. It is an important cause of death after initial stabilisation.' }
      ]
    },
    recovery: {
      title: 'Off the ventilator', time: 'Day 9',
      text: 'He is walking and eating. The accident form says “exposure while spraying”. No one has asked him what happened.',
      vitals: { hr: 78, bp: '122/76', rr: 16, spo2: 98, gcs: 15, temp: 36.8 },
      findings: ['Normal neck strength', 'Relatives at the bedside'],
      prompt: 'What must happen before he goes home?',
      options: [
        { text: 'Ask him alone, gently, how it happened and whether he meant to harm himself', quality: 'best', next: 'home', tag: 'Likely', refs: ['Lancet2008'],
          feedback: 'Most severe poisonings in rural Asia are intentional, so ask everyone, in private and without judgement. Arrange mental health review and safe pesticide storage as needed. If it was occupational, cover protective equipment. Follow local medico-legal reporting rules.' },
        { text: 'Ask him about self-harm on the ward round, with his relatives there to support him', quality: 'poor', next: 'missed', tag: 'Likely',
          feedback: 'The right question in the wrong setting. Many people will not disclose distress, or family conflict, in front of relatives.' },
        { text: 'Accept the form as written, and give him a leaflet on gloves, masks and safe spraying', quality: 'poor', next: 'missed', tag: 'Likely', refs: ['Lancet2008'],
          feedback: 'Intent has been assumed, not assessed. If this was self-harm, he goes home to the same risk and the same container.' }
      ]
    },
    home: { title: 'Home with support', outcome: 'good', text: 'He tells you about a failed crop and mounting debt. He agrees to see the psychiatrist, and his brother will keep the pesticides locked away.', vitals: { hr: 76, bp: '122/76', rr: 14, spo2: 99, gcs: 15, temp: 36.8 } },
    missed: { title: 'Medically fit, question unanswered', outcome: 'mixed', text: 'He nods, says little and goes home. The cause of his poisoning was never established and no follow-up is planned.', vitals: { hr: 78, bp: '122/76', rr: 16, spo2: 98, gcs: 15, temp: 36.8 } },
    hyperthermia: { title: 'Severe hyperthermia', outcome: 'bad', text: 'His temperature reaches 41.6 °C. He develops seizures, rhabdomyolysis and multi-organ failure. The poisoning was controlled; the treatment harmed him.', vitals: { hr: 168, bp: '78/40', rr: 38, spo2: 90, gcs: 5, temp: 41.6 } },
    arrestlate: { title: 'Respiratory arrest on the ward', outcome: 'bad', text: 'He is found apnoeic at the next observation round. Circulation is restored, but he has severe hypoxic brain injury.', vitals: { hr: 38, bp: '60/30', rr: 0, spo2: 54, gcs: 3, temp: 36.6 } },
    death: { title: 'Death from respiratory failure', outcome: 'bad', text: 'He dies hypoxic, with secretions still filling his airway. Look back at how long he went without adequate atropine and ventilation.', vitals: { hr: 0, bp: '—', rr: 0, spo2: '—', gcs: 3, temp: 36.0 }, rhythm: 'flat' }
  }
});
