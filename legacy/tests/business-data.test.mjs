import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { syncFiles } from '../scripts/sync-business-data.mjs';

test('checked-in generated business fields and footer shells are current', () => {
  assert.deepEqual(syncFiles(true), []);
});

test('canonical changes propagate into contact markup and nested SEO without losing other schema', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'motive-business-'));
  try {
    fs.mkdirSync(path.join(root, 'legacy/scripts'), {recursive:true});
    fs.mkdirSync(path.join(root, 'data'), {recursive:true});
    fs.copyFileSync(new URL('../scripts/sync-business-data.mjs', import.meta.url), path.join(root, 'legacy/scripts/sync-business-data.mjs'));
    const data = JSON.parse(fs.readFileSync(new URL('../../data/site-footer.json', import.meta.url)));
    data.locations[0] = {...data.locations[0], street:'123 Test Street', city:'Example, IL 60001'};
    data.phone = '555 010 1234';
    data.phoneHref = 'tel:5550101234';
    data.states = ['Example State'];
    fs.writeFileSync(path.join(root, 'data/site-footer.json'), JSON.stringify(data));
    const {syncHtml} = await import(pathToFileURL(path.join(root, 'legacy/scripts/sync-business-data.mjs')));
    const schema = {'@type':'WebPage', publisher:{'@type':'InsuranceAgency', name:'Motive Insurance', address:{}}, breadcrumb:{'@id':'keep-me'}};
    const result = syncHtml('<head><script type="application/ld+json">'+JSON.stringify(schema)+'</script></head><body><!-- business:location-0 -->old<!-- /business --></body>');
    assert.ok(result.includes('123 Test Street Example, IL 60001'));
    const updated = JSON.parse(result.match(/<script[^>]*>(.*?)<\/script>/)[1]);
    assert.equal(updated.publisher['@id'], 'https://motivetoday.com/#organization');
    const agency=JSON.parse([...result.matchAll(/<script[^>]*>(.*?)<\/script>/g)][1][1]);
    assert.equal(agency.address.streetAddress,'4801 Southwick Dr #270');
    assert.equal(agency.telephone,'+1-888-943-0888');
    assert.deepEqual(agency.areaServed,data.states.map(name=>({'@type':'State',name})));
    assert.equal(agency.location[0]['@id'],'https://motivetoday.com/#location-matteson');
    assert.equal(agency.location[1].address.streetAddress,data.locations[1].street);
    assert.deepEqual(updated.breadcrumb, schema.breadcrumb);
    assert.equal(syncHtml(result), result);
  } finally {
    fs.rmSync(root, {recursive:true, force:true});
  }
});
