import { LightningElement, api, wire } from 'lwc';
import FORM_FACTOR from '@salesforce/client/formFactor';
import { NavigationMixin } from 'lightning/navigation';
import { refreshApex } from '@salesforce/apex';
import listForAccount from '@salesforce/apex/OpenOpportunitiesController.listForAccount';

const COLUMNS = [
    {
        label: 'Opportunity',
        fieldName: 'Name',
        type: 'button',
        typeAttributes: {
            label: { fieldName: 'Name' },
            title: { fieldName: 'Name' },
            name: 'open',
            variant: 'base'
        }
    },
    { label: 'Stage', fieldName: 'StageName', wrapText: true },
    {
        label: 'Close Date',
        fieldName: 'CloseDate',
        type: 'date-local',
        typeAttributes: { month: 'short', day: 'numeric', year: 'numeric' }
    }
];

export default class OpenOpportunities extends NavigationMixin(LightningElement) {
    @api flexipageRegionWidth = 'LARGE';
    columns = COLUMNS;
    _recordId;
    result;
    pendingRefresh;
    refreshFailed = false;

    @api
    get recordId() {
        return this._recordId;
    }

    set recordId(value) {
        if (value === this._recordId) return;
        // Clear the previous account before the new wire supplies data.
        this._recordId = value || undefined;
        this.result = undefined;
        this.pendingRefresh = undefined;
        this.refreshFailed = false;
    }

    @wire(listForAccount, { accountId: '$recordId' })
    wiredOpportunities(result) {
        this.result = result;
        this.refreshFailed = false;
    }

    get missingAccount() {
        return !this.recordId;
    }

    get showTable() {
        return FORM_FACTOR === 'Large' && this.flexipageRegionWidth === 'LARGE';
    }

    get hasError() {
        return this.refreshFailed || Boolean(this.result?.error);
    }

    get isLoading() {
        return Boolean(this.pendingRefresh) || (!this.hasError && !this.result?.data);
    }

    get refreshDisabled() {
        return this.missingAccount || this.isLoading;
    }

    async handleRefresh() {
        if (this.refreshDisabled) return;
        const request = this.result;
        this.pendingRefresh = request;
        this.refreshFailed = false;
        try {
            await refreshApex(request);
        } catch {
            if (this.pendingRefresh === request) this.refreshFailed = true;
        } finally {
            // Ignore a refresh that finished after the user switched accounts.
            if (this.pendingRefresh === request) this.pendingRefresh = undefined;
        }
    }

    handleOpen(event) {
        const recordId = event.detail?.row?.Id || event.currentTarget.value;
        this[NavigationMixin.Navigate]({
            type: 'standard__recordPage',
            attributes: { recordId, objectApiName: 'Opportunity', actionName: 'view' }
        });
    }
}
