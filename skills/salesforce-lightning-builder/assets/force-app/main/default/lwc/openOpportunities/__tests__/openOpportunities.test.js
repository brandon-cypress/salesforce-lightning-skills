import { createElement } from 'lwc';
import { refreshApex } from '@salesforce/apex';
import listForAccount from '@salesforce/apex/OpenOpportunitiesController.listForAccount';
import OpenOpportunities from 'c/openOpportunities';

const mockNavigate = jest.fn();
jest.mock('lightning/navigation', () => {
    const Navigate = Symbol('Navigate');
    const NavigationMixin = (Base) => class extends Base {
        [Navigate](page) {
            mockNavigate(page);
        }
    };
    NavigationMixin.Navigate = Navigate;
    return { NavigationMixin };
});
jest.mock('@salesforce/apex', () => ({ refreshApex: jest.fn() }), { virtual: true });
jest.mock(
    '@salesforce/apex/OpenOpportunitiesController.listForAccount',
    () => {
        const { createApexTestWireAdapter } = require('@salesforce/sfdx-lwc-jest');
        return { default: createApexTestWireAdapter(jest.fn()) };
    },
    { virtual: true }
);

const ACCOUNT = '001000000000001AAA';
const ROW = {
    Id: '006000000000001AAA',
    Name: 'Support renewal',
    StageName: 'Proposal',
    CloseDate: '2030-01-01'
};
const PAGE = {
    type: 'standard__recordPage',
    attributes: { recordId: ROW.Id, objectApiName: 'Opportunity', actionName: 'view' }
};

async function mount(recordId = ACCOUNT) {
    const element = createElement('c-open-opportunities', { is: OpenOpportunities });
    element.recordId = recordId;
    document.body.appendChild(element);
    await Promise.resolve();
    return { element, find: (selector) => element.shadowRoot.querySelector(selector) };
}

afterEach(() => {
    document.body.replaceChildren();
    mockNavigate.mockClear();
    refreshApex.mockReset();
});

it('waits for record context and distinguishes loading from an empty account', async () => {
    const { element, find } = await mount(null);
    expect(find('p').textContent).toContain('Select an account');
    expect(find('lightning-button-icon').disabled).toBe(true);

    element.recordId = ACCOUNT;
    await Promise.resolve();
    expect(listForAccount.getLastConfig()).toEqual({ accountId: ACCOUNT });
    expect(find('lightning-spinner')).not.toBeNull();
    listForAccount.emit([]);
    await Promise.resolve();
    expect(find('[role="status"]').textContent).toContain('No open opportunities');
    expect(find('lightning-spinner')).toBeNull();
    expect(find('lightning-button-icon').disabled).toBe(false);
});

it('opens the same opportunity from a desktop row and a narrow list', async () => {
    const { element, find } = await mount();
    listForAccount.emit([ROW]);
    await Promise.resolve();
    const table = find('lightning-datatable');
    expect(table.keyField).toBe('Id');
    expect(table.data).toEqual([ROW]);
    expect(table.columns.map(column => column.fieldName)).toEqual(['Name', 'StageName', 'CloseDate']);
    expect(table.columns[2]).toMatchObject({ fieldName: 'CloseDate', type: 'date-local' });
    table.dispatchEvent(new CustomEvent('rowaction', { detail: { row: ROW } }));
    expect(mockNavigate).toHaveBeenCalledWith(PAGE);

    element.flexipageRegionWidth = 'SMALL';
    await Promise.resolve();
    expect(find('lightning-datatable')).toBeNull();
    expect(find('li').textContent).toContain(ROW.StageName);
    expect(find('lightning-formatted-date-time').value).toBe(ROW.CloseDate);
    expect(find('lightning-formatted-date-time').timeZone).toBe('UTC');
    expect(find('li lightning-button').label).toBe(ROW.Name);
    find('li lightning-button').click();
    expect(mockNavigate).toHaveBeenCalledTimes(2);
    expect(mockNavigate).toHaveBeenLastCalledWith(PAGE);
});

it('retries a wire error without exposing server details', async () => {
    const { find } = await mount();
    listForAccount.error({ message: 'Internal diagnostic' });
    await Promise.resolve();
    expect(find('[role="alert"]').textContent).not.toContain('Internal diagnostic');
    refreshApex.mockResolvedValueOnce(undefined);
    find('lightning-button').click();
    expect(refreshApex).toHaveBeenCalledWith(expect.objectContaining({ error: expect.anything() }));
    listForAccount.emit([ROW]);
    await Promise.resolve();
    await Promise.resolve();
    expect(find('[role="alert"]')).toBeNull();
    expect(find('lightning-datatable').data).toEqual([ROW]);
});

it('handles a rejected refresh and offers another attempt', async () => {
    const { find } = await mount();
    listForAccount.emit([ROW]);
    await Promise.resolve();
    refreshApex.mockRejectedValueOnce(new Error('Offline'));
    const refresh = find('lightning-button-icon');
    expect(refresh.alternativeText).toBe('Refresh open opportunities');
    refresh.click();
    await Promise.resolve();
    await Promise.resolve();
    expect(find('[role="alert"]')).not.toBeNull();
    expect(find('lightning-button').label).toBe('Try again');
});

it('clears old rows and ignores a late refresh rejection after changing accounts', async () => {
    const { element, find } = await mount();
    listForAccount.emit([ROW]);
    await Promise.resolve();
    element.recordId = ACCOUNT;
    let reject;
    refreshApex.mockReturnValueOnce(new Promise((resolve, fail) => {
        reject = fail;
    }));
    const refresh = find('lightning-button-icon');
    refresh.click();
    refresh.click();
    expect(refreshApex).toHaveBeenCalledTimes(1);
    element.recordId = '001000000000002AAA';
    await Promise.resolve();
    expect(find('lightning-datatable')).toBeNull();
    expect(find('lightning-spinner')).not.toBeNull();
    expect(listForAccount.getLastConfig()).toEqual({ accountId: element.recordId });

    listForAccount.emit([]);
    reject(new Error('Previous account'));
    await Promise.resolve();
    await Promise.resolve();
    expect(find('[role="alert"]')).toBeNull();
    expect(find('[role="status"]')).not.toBeNull();
});
