// Read published identifiers from an installed Salesforce metadata package.
// No network, package installation, writes, or execution of project code.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';

const [command, ...args] = process.argv.slice(2);

function run() {
    if (!['find', 'check'].includes(command) || !args.length || args.some(x => !x.trim())) {
        console.error('Usage: node slds.mjs find <fragment> | check <identifier> [...]');
        return 2;
    }
    const fromProject = createRequire(resolve('package.json'));
    const dir = dirname(fromProject.resolve('@salesforce-ux/sds-metadata'));
    const read = name => JSON.parse(readFileSync(join(dir, 'dist', name + '.json'), 'utf8'));
    const hooks = read('sldsPlusStylingHooks').global;
    const icons = read('icons').flatMap(group => group.icons
        .filter(icon => icon.visible)
        .map(icon => icon.sprite + ':' + icon.symbol));
    const deprecated = new Set([...read('deprecatedClasses'), ...read('deprecatedStylingHooks')]);
    const names = new Set([...read('sldsPlusClasses'), ...hooks, ...icons]);
    const current = [...names].filter(name => !deprecated.has(name));
    console.log('SLDS 2 metadata — ' + read('release-info').slds.name);
    if (command === 'find') {
        const query = args.join(' ').toLowerCase();
        const hits = current.filter(name => name.toLowerCase().includes(query)).sort();
        console.log(hits.slice(0, 60).join('\n') || 'No matching names.');
        if (hits.length > 60) console.log('Showing 60 of ' + hits.length + ' matches. Narrow your query.');
        return hits.length ? 0 : 1;
    }
    let failed = false;
    for (const name of args) {
        let state = 'found';
        if (deprecated.has(name)) state = 'deprecated';
        else if (name.startsWith('--slds-c-')) state = 'component hook, avoid for SLDS 2';
        else if (!names.has(name)) state = 'unknown';
        if (state !== 'found') failed = true;
        console.log(state + '  ' + name);
    }
    return failed ? 1 : 0;
}

try {
    process.exitCode = run();
} catch (error) {
    console.error(error.code === 'MODULE_NOT_FOUND'
        ? 'Install @salesforce-ux/sds-metadata in the working directory or use the SLDS 2 docs.'
        : 'Cannot read Salesforce metadata. Check the package version and dist files.');
    process.exitCode = 2;
}
