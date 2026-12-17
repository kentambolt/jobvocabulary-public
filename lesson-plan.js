'use strict';
// A lesson contains public course choices only. Never encode a learner, list or answer.
var LessonPlan = {
  sizes: [0, 10, 20, 50],
  size(value) { return this.sizes.includes(Number(value)) ? Number(value) : 0; },
  count(pack, cats, diff) {
    return pack.categories.reduce((total, cat) =>
      total + (!cats || cats.includes(cat.key) ? cat.n.slice(1, diff + 1).reduce((a,b) => a+b,0) : 0), 0);
  },
  available(pack, cats, diff = 1) {
    if (!pack || !cats?.length) return diff;
    // Every selected topic must have something to practise, including merged course sections.
    return pack.categories.reduce((level, cat) => {
      if (!cats.includes(cat.key)) return level;
      return Math.max(level, cat.n.findIndex((count,i) => i > 0 && count > 0));
    }, diff);
  },
  topics(pack, param) {
    if (!pack || !param) return null;
    const requested = new Set(param.split(','));
    const keys = [...requested].filter(key=>pack.categories.some(cat=>cat.key===key));
    return keys.length ? keys : null;
  },
  link(pack, target, cats, level, size, starter = false) {
    if (!pack || !Object.hasOwn(pack.name,target)) return '';
    const params = new URLSearchParams({start:pack.id, target, lesson:'1'});
    if (starter) {
      params.set('path',pack.id+'-first-steps');
      return 'https://jobvocabulary.com/#' + params;
    }
    if (cats && !cats.length) return '';
    const topics = this.topics(pack, cats?.join(','));
    if (cats && topics?.length !== new Set(cats).size) return '';
    if (topics && topics.length < pack.categories.length) params.set('topics',topics.join(','));
    if ([1,2,3].includes(level)) params.set('level',this.available(pack,params.has('topics') ? topics : null,level));
    params.set('round', String(this.size(size)));
    return 'https://jobvocabulary.com/#' + params;
  },
  roundKey(settings, modes) {
    return JSON.stringify([settings.pack,settings.target,settings.base,settings.starterPath || '',
      [...(settings.cats || [])].sort(),[...modes].sort(),this.size(settings.roundSize)]);
  },
  round(state, settings, modes) {
    const limit = this.size(settings.roundSize);
    if (!limit) return null;
    const key = this.roundKey(settings,modes);
    const prev = state.lessonRound;
    if (prev?.key === key && prev.limit === limit && Number.isInteger(prev.answered) &&
      prev.answered >= 0 && prev.answered <= limit && Number.isInteger(prev.correct) &&
      prev.correct >= 0 && prev.correct <= prev.answered) return prev;
    return {key,limit,answered:0,correct:0};
  },
  record(state, settings, modes, correct) {
    const round = this.round(state,settings,modes);
    if (!round || round.answered === round.limit) return;
    state.lessonRound = {...round, answered:round.answered+1, correct:round.correct+Number(correct)};
  }
};
if (typeof module !== 'undefined') module.exports = LessonPlan;
