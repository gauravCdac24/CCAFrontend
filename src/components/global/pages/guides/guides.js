import {
    AccountBalance, AssignmentTurnedIn, BadgeOutlined, Business, CheckCircle, Description, Draw, EventAvailable,
    FactCheck, Groups, HowToReg, Key, LocationOn, Lock, NoteAdd, NoteAlt, Notifications, Payment, Person, PersonAdd,
    Search, Send, TaskAlt, ThumbUp, UploadFile, WorkspacePremium,
} from '@mui/icons-material';

export const intentGuide = {
    path: '/guides/intent-registration',
    tab: 'Validate Intent and Register on CCALMS Portal',
    heroIcon: HowToReg,
    start: ['Start Intent Registration', '/intentregistration'],
    crumb: 'Intent Registration',
    title: 'Guide for Intent Validation and Registration on CCALMS Portal',
    intro: 'Steps to validate Intent and Register at CCALMS Portal.',
    columns: 3,
    steps: [
        [Key, 'Unique Code', 'Obtain the Unique Intent Code from the O/o CCA.'],
        [Description, 'Intent Form', 'On the portal, open the Intent Registration option and enter the Unique Intent Code.'],
        [Person, 'Personal Details', 'Fill Salutation, First Name, Middle Name (if any), Last Name/Surname, Mobile Number and Email ID.'],
        [LocationOn, 'Address', 'Enter Flat/Door/Block No., Premises/Building/Village, Road/Street/Lane/Post Office, Area/Locality/Taluka/Sub-Division, Town/City/District, State/UT, Pincode and Mobile No.'],
        [Send, 'Submit', 'Review all entries carefully and click Submit / Register Intent.'],
        [CheckCircle, 'Outcome', 'Upon acceptance, login credentials are generated and shared on the registered email address/mobile number.'],
    ],
    note: 'All details submitted must be accurate. Incomplete forms cannot be submitted.',
};

export const becomingCAGuide = {
    path: '/guides/becoming-ca',
    tab: 'Apply for CA',
    heroIcon: WorkspacePremium,
    start: ['Login to the portal', '/login#login'],
    crumb: 'Becoming a CA',
    title: 'Guide for Becoming a Certifying Authority (CA)',
    intro: "Steps for submitting online application and issuance of CA's Certificate.",
    // Each step: icon, title, text, who acts
    phases: [
        {
            name: 'Register & Apply',
            summary: 'Register your Intent, complete the application and pay the fee.',
            steps: [
                [Key, 'Unique Intent Code', 'Obtain the Unique Intent Code from the O/o CCA, issued after assessment of ability and capacity.', 'Applicant'],
                [HowToReg, 'Intent Registration', 'Register Intent on the portal using the code. Login credentials are shared on the registered email address/mobile number.', 'Applicant'],
                [NoteAdd, 'Start Application', 'Log in, select New License Application from the dashboard, and choose the category: Individual, Company, Firm or Government Agency.', 'Applicant'],
                [Description, 'Application Details', 'Complete the personal/organisation and address details, and indicate the services you propose to offer as a CA.', 'Applicant'],
                [UploadFile, 'Supporting Documents', 'Upload all mandatory documents, including the Certificate Practice Statement (CPS) and any third-party testing report. Digitally sign where prompted.', 'Applicant'],
                [Payment, 'Fee Payment & Submission', 'Pay the applicable fee, upload the payment proof if paid offline, and submit the application. An Authorized Officer of CCA verifies the payment.', 'Applicant'],
            ],
        },
        {
            name: 'Review & Acceptance',
            summary: 'CCA reviews the application and generates an application number.',
            steps: [
                [Search, 'Scrutiny & Committee Review', 'The Authorized Officer and the Application Review Committee review the application and CPS. Rectify and resubmit any discrepancies notified to you.', 'CCA'],
                [AssignmentTurnedIn, 'Acceptance', 'On successful review and CCA approval, an application number is generated and you are notified to initiate the audit.', 'CCA'],
            ],
        },
        {
            name: 'Audit',
            summary: 'An Empaneled Audit Agency audits your readiness to operate as a CA.',
            steps: [
                [Business, 'Appoint Audit Agency', 'Appoint an Empaneled Audit Agency and record the appointment on the portal.', 'Applicant'],
                [EventAvailable, 'Audit Team, Scope & Schedule', 'The Audit Agency nominates its auditors and submits undertakings, audit scope and schedule. The audit commences only after CCA approval.', 'Audit Agency'],
                [FactCheck, 'Audit & NC Closure', 'The Audit Agency submits the audit report. If Non-Conformities (NCs) are issued, submit an Action Taken Report for the auditor to verify, then digitally sign the audit acceptance report.', 'Audit Agency & Applicant'],
                [Groups, 'Report Review', 'The Report Review Committee reviews the audit report, NCs and Action Taken Report, and recommends the application for issuance of license.', 'CCA'],
            ],
        },
        {
            name: 'Approval & License',
            summary: 'Complete the issuance documents and receive the CA License.',
            steps: [
                [ThumbUp, 'In-Principle Approval', 'CCA may issue in-principle approval for grant of license. You are notified via email/SMS.', 'CCA'],
                [NoteAlt, 'Issuance Documents', 'Submit the Bank Guarantee, Certificate Signing Request (CSR) and Agreement, as applicable, through the portal.', 'Applicant'],
                [AccountBalance, 'Bank Guarantee Verification', 'An Authorized Officer of CCA verifies receipt of the Bank Guarantee and uploads the confirmation proof.', 'CCA'],
                [WorkspacePremium, 'License Issued', 'CCA issues the CA License and you are notified via email/SMS. You can view the license from your dashboard.', 'CCA'],
            ],
        },
    ],
    note: 'A maximum of three attempts is allowed to rectify discrepancies during scrutiny/committee review, and two during audit report review, unless CCA allows more. After becoming a CA, submit the required disclosure record.',
};

export const esignGuide = {
    path: '/guides/esign-service-provider',
    tab: 'Apply for eSign Service Provider',
    heroIcon: Draw,
    start: ['Login to the portal', '/login#login'],
    crumb: 'eSign Application',
    title: 'Guide for eSign Service Provider Application',
    intro: 'After becoming a licensed CA, the Licensee may apply to become an eSign Service Provider (ESP).',
    columns: 3,
    steps: [
        [NoteAdd, 'Start eSign Application', 'From the dashboard, open eSign Application.'],
        [BadgeOutlined, 'eKYC Methods', 'Select the eKYC method(s) you intend to offer and upload the necessary approvals for those methods.'],
        [Draw, 'Cover Letter', 'Download the system-generated cover letter, digitally sign it, and upload the signed copy.'],
        [AssignmentTurnedIn, 'API Version & Audit', 'Indicate the API versions you intend to use and upload the corresponding audit report and documents, including CPS.'],
        [Search, 'Scrutiny', 'An Authorized Officer of CCA scrutinizes the application. Discrepancies may be notified for rectification (maximum 2 attempts, unless CCA allows more).'],
        [CheckCircle, 'Approval', 'On successful review, CCA issues approval for providing eSign services. After becoming an ESP, submit the required disclosure record.'],
    ],
    note: 'A maximum of two rectification attempts is permitted unless CCA allows more. After becoming an ESP, submit the required disclosure record.',
};

export const auditGuide = {
    path: '/guides/audit-agency',
    tab: 'Audit Agency Guide',
    heroIcon: FactCheck,
    start: ['Login to your audits', '/login#login'],
    crumb: 'Audit Agency Guide',
    title: 'Guide for Audit Agency / Auditor',
    intro: 'Step-by-step procedure for Empaneled Audit Agencies and Auditors.',
    columns: 4,
    steps: [
        [PersonAdd, 'Registration', 'Empaneled Audit Agencies are registered by an Authorized Officer of CCA. Login credentials are shared on the registered email/mobile.'],
        [Lock, 'Login', 'Sign in with username, password, Captcha, and OTP using the same two-factor authentication process described in the Login Guide.'],
        [Notifications, 'On Appointment', 'When an Applicant/Licensee records your agency for an audit, you receive an email/SMS notification.'],
        [Groups, 'Nominate Auditors', 'Nominate minimum two auditors (one CISA, one ISO 27001) and upload proof documents.'],
        [EventAvailable, 'Undertakings / Scope / Schedule', 'Submit undertakings, define audit scope, and provide schedule for CCA approval before commencing audit.'],
        [FactCheck, 'Conduct Audit', 'View application, CPS, and supporting documents (and previous audit reports for annual/renewal audits).'],
        [TaskAlt, 'Submit Report', 'Upload the audit report and list of NCs, if any. Verify Action Taken Reports submitted by the Applicant/Licensee.'],
        [Draw, 'Digital Signature', 'Endorse/digitally sign submitted reports where required.'],
    ],
    note: 'Nominate a minimum of two auditors (one CISA and one ISO 27001). Obtain CCA approval for the audit scope and schedule before commencing the audit. Digitally sign submitted reports where required.',
};

export const annualAuditGuide = {
    path: '/guides/annual-audit',
    tab: 'Apply for Annual Audit',
    heroIcon: AssignmentTurnedIn,
    start: ['Login to the portal', '/login#login'],
    crumb: 'Annual Audit',
    title: 'Guide for Annual Audit',
    intro: 'Steps for a licensed CA to complete its annual audit on the CCALMS Portal.',
    columns: 5,
    steps: [
        [Notifications, 'Audit Schedule', 'The O/o CCA publishes the annual audit schedule. Licensed CAs are notified by email/SMS.'],
        [Lock, 'Login', 'Sign in to the portal and open your annual audit from the list of schedules.'],
        [Business, 'Select Audit Agency', 'Select the Audit Agency you have appointed and submit. The agency is notified by email/SMS.'],
        [Groups, 'Auditors, Scope & Schedule', 'The Audit Agency nominates at least two auditors and submits its undertakings, audit scope and audit schedule.'],
        [ThumbUp, 'CCA Approval', 'The audit begins after CCA approves the Audit Agency, audit team, scope and schedule.'],
        [FactCheck, 'Audit & Report', 'The Audit Agency conducts the audit and submits the audit report with a list of Non-Conformities (NCs), if any.'],
        [UploadFile, 'Action Taken Report', 'If NCs are raised, submit an action taken report with supporting documents. The Audit Agency verifies it.'],
        [Draw, 'eSign Acceptance Letter', 'Review the audit report, download the acceptance letter format, upload the completed letter as a PDF and eSign it.'],
        [Search, 'Committee Review', 'The Report Review Committee reviews the audit report, NCs and action taken report. Address any shortcomings notified to you.'],
        [TaskAlt, 'Audit Completion', 'The audit for the year is marked complete after approval by CCA.'],
    ],
    note: 'The same Audit Agency or auditors cannot be engaged in consecutive years. Shortcomings must normally be resolved within two attempts; failure to do so may lead to a show-cause notice and suspension of the license.',
};

export const dscAspGuide = {
    path: '/guides/dsc-esign-asp',
    tab: 'Add DSC and eSign ASP',
    heroIcon: UploadFile,
    start: ['Login to the portal', '/login#login'],
    crumb: 'Add DSC and eSign ASP',
    title: 'Guide for Adding DSC and eSign ASP Details',
    intro: 'Steps for a licensed CA to submit monthly DSC and eSign figures and add its Application Service Providers (ASPs) on the CCALMS Portal.',
    columns: 4,
    steps: [
        [Lock, 'Login', 'Sign in to the portal with your licensed CA account.'],
        [NoteAdd, 'Open the DSC & eSign Form', 'Go to the DSC & eSign Issued page and click Add DSC & eSign Issued.'],
        [EventAvailable, 'Select Period', 'Select the month and year for which you are submitting data.'],
        [NoteAlt, 'Enter Issued Counts', 'For each State/Province, enter the number of DSCs and eSigns issued. Use the + button to add more states.'],
        [UploadFile, 'Upload LDIF Files & Submit', 'Upload the LDIF files, enter the Captcha and submit the monthly data.'],
        [PersonAdd, 'Open the ASP Form', 'Go to the ASP list and click Add ASP to record an Application Service Provider on-boarded by you.'],
        [BadgeOutlined, 'Enter ASP Details', 'Enter the ASP name, email ID, onboarding date, country and state, and select the API specification and version.'],
        [Send, 'Upload Audit Report & Submit', 'Upload the ASP audit report, enter the audit report date and Captcha, and submit.'],
    ],
    note: 'Submit DSC and eSign data every month. Each LDIF file can be up to 50 MB, with a total limit of 500 MB. ASP audit reports must be PDF or Word files of up to 5 MB each, and the reports and their dates must be updated every year.',
};

// Tabs under the hero, in the order of the How To Apply menu
export const guideTabs = [intentGuide, becomingCAGuide, esignGuide, annualAuditGuide, dscAspGuide];
