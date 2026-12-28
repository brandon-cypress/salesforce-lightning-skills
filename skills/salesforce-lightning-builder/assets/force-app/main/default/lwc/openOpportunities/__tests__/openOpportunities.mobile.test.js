import { createElement } from 'lwc';
import listForAccount from '@salesforce/apex/OpenOpportunitiesController.listForAccount';
import OpenOpportunities from 'c/openOpportunities';

jest.mock('@salesforce/client/formFactor', () => ({ default: 'Small' }), { virtual: true });
jest.mock(
    '@salesforce/apex/OpenOpportunitiesController.listForAccount',
    () => {
        const { createApexTestWireAdapter } = require('@salesforce/sfdx-lwc-jest');
        return { default: createApexTestWireAdapter(jest.fn()) };
    },
    { virtual: true }
);

afterEach(() => document.body.replaceChildren());

it('keeps the list on phones even in a full-width region', async () => {
    const element = createElement('c-open-opportunities', { is: OpenOpportunities });
    element.recordId = '001000000000001AAA';
    element.flexipageRegionWidth = 'LARGE';
    document.body.appendChild(element);
    await Promise.resolve();
    listForAccount.emit([
        { Id: '006000000000001AAA', Name: 'Renewal', StageName: 'Proposal', CloseDate: '2030-01-01' }
    ]);
    await Promise.resolve();
    expect(element.shadowRoot.querySelector('lightning-datatable')).toBeNull();
    expect(element.shadowRoot.querySelector('li lightning-button').label).toBe('Renewal');
});
