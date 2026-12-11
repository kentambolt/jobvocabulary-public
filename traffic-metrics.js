'use strict';
// Aggregate page totals only: no visitors, sessions, delivery IDs or heartbeats.
var TrafficMetrics = {
  enabled:true,
  create({enabled=false,allowStaging=false,environment=globalThis,policy=environment.MeasurementPolicy}={}) {
    const send=environment.AggregateTransport?.create({enabled,allowStaging,environment});
    const pages=new Set(['home','catalog','test']);
    let page=null,pending=false,destroyed=false;
    function refresh(){
      if(destroyed||!pending)return;
      if(!policy||policy.blocked(environment)){pending=false;return;}
      if(!environment.document?.hidden&&send){pending=false;send('page_view');}
    }
    const visible=()=>refresh();
    environment.document?.addEventListener('visibilitychange',visible);
    return {
      page(next){if(destroyed||!pages.has(next)||page===next)return;page=next;pending=true;refresh();},
      used(){},refresh,
      destroy(){destroyed=true;environment.document?.removeEventListener('visibilitychange',visible);}
    };
  }
};
if(typeof module!=='undefined')module.exports=TrafficMetrics;
