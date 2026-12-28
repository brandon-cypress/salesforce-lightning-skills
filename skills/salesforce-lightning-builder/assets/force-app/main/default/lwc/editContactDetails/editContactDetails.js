import { LightningElement, api } from 'lwc';
import { CloseActionScreenEvent } from 'lightning/actions';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import CONTACT from '@salesforce/schema/Contact';
import EMAIL from '@salesforce/schema/Contact.Email';
import PHONE from '@salesforce/schema/Contact.Phone';

export default class EditContactDetails extends LightningElement {
    contactObject = CONTACT;
    emailField = EMAIL;
    phoneField = PHONE;
    loaded = false;
    saving = false;
    announcement = '';
    _recordId;

    // A quick action can receive its record ID after connection. Never open a create form.
    @api
    get recordId() {
        return this._recordId;
    }

    set recordId(value) {
        if (this._recordId !== value) {
            this._recordId = value;
            this.loaded = false;
            this.announcement = '';
        }
    }

    get saveDisabled() {
        return !this.loaded || this.saving;
    }

    get saveLabel() {
        return this.saving ? 'Saving…' : 'Save';
    }

    handleLoad() {
        if (!this.loaded) {
            this.announcement = '';
        }
        this.loaded = true;
    }

    handleSubmit(event) {
        if (this.saveDisabled) {
            event.preventDefault();
            return;
        }
        // Let the original validated submission proceed through Lightning Data Service.
        this.saving = true;
        this.announcement = 'Saving contact…';
    }

    handleError() {
        this.saving = false;
        // lightning-messages and the fields display the specific LDS errors.
        this.announcement = this.loaded
            ? 'Contact changes were not saved.'
            : 'Unable to load this contact.';
    }

    handleSuccess() {
        this.dispatchEvent(new ShowToastEvent({
            title: 'Contact updated',
            message: 'Your changes were saved.',
            variant: 'success'
        }));
        this.dispatchEvent(new CloseActionScreenEvent());
    }

    handleCancel() {
        if (!this.saving) {
            this.dispatchEvent(new CloseActionScreenEvent());
        }
    }
}
