import { createElement } from 'lwc';
import EditContactDetails from 'c/editContactDetails';
import CONTACT from '@salesforce/schema/Contact';
import EMAIL from '@salesforce/schema/Contact.Email';
import PHONE from '@salesforce/schema/Contact.Phone';

// The Jest base component stubs don't include the quick action host.
jest.mock('lightning/actions', () => ({
    CloseActionScreenEvent: class extends global.CustomEvent {
        constructor() {
            super('testclose');
        }
    }
}), { virtual: true });

const CONTACT_ID = '003000000000001AAA';
const submit = form => form.dispatchEvent(new CustomEvent('submit', { cancelable: true }));

describe('c-edit-contact-details', () => {
    let element, root, close, toast;

    beforeEach(() => {
        element = createElement('c-edit-contact-details', { is: EditContactDetails });
        close = jest.fn();
        toast = jest.fn();
        element.addEventListener('testclose', close);
        element.addEventListener('lightning__showtoast', toast);
        document.body.appendChild(element);
        root = element.shadowRoot;
    });

    afterEach(() => element.remove());

    async function openContact() {
        element.recordId = CONTACT_ID;
        await Promise.resolve();
        const form = root.querySelector('lightning-record-edit-form');
        const [cancel, save] = form.querySelectorAll('lightning-button');
        return { form, cancel, save };
    }

    it('waits for record context and loads only Email and Phone in edit mode', async () => {
        expect(root.querySelector('lightning-record-edit-form')).toBeNull();
        const { form, save } = await openContact();
        expect(form.recordId).toBe(CONTACT_ID);
        expect(form.objectApiName).toEqual(CONTACT);
        expect(Array.from(form.querySelectorAll('lightning-input-field'), field => field.fieldName))
            .toEqual([EMAIL, PHONE]);
        expect(save.type).toBe('submit');
        expect(save.disabled).toBe(true);
        expect(submit(form)).toBe(false);
        form.dispatchEvent(new CustomEvent('load'));
        await Promise.resolve();
        expect(save.disabled).toBe(false);
    });

    it('prevents a save after a load error and leaves Cancel available', async () => {
        const { form, save, cancel } = await openContact();
        form.dispatchEvent(new CustomEvent('error'));
        await Promise.resolve();
        expect(form.querySelector('[role="status"]').textContent).toContain('Unable to load');
        expect(save.disabled).toBe(true);
        expect(cancel.disabled).toBe(false);
        expect(submit(form)).toBe(false);
    });

    it('blocks duplicate submissions, keeps the form on error, and permits retry', async () => {
        const { form, save, cancel } = await openContact();
        form.dispatchEvent(new CustomEvent('load'));
        expect(submit(form)).toBe(true);
        // LDS can emit more than one load event for a single record.
        form.dispatchEvent(new CustomEvent('load'));
        expect(submit(form)).toBe(false);
        await Promise.resolve();
        expect(save.disabled).toBe(true);
        expect(cancel.disabled).toBe(true);
        expect(form.querySelector('[role="status"]').textContent).toContain('Saving');
        form.dispatchEvent(new CustomEvent('error'));
        await Promise.resolve();
        expect(form.querySelector('lightning-messages')).not.toBeNull();
        expect(form.querySelector('[role="status"]').textContent).toContain('not saved');
        expect(close).not.toHaveBeenCalled();
        expect(toast).not.toHaveBeenCalled();
        expect(save.disabled).toBe(false);
        expect(submit(form)).toBe(true);
    });

    it('shows confirmation and closes only after LDS reports success', async () => {
        const { form } = await openContact();
        form.dispatchEvent(new CustomEvent('load'));
        submit(form);
        expect(close).not.toHaveBeenCalled();
        expect(toast).not.toHaveBeenCalled();
        form.dispatchEvent(new CustomEvent('success'));
        expect(toast.mock.calls[0][0].detail.variant).toBe('success');
        expect(close).toHaveBeenCalledTimes(1);
    });

    it('cancels without submitting or showing a success message', async () => {
        const { cancel } = await openContact();
        expect(cancel.type).toBe('button');
        cancel.click();
        expect(close).toHaveBeenCalledTimes(1);
        expect(toast).not.toHaveBeenCalled();
    });
});
