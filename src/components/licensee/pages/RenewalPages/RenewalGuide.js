import { useState } from 'react';
import { Alert, Box, Tab, Tabs } from '@mui/material';
import { Description, NoteAdd, Payment, UploadFile, WorkspacePremium } from '@mui/icons-material';
import PhasedTimeline from '../../../global/pages/guides/PhasedTimeline';
import { becomingCAGuide } from '../../../global/pages/guides/guides';
import DocumentChecklist from '../../../applicant/pages/Dashboard/DocumentChecklist';
import { STANDARD_DOCUMENT_TITLES } from './CPSDocumentDetails';
import { documentGroups, stepForStatus } from '../../../applicant/pages/Dashboard/applicationJourney';

// After submission a renewal follows the same path as a new license, so those phases come from that guide.
const [, reviewPhase, auditPhase, approvalPhase] = becomingCAGuide.phases;
const [scrutinyStep] = reviewPhase.steps;

const RENEWAL_PHASES = [
    {
        name: 'Apply for Renewal',
        summary: 'Update your application, upload the documents and pay the fee.',
        steps: [
            [NoteAdd, 'Start Renewal', 'Click Apply for Renewal on this page before your license expires.', 'Applicant'],
            [Description, 'Application Details', 'Review and update your details in each step of the form. A step has to be saved within 10 minutes.', 'Applicant'],
            [UploadFile, 'Supporting Documents', 'Upload the required documents, including the Certificate Practice Statement (CPS), then confirm the declaration and submit.', 'Applicant'],
            [Payment, 'Fee Payment', 'Enter the offline payment details, then upload the payment proof. An Authorized Officer of CCA verifies the payment.', 'Applicant'],
        ],
    },
    {
        ...reviewPhase,
        summary: 'CCA reviews the renewal application.',
        steps: [
            scrutinyStep,
            [reviewPhase.steps[1][0], 'Acceptance', 'On successful review and CCA approval, you are notified to initiate the audit.', 'CCA'],
        ],
    },
    auditPhase,
    {
        ...approvalPhase,
        summary: 'Complete the issuance documents and receive the renewed license.',
        steps: [
            ...approvalPhase.steps.slice(0, -1),
            [WorkspacePremium, 'Renewed License Issued', 'CCA issues the renewed license. You can view it on the View License page.', 'CCA'],
        ],
    },
];

// The new license guide has two more steps at the start: Unique Intent Code and Intent Registration.
const STEP_OFFSET = 2;

/** Step the renewal is at. An issued license means that no renewal has been started. */
const currentRenewalStep = (status) => {
    if (status === 'LICENSE_ISSUED') return 1;
    const step = stepForStatus(status);
    return step && step - STEP_OFFSET;
};

const WHEN = {
    'For the application form': 'Steps 2–3',
    'For fee payment': 'Step 4',
    'For the audit': 'Step 9',
    'For issuance of license': 'Step 12',
};

// The renewal form asks for a fixed set of documents with the CPS, not the list kept by the Admin.
const renewalDocumentGroups = (delayDocumentRequired) => (category) =>
    documentGroups(category, STANDARD_DOCUMENT_TITLES).map((group) => {
        const items = group.items.map((item) => {
            const [id, name, text] = item;
            if (id === 'site-certificate') return [id, name, text, true];
            if (id === 'payment-proof') return [id, name, 'Uploaded after you submit the offline payment details.'];
            return item;
        });
        if (group.title === 'For the application form') {
            items.push([
                'delay-of-renewal',
                'Delay of Renewal document',
                'Required only if you apply in the last 45 days before expiry, or during an extension granted by CCA. Uploaded on the last step of the form.',
                !delayDocumentRequired,
            ]);
        }
        return { ...group, when: WHEN[group.title], items };
    });

/** Steps of the renewal workflow and the documents to keep ready for it. */
const RenewalGuide = ({ username, category, status, delayDocumentRequired = false }) => {
    const [tab, setTab] = useState('steps');

    // Phase links scroll inside the popup; following them would change the page address.
    const scrollToPhase = (event) => {
        const link = event.target.closest('a[href^="#"]');
        if (link) {
            event.preventDefault();
            document.getElementById(link.getAttribute('href').slice(1))?.scrollIntoView({ behavior: 'smooth' });
        }
    };

    return (
        <Box>
            <Alert severity="info" sx={{ mb: 2 }}>
                Apply before your license expires. From the expiry date, online renewal is closed unless CCA grants an extension.
            </Alert>
            <Tabs value={tab} onChange={(_, value) => setTab(value)} aria-label="Renewal guide" sx={{ mb: 3, borderBottom: 1, borderColor: 'tablecolor.border' }}>
                <Tab value="steps" label="Steps" id="renewal-tab-steps" aria-controls="renewal-panel" />
                <Tab value="documents" label="Documents Required" id="renewal-tab-documents" aria-controls="renewal-panel" />
            </Tabs>
            <Box role="tabpanel" id="renewal-panel" aria-labelledby={`renewal-tab-${tab}`}>
                {tab === 'steps' ? (
                    <Box onClick={scrollToPhase}>
                        <PhasedTimeline phases={RENEWAL_PHASES} currentStep={currentRenewalStep(status)} />
                    </Box>
                ) : (
                    <DocumentChecklist
                        username={username}
                        category={category}
                        storageKey={`renewalChecklist:${username}`}
                        getGroups={renewalDocumentGroups(delayDocumentRequired)}
                    />
                )}
            </Box>
        </Box>
    );
};

export default RenewalGuide;
