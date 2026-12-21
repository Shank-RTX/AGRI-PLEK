/* Phase 6 — learning, community and agricultural knowledge (local-only). */

export const LEARNING_TABS = [
  { id: 'learn', label: 'Learning centre' },
  { id: 'toolkits', label: 'Toolkits' },
  { id: 'community', label: 'Community' },
  { id: 'needs', label: 'Unmet needs' },
  { id: 'extension', label: 'Extension mode' }
];

export const initialTutorials = [
  { id: 'tut-1', title: 'Set up a soil sensor in 15 minutes', toolId: 'rootsense', level: 'Beginner', minutes: 15, steps: ['Charge and place the probe at root depth.', 'Connect the gateway and confirm a green signal.', 'Set moisture thresholds for your crop.', 'Read the first alert and act on it.'], video: 'https://example.com/videos/rootsense-setup', guide: 'A practical walkthrough for first-time sensor users.' },
  { id: 'tut-2', title: 'Plan irrigation before the heat hits', toolId: 'dripiq', level: 'Beginner', minutes: 10, steps: ['Map zones and crop water needs.', 'Set a watering window for early morning.', 'Use soil readings to skip unnecessary cycles.', 'Review weekly water use.'], video: 'https://example.com/videos/dripiq-plan', guide: 'Use weather and soil data together to save water.' },
  { id: 'tut-3', title: 'Record farm costs for a full season', toolId: 'ledger', level: 'Intermediate', minutes: 12, steps: ['Create crop or livestock enterprises.', 'Log inputs the day you buy them.', 'Capture sales and harvest weights.', 'Export a season report.'], video: 'https://example.com/videos/ledger-season', guide: 'Good records make pricing and borrowing easier.' }
];

export const initialArticles = [
  { id: 'art-1', title: 'How to choose a farm tool you can trust', tag: 'Buying guide', minutes: 5, date: '2026-11-20', author: 'Chronicle Editorial', body: 'Start with the problem, not the product name. Check whether the tool works on your devices, in your language and with your internet reality. Look for a clear provider identity, recent updates, and a plain explanation of what the tool can and cannot do.' },
  { id: 'art-2', title: 'Offline-first technology for rural farms', tag: 'Connectivity', minutes: 4, date: '2026-11-14', author: 'Field Desk', body: 'Offline capability matters when network coverage is weak or expensive. A good offline tool stores records safely on the device, shows when it last synced, and avoids losing farmer data when signal drops.' },
  { id: 'art-3', title: 'What an agronomic review means', tag: 'Trust', minutes: 4, date: '2026-11-10', author: 'Chronicle Editorial', body: 'A technical check confirms that a tool works as described. An agronomic review is different: a qualified expert assesses whether the farming advice is sound for the stated crop, climate and practice. Identity verification never replaces agronomic review.' }
];

export const initialExpertRecommendations = [
  { id: 'exp-1', expert: 'Dr. L. Moyo', role: 'Agronomist', area: 'Maize and soil health', date: '2026-11-18', recommendation: 'For small maize plots, start with a soil moisture sensor and a simple record-keeping app before buying complex automation.', toolIds: ['rootsense', 'soilkit', 'ledger'] },
  { id: 'exp-2', expert: 'N. Dlamini', role: 'Extension lead', area: 'Water management', date: '2026-11-12', recommendation: 'Pair weather alerts with irrigation scheduling. Alerts alone do not save water unless someone acts on them.', toolIds: ['forecast', 'dripiq'] },
  { id: 'exp-3', expert: 'Prof. A. Sato', role: 'Livestock systems researcher', area: 'Livestock traceability', date: '2026-11-05', recommendation: 'Traceability tools are most useful when the whole herd record is kept in one place and updated the same day.', toolIds: ['herdwatch'] }
];

export const initialToolkits = [
  { id: 'kit-smallholder', name: 'Smallholder Farmer Starter Kit', audience: 'Smallholder farmers', desc: 'Affordable basics for soil, weather and records.', toolIds: ['soilkit', 'forecast', 'ledger'], curatedBy: 'Chronicle Editorial' },
  { id: 'kit-maize', name: 'Maize Farming Toolkit', audience: 'Maize growers', desc: 'Plan, monitor moisture and scout crop stress.', toolIds: ['cropwise', 'rootsense', 'drone'], curatedBy: 'Chronicle Editorial' },
  { id: 'kit-livestock', name: 'Livestock Management Toolkit', audience: 'Livestock farmers', desc: 'Track herd health, movement and daily records.', toolIds: ['herdwatch', 'ledger'], curatedBy: 'Chronicle Editorial' },
  { id: 'kit-water', name: 'Water Conservation Toolkit', audience: 'Irrigated farms', desc: 'Measure, schedule and reduce water waste.', toolIds: ['rootsense', 'dripiq', 'forecast'], curatedBy: 'Chronicle Editorial' },
  { id: 'kit-digital', name: 'Digital Farm Management Toolkit', audience: 'Farm managers', desc: 'Run operations, finances and field records in one workflow.', toolIds: ['ledger', 'cropwise', 'harvestmate'], curatedBy: 'Chronicle Editorial' }
];

export const initialDiscussions = [
  { id: 'disc-1', title: 'Which soil test is useful before planting maize?', author: 'Farmer Nia', role: 'Farmer', date: '2026-11-25', body: 'I can only afford one test this season. Should I start with pH or a full nutrient test?', replies: [{ id: 'rep-1', author: 'Extension Sam', role: 'Extension officer', date: '2026-11-25', body: 'Start with pH and nitrogen if budget is tight. It tells you whether fertilizer will actually be available to the crop.' }], status: 'open' },
  { id: 'disc-2', title: 'How are you tracking livestock treatments offline?', author: 'Kabelo', role: 'Farmer', date: '2026-11-22', body: 'Our network drops often. I need a simple way to keep treatment records that can sync later.', replies: [], status: 'open' }
];

export const initialNeeds = [
  { id: 'need-1', title: 'Simple offline pest photo diagnosis for tomatoes', problem: 'My tomatoes get leaf spots but I do not know if it is blight or nutrient stress. I need something that works without constant internet.', crop: 'Tomatoes', region: 'Southern Africa', author: 'Lerato', votes: 12, voters: ['acc-farmer-jordan'], status: 'open', date: '2026-11-24', replies: [{ author: 'AgriDev Coop', role: 'Developer', text: 'We can prototype an offline photo checklist with local extension images.' }] },
  { id: 'need-2', title: 'Shared cold-storage booking for small vegetable growers', problem: 'We lose produce after harvest because we cannot see available cold room space nearby.', crop: 'Vegetables', region: 'East Africa', author: 'Musa', votes: 8, voters: [], status: 'open', date: '2026-11-21', replies: [] },
  { id: 'need-3', title: 'USSD market prices for remote cattle farmers', problem: 'Smartphone apps do not reach us. We need prices and buyer contacts by basic phone.', crop: 'Livestock', region: 'West Africa', author: 'Amina', votes: 15, voters: [], status: 'open', date: '2026-11-18', replies: [] }
];

export function makeNeed({ title, problem, crop, region, author }) {
  return { id: 'need-' + Date.now().toString(36), title: title.trim(), problem: problem.trim(), crop: crop.trim(), region: region.trim(), author, votes: 1, voters: [], status: 'open', date: new Date().toISOString().slice(0, 10), replies: [] };
}

export function makeDiscussion({ title, body, author, role }) {
  return { id: 'disc-' + Date.now().toString(36), title: title.trim(), body: body.trim(), author, role, date: new Date().toISOString().slice(0, 10), replies: [], status: 'open' };
}

export function shareText(title, url) {
  return `${title}\n${url}`;
}
