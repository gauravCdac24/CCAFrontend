import { AssignmentTurnedIn, Draw, HowToReg, UploadFile, WorkspacePremium } from '@mui/icons-material';

/*
 * Documents needed for each "How To Apply" journey, taken from the forms on the CCALMS portal.
 * Each section: heading, optional intro, required and optional lists of [document, detail].
 */
const PDF5 = 'PDF, up to 5 MB.';

export const intentDocs = {
    path: '/documents/intent-registration',
    tab: 'Validate Intent and Register on CCALMS Portal',
    guide: '/guides/intent-registration',
    heroIcon: HowToReg,
    crumb: 'Intent Registration',
    title: 'Documents for Intent Validation and Registration',
    intro: 'No file upload is needed to register your Intent. Keep these details ready.',
    sections: [
        {
            heading: 'Intent Registration',
            required: [
                ['Unique Intent Code', 'Issued by the O/o CCA after it assesses your ability and capacity to run a CA.'],
                ['Applicant details', 'Salutation, first name, last name, mobile number and email ID. Login credentials are sent to this email address and mobile number.'],
                ['Address', 'Flat/Door/Block No., premises, road, area, town/city/district, State/UT and pincode.'],
            ],
            optional: [
                ['Middle name', 'Only if it is part of your name.'],
            ],
        },
    ],
};

export const caDocs = {
    path: '/documents/becoming-ca',
    tab: 'Apply for CA',
    guide: '/guides/becoming-ca',
    heroIcon: WorkspacePremium,
    crumb: 'Becoming a CA',
    title: 'Documents for a CA License Application',
    intro: 'Documents asked for at each stage of a new CA License application. Uploads are PDF files of up to 5 MB each.',
    sections: [
        {
            heading: 'Application: every category',
            required: [
                ['Certificate Practice Statement (CPS)', `Prepared on the CPS template you can download in the "CPS & Additional Document" step. ${PDF5}`],
                ['Location of facility details', 'Details of the facility from which you will run the CA, with its security levels.'],
                ['Payment proof', `Only when the fee is paid offline. ${PDF5} An Authorized Officer of CCA verifies it.`],
            ],
            optional: [
                ['Additional documents', 'Any other supporting document, such as a third-party testing report, in the "CPS & Additional Document" step.'],
            ],
        },
        {
            heading: 'Application: Individual',
            required: [
                ['Identity proof', `One of: Passport, Voter's Identity Card or Income Tax PAN. ${PDF5}`],
                ['Business capital proof', `Proof of capital in the business or profession. ${PDF5}`],
            ],
            optional: [],
        },
        {
            heading: 'Application: Company or Firm',
            required: [
                ['Income Tax PAN document', `PAN of the company or firm. ${PDF5}`],
                ['Net worth document', PDF5],
                ['Paid-up capital document', PDF5],
                ['Identity proof of each partner or director', `Passport, Voter's Identity Card or PAN, with the PAN document of each. ${PDF5}`],
                ['Authorized representative details', 'Details of the person authorized to act for the applicant.'],
            ],
            optional: [],
        },
        {
            heading: 'Application: Government Agency',
            required: [
                ['Organization details', 'Name and details of the government organization.'],
                ['Financial and bank details', 'Entered in the Financial Details and Bank Details steps.'],
            ],
            optional: [],
        },
        {
            heading: 'Audit',
            required: [
                ['eSigned audit acceptance letter', 'Download the acceptance letter format, upload the completed letter as a PDF and eSign it.'],
            ],
            optional: [
                ['Action Taken Report and supporting documents', 'Only if the Audit Agency raises Non-Conformities (NCs).'],
            ],
        },
        {
            heading: 'After In-Principle Approval',
            intro: 'Templates for these can be downloaded on the portal.',
            required: [
                ['Bank Guarantee', 'On the Bank Guarantee template. An Authorized Officer of CCA confirms receipt.'],
                ['Certificate Signing Request (CSR)', 'On the CSR template.'],
                ['Agreement', 'On the Agreement template.'],
                ['Cross Certification Arrangement', 'On the Cross Certification Arrangement template.'],
            ],
            optional: [],
        },
    ],
};

export const esignDocs = {
    path: '/documents/esign-service-provider',
    tab: 'Apply for eSign Service Provider',
    guide: '/guides/esign-service-provider',
    heroIcon: Draw,
    crumb: 'eSign Application',
    title: 'Documents for an eSign Service Provider Application',
    intro: 'Only a licensed CA can apply. Keep these documents ready before you start.',
    sections: [
        {
            heading: 'eSign Application',
            required: [
                ['eKYC approvals', 'The approval for each eKYC mode you select, with its details.'],
                ['Signed cover letter', 'Download the system-generated cover letter, digitally sign it and upload the signed copy.'],
                ['Audit report', 'Audit report for the eSign API version you will use.'],
                ['CPS document', 'Certificate Practice Statement covering eSign services.'],
            ],
            optional: [
                ['Documents asked for during scrutiny', 'If the Authorized Officer notifies a discrepancy, upload the corrected document (up to two attempts unless CCA allows more).'],
            ],
        },
    ],
};

export const auditDocs = {
    path: '/documents/annual-audit',
    tab: 'Apply for Annual Audit',
    guide: '/guides/annual-audit',
    heroIcon: AssignmentTurnedIn,
    crumb: 'Annual Audit',
    title: 'Documents for the Annual Audit',
    intro: 'Documents the licensed CA and its Audit Agency provide during the annual audit.',
    sections: [
        {
            heading: 'Licensed CA',
            required: [
                ['eSigned audit acceptance letter', 'Download the format, upload the completed letter as a PDF and eSign it after reviewing the audit report.'],
                ['Annexure A2 details', 'Data-centre locations and manpower, CA services, ASP details and trusted persons, with the supporting files the form asks for.'],
            ],
            optional: [
                ['Action Taken Report and supporting documents', 'Only if Non-Conformities (NCs) are raised. The Audit Agency verifies it. PDF.'],
                ['Response to shortcomings', 'If the Report Review Committee notifies shortcomings.'],
            ],
        },
        {
            heading: 'Audit Agency',
            required: [
                ['Auditor undertakings', 'For at least two nominated auditors (one CISA and one ISO 27001).'],
                ['Audit scope and schedule', 'Approved by CCA before the audit starts.'],
                ['Audit report', 'With the list of Non-Conformities, if any. Digitally signed where required.'],
            ],
            optional: [],
        },
    ],
};

export const dscDocs = {
    path: '/documents/dsc-esign-asp',
    tab: 'Add DSC and eSign ASP',
    guide: '/guides/dsc-esign-asp',
    heroIcon: UploadFile,
    crumb: 'Add DSC and eSign ASP',
    title: 'Documents for DSC, eSign and ASP Details',
    intro: 'Files a licensed CA uploads with its monthly figures and its ASP records.',
    sections: [
        {
            heading: 'Monthly DSC and eSign data',
            required: [
                ['LDIF files', 'Each file up to 50 MB; 500 MB in total.'],
                ['State-wise counts', 'Number of DSCs and eSigns issued in each State/Province for the month.'],
            ],
            optional: [],
        },
        {
            heading: 'Application Service Provider (ASP)',
            required: [
                ['ASP audit report', 'PDF or Word file of up to 5 MB, with the audit report date. Update it every year.'],
                ['ASP details', 'Name, email ID, onboarding date, country, state, API specification and version.'],
            ],
            optional: [],
        },
    ],
};

// Same order as the How To Apply menu
export const documentTabs = [intentDocs, caDocs, esignDocs, auditDocs, dscDocs];
