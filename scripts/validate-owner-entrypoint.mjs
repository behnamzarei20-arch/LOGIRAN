import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const html = await readFile('index.html', 'utf8');
const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
  .filter((match) => !/\bsrc\s*=/.test(match[1]))
  .filter((match) => !/\btype\s*=\s*["']application\//i.test(match[1]));

assert.ok(scripts.length > 0, 'No inline JavaScript entrypoint scripts were found.');
for (const [index, match] of scripts.entries()) {
  new vm.Script(match[2], { filename: `index.html:inline-script-${index + 1}` });
}

function runOwnerBootstrap(pathname) {
  const links = {
    manifest: { attributes: {}, setAttribute(name, value) { this.attributes[name] = value; } },
    icon: { attributes: {}, setAttribute(name, value) { this.attributes[name] = value; } },
    theme: { attributes: {}, setAttribute(name, value) { this.attributes[name] = value; } },
  };
  const appended = [];
  const document = {
    querySelector(selector) {
      if (selector === 'link[rel="manifest"]') return links.manifest;
      if (selector === 'link[rel="icon"]') return links.icon;
      if (selector === 'meta[name="theme-color"]') return links.theme;
      return null;
    },
    createElement() { return { attributes: {}, setAttribute(name, value) { this.attributes[name] = value; } }; },
    head: { appendChild(element) { appended.push(element); } },
  };
  vm.runInNewContext(scripts[0][2], { window: { location: { pathname } }, document });
  return { links, appended };
}

for (const pathname of ['/LOGIRAN/owner', '/LOGIRAN/owner/', '/LOGIRAN/owner///']) {
  const { links, appended } = runOwnerBootstrap(pathname);
  assert.equal(links.manifest.attributes.href, '/LOGIRAN/owner-manifest.webmanifest');
  assert.equal(links.icon.attributes.href, '/LOGIRAN/owner-icon.svg');
  assert.equal(links.theme.attributes.content, '#A6A6A6');
  assert.equal(appended.length, 1);
  assert.equal(appended[0].rel, 'apple-touch-icon');
  assert.equal(appended[0].href, '/LOGIRAN/owner-icon.svg');
}

const driver = runOwnerBootstrap('/LOGIRAN/driver/');
assert.equal(driver.links.manifest.attributes.href, undefined);
assert.equal(driver.appended.length, 0);

console.log('Inline JavaScript syntax and owner PWA route bootstrap validated.');
