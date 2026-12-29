import test from 'node:test';
import assert from 'node:assert/strict';
import { runInNewContext } from 'node:vm';
import { isGtmMovement, render } from './view.mjs';

test('GTM movements identify commercial talent shifts without confusing product launches or fundraising', () => {
  const matches = [
    ['People', 'Former Supabase marketing lead takes Google AI developer marketing role', ''],
    ['People', 'Company appoints new CRO', ''],
    ['Hiring signal', 'Firm posts commercial account executive roles', ''],
    ['Markets', 'Company lays off sales team', ''],
    ['People', 'VP of growth departs company', ''],
    ['People', 'Company promotes head of customer success', ''],
  ];
  const excludes = [
    ['People', 'Engineer joins lab', 'An engineer will build infrastructure.'],
    ['Funding', 'Gojiberry raises $4M to expand its sales agents', ''],
    ['Models & tools', 'New AI product for sales workflows', ''],
    ['Markets', 'Surge AI says it is winding down sales to China', ''],
    ['People', 'AI engineer reflects on kernel development', 'An individual essay about code.'],
  ];
  for (const [category, title, summary] of matches) assert.equal(isGtmMovement({category,title,summary}), true, title);
  for (const [category, title, summary] of excludes) assert.equal(isGtmMovement({category,title,summary}), false, title);
});

test('GTM toggle works across latest and archive, combines with search, and clears', () => {
  const rows = [
    {id:'product',title:'AI product launch',summary:'A model launches.',category:'Models & tools',date:'2026-12-29',source:'https://example.com/product'},
    {id:'sales',title:'Company hires CRO',summary:'A new commercial leader.',category:'People',date:'2026-12-29',source:'https://example.com/cro'},
    ...Array.from({length:6},(_,i)=>({id:'filler'+i,title:'Model '+i,category:'Models & tools',date:'2026-12-29',source:'https://example.com/model'+i})),
    {id:'archive',title:'Firm posts sales roles',category:'Hiring signal',date:'2026-12-27',source:'https://example.com/jobs'},
    {id:'engineer',title:'Engineer joins firm',category:'People',date:'2026-12-27',source:'https://example.com/engineer'},
  ];
  const body=render({rows,checked:Date.parse('2026-12-29T20:00:00Z'),more:false},{publicFeed:true});
  assert.match(body, /<option value="gtm-movements">GTM\/Sales movements \(2\)<\/option>/);
  assert.equal((body.match(/data-gtm-movement="true"/g)||[]).length,2);
  assert.match(body, /id="gtm-movements" aria-pressed="false"/);
  const n=(fields={})=>({hidden:false,events:{}, addEventListener(k,v){this.events[k]=v},setAttribute(k,v){this[k]=v},...fields});
  const q=n({value:'',focus(){}}), category=n({value:''}), clear=n(), status=n(), gtm=n(), talent=n();
  const stories=rows.map(row=>n({textContent:row.title,dataset:{category:row.category,gtmMovement:isGtmMovement(row)?'true':undefined}}));
  const day=n({open:false,querySelector(){return stories.slice(8).find(s=>!s.hidden)}}), archive=n({querySelectorAll(){return [day]}}), index=n(), hero=n({classList:{toggle(){}}}), feed=n({children:stories.slice(1,8)}), form=n();
  const document={querySelector:sel=>({'#q':q,'#category':category,'#clear':clear,'#search-status':status,'#gtm-movements':gtm,'#talent-news':talent,'.lead':stories[0],'.edition-main':hero,'.digest-index':index,'.feed':feed,'.archive':archive,'#search':form}[sel]),querySelectorAll:()=>stories};
  runInNewContext(body.split('<script>')[1].split('</script>')[0],{document});
  gtm.events.click();
  assert.equal(gtm['aria-pressed'],'true');
  assert.equal(category.value,'gtm-movements');
  assert.equal(status.textContent,'2 stories match.');
  assert.deepEqual(stories.filter(s=>!s.hidden).map(s=>s.textContent),['Company hires CRO','Firm posts sales roles']);
  assert.equal(day.open,true);
  q.value='CRO'; q.events.input();
  assert.equal(status.textContent,'1 story matches.');
  clear.events.click();
  assert.equal(gtm['aria-pressed'],'false');
  assert.equal(stories.filter(s=>!s.hidden).length,rows.length);
  gtm.events.click(); gtm.events.click();
  assert.equal(category.value,'');
  talent.events.click();
  assert.equal(category.value,'People');
  assert.equal(gtm['aria-pressed'],'false');
  category.value='gtm-movements'; category.events.change();
  assert.equal(gtm['aria-pressed'],'true');
});
