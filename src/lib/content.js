const questionFiles = import.meta.glob('../../content/questions/*.json', { eager: true, import: 'default' });
const cardFiles = import.meta.glob('../../content/interview/*.json', { eager: true, import: 'default' });
import suite from '../../content/api-lab/suite.json';

const byOrder = (a, b) => (a.order ?? 99) - (b.order ?? 99) || a.category.localeCompare(b.category);

export const CATEGORIES = Object.values(questionFiles).sort(byOrder).map((f) => ({
  name: f.category,
  description: f.description,
  syllabus: f.syllabus,
  track: f.track || 'shared',
  count: f.questions.length,
}));

export const QUESTIONS = Object.values(questionFiles)
  .sort(byOrder)
  .flatMap((f) => f.questions.map((q) => ({ ...q, category: f.category, track: f.track || 'shared' })));

export const CARD_CATEGORIES = Object.values(cardFiles).sort(byOrder).map((f) => ({ name: f.category, track: f.track || 'shared' }));
export const CARDS = Object.values(cardFiles)
  .sort(byOrder)
  .flatMap((f) => f.cards.map((c) => ({ ...c, category: f.category, track: f.track || 'shared' })));

export const API_CASES = suite.cases;
export const API_GROUPS = [...new Set(suite.cases.map((c) => c.group))];
