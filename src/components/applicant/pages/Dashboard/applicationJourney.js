// Content and status mapping for the applicant dashboard.
// Step numbers are positions in `becomingCAGuide` (global/pages/guides/guides.js).

import { buildFullName, isSalutationOnly, trimPart } from '../../../../layout/MainLayout/Header/profileNameUtils';

/** The step that is next while no application has been started: "Start Application". */
export const FIRST_STEP = 3;
/** One past the last step: the license has been issued. */
export const ALL_DONE = 17;

// Checked in order: the first pattern found in the status wins.
const STATUS_STEPS = [
    [/license issued/, ALL_DONE],
    [/license details|bank guarantee proof/, 16],
    [/document submitted for license/, 15],
    [/recommended in principle/, 13],
    [/in principle/, 14],
    [/review nc report/, 12],
    [/review audit report|approve from cca|nc issued|nc action|pending audit acceptance/, 11],
    [/agency selection|for audit agency/, 10],
    [/recomm?[ae]nded for audit/, 9],
    [/approved from review|recommended reject|send to rejection/, 8],
    [/edit upon review|under ?review|scrutiny/, 7],
    [/payment|submitted/, 6],
    [/^pending$|not completed/, 4],
];

/** Step the application is at, or undefined when the status is not one we know. */
export const stepForStatus = (status) => {
    const text = String(status || '').toLowerCase().replace(/[_\s-]+/g, ' ').trim();
    return STATUS_STEPS.find(([pattern]) => pattern.test(text))?.[1];
};

/**
 * Company name for firms, companies and government agencies, otherwise the applicant's own name.
 * `people` are name records in order of preference. Never returns the username.
 */
export const welcomeName = ({ category, username, people, fallbackName }) => {
    const known = (value) => {
        const text = trimPart(value);
        return text && text.toLowerCase() !== trimPart(username).toLowerCase() && !isSalutationOnly(text) ? text : '';
    };
    const person = (record) => known([record.firstName, record.middleName, record.lastName].map(trimPart).filter(Boolean).join(' '))
        && buildFullName(record);
    const records = people.filter(Boolean);
    const company = category === 'individual' ? '' : records.map(({ organizationName }) => known(organizationName)).find(Boolean);

    return company || records.map(person).find(Boolean) || known(fallbackName);
};

/** appTypeMasterId -> checklist category, as in AddApplicationForm. */
export const categoryForAppType = (id) => ({ 1: 'individual', 2: 'firm', 3: 'firm', 4: 'government' }[id]);

export const CATEGORIES = [
    ['individual', 'Individual'],
    ['firm', 'Firm / Company'],
    ['government', 'Government Agency'],
];

// Documents are [id, name, description]; OPTIONAL as a fourth entry marks those that are not always asked for.
const OPTIONAL = true;

const identityAndCapital = [
    ['identity', 'Identity proof', 'Any one: Passport, Voter’s Identity Card or PAN card.'],
    ['capital', 'Proof of business capital', 'Document supporting the capital in the business or profession.'],
];

const CATEGORY_DOCUMENTS = {
    individual: identityAndCapital,
    firm: [
        ['firm-pan', 'PAN card of the firm / company', 'Along with the Income Tax PAN number.'],
        ['net-worth', 'Net worth document', 'Document supporting the declared net worth.'],
        ['paid-up-capital', 'Paid-up capital document', 'Document supporting the declared paid-up capital.'],
        ['partner-identity', 'Identity proof of every partner / director', 'Any one for each: Passport, Voter’s Identity Card or PAN card.'],
    ],
    government: identityAndCapital,
};

/** Documents grouped by the point at which they are asked for. `masterDocuments` is the list kept by the Admin. */
export const documentGroups = (category, masterDocuments) => [
    {
        title: 'For the application form',
        when: 'Steps 4–5',
        items: [
            ...CATEGORY_DOCUMENTS[category],
            ['site-certificate', 'Site certificate', 'Certificate document for the Primary (PR) and Disaster Recovery (DR) sites.'],
            ['cps', 'Certificate Practice Statement (CPS)', 'A format can be downloaded in the application form.'],
            ...masterDocuments.map((name) => [`master-${name}`, name, 'Uploaded with the CPS.']),
            ['additional', 'Additional documents', 'Any other supporting document you wish to add, with a title.', OPTIONAL],
        ],
    },
    {
        title: 'For fee payment',
        when: 'Step 6',
        items: [['payment-proof', 'Payment proof', 'Required only if paid offline, with the amount, transaction ID and date of payment.', OPTIONAL]],
    },
    {
        title: 'For the audit',
        when: 'Step 11',
        items: [
            ['action-taken', 'Action Taken Report documents', 'Required only if Non-Conformities (NCs) are issued.', OPTIONAL],
            ['acceptance-letter', 'Audit acceptance letter', 'Download the format from the portal, upload the completed letter and eSign it.'],
        ],
    },
    {
        title: 'For issuance of license',
        when: 'Step 14',
        items: [
            ['bank-guarantee', 'Bank Guarantee', 'Template available on the portal.'],
            ['csr', 'Certificate Signing Request (CSR)', 'Template available on the portal.'],
            ['agreement', 'Agreement', 'Template available on the portal.'],
            ['cross-certification', 'Cross Certification Arrangement', 'Template available on the portal.'],
        ],
    },
];
