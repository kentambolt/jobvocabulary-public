'use strict';
// Non-interactive aggregate integration. No consent prompt or tracking controls.
(() => {
  if(window.JobVocabularyMetrics)return;
  const source=document.currentScript;
  const local=['http://127.0.0.1:8775','http://localhost:8775'].includes(location.origin);
  const preview=local&&source?.dataset.preview==='true';
  const staging=local&&source?.dataset.staging==='true';
  const metrics=TrafficMetrics.create({enabled:TrafficMetrics.enabled&&!preview,allowStaging:staging});
  window.JobVocabularyMetrics=Object.freeze({staging,page(next){metrics.page(next);}});
  if(source?.dataset.app!=='true')metrics.page(source?.dataset.page||'catalog');
})();
