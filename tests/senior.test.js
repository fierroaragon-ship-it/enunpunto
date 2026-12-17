import test from 'node:test';
import assert from 'node:assert/strict';
import { render } from '../commercial/page.mjs';
import { homes, pathForPage } from '../commercial/navigation.mjs';

const origin = 'https://enunpunto.com';
for (const lang of Object.keys(homes)) {
  test('Senior SEO, navegación y consulta en '+lang,()=>{
    const html=render(lang,origin,'','senior');
    const url=origin+pathForPage(lang,'senior');
    assert.ok(html.includes(`rel="canonical" href="${url}"`));
    const schema=JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]);
    assert.equal(schema.mainEntity['@type'],'Service');
    assert.equal(schema.mainEntity.url,url);
    assert.equal(schema.breadcrumb['@type'],'BreadcrumbList');
    assert.equal(schema.breadcrumb.itemListElement[1].item,url);
    for (const key of [...Object.keys(homes),'x-default']) {
      const target=origin+pathForPage(key==='x-default'?'es':key,'senior');
      assert.ok(html.includes(`hreflang="${key}" href="${target}"`));
    }
    assert.equal(html.match(/class="senior-link"/g).length,2);
    assert.ok(html.includes('data-night-step'));
    assert.ok(html.includes(pathForPage(lang,'contact')+'?project=5#inquiry'));
    for (const page of ['engineering','automation']) {
      const related=render(lang,origin,'',page).split('<main')[1].split('</main>')[0];
      assert.ok(related.includes(`href="${pathForPage(lang,'senior')}"`));
    }
  });
}
