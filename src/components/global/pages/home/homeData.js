// Homepage content. Taken from cca.gov.in, PIB, pmindia.gov.in and digitalindia.gov.in
// (checked 21 December 2026) and from the portal itself.
import {
    Badge, Draw, ListAlt, BarChart, Assignment, Insights,
} from '@mui/icons-material';

const IMG = '/images/home/';

export const remarks = [
    {
        name: 'Shri Narendra Modi',
        role: "Hon'ble Prime Minister",
        quote: 'Digital India means opportunity for all, facility for all and participation of all',
        direct: true,
        source: 'Banner on cca.gov.in',
        img: `${IMG}pm-portrait.jpg`,
    },
    {
        name: 'Shri Ashwini Vaishnaw',
        role: "Hon'ble Union Minister, Electronics and Information Technology",
        quote: 'Digital India is advancing digital inclusion through greater access, affordability & strong Digital Public Infrastructure',
        direct: true,
        source: 'digitalindia.gov.in press release, March 2026',
        img: `${IMG}ashwini-vaishnaw.jpg`,
    },
    {
        name: 'Shri Jitin Prasada',
        role: "Hon'ble Minister of State, Electronics and Information Technology",
        // Paraphrase of the PIB report, so it is shown without quote marks
        quote: 'Highlighted trust as the bedrock of the digital future, and the need to balance innovation with safety, privacy, human rights and sustainability.',
        direct: false,
        source: 'As reported by PIB, 16 December 2025',
        img: `${IMG}jitin-prasada.jpg`,
    },
];

// Services this portal (CCALMS) provides. Each links to its How To Apply guide.
export const services = [
    { title: 'CA Licensing', icon: Badge, text: 'Apply online for a license to operate as a Certifying Authority, upload documents, pay the fee and track each stage.', href: '/guides/becoming-ca' },
    { title: 'Intent Registration', icon: ListAlt, text: 'Validate the Intent Unique Code from the O/o CCA and register your Intent to get login credentials.', href: '/guides/intent-registration' },
    { title: 'eSign Service Provider', icon: Draw, text: 'Apply to become an eSign Service Provider: eKYC methods, API versions, audit report and approval.', href: '/guides/esign-service-provider' },
    { title: 'Annual Audit', icon: BarChart, text: 'Appoint an Empaneled Audit Agency, follow the audit, respond to Non-Conformities and complete the annual audit.', href: '/guides/annual-audit' },
    { title: 'DSC and eSign data', icon: Assignment, text: 'Licensed CAs submit monthly DSC and eSign issuance figures with LDIF files, and record their ASPs.', href: '/guides/dsc-esign-asp' },
    { title: 'Dashboards', icon: Insights, text: 'See DSC and eSign issuance by year, month, CA and state on role dashboards after login.', href: '/login#login' },
];

export const portalServices = [
    { title: 'CA Licensing', text: 'Apply for a license and track it', icon: Badge },
    { title: 'Intent Registration', text: 'Register with your unique code', icon: ListAlt },
    { title: 'eSign Service Provider', text: 'Apply to become an ESP', icon: Draw },
    { title: 'Annual Audit', text: 'Complete audits and close NCs', icon: BarChart },
    { title: 'DSC and eSign data', text: 'Submit your monthly figures', icon: Assignment },
    { title: 'Dashboards', text: 'See issuance by CA and state', icon: Insights },
];


export const about = [
    'The Information Technology Act, 2000 gives digital signatures based on asymmetric cryptosystems the same legal standing as handwritten signatures.',
    'The Controller of Certifying Authorities (CCA) licenses and regulates the Certifying Authorities that issue Digital Signature Certificates, and runs the Root Certifying Authority of India (RCAI), which signs their public keys.',
];
export const vision = 'To create Trust in Electronic Transactions.';
export const mission = 'Authentication of transactions performed in the electronic environment.';

export const audiences = [
    {
        tab: 'Applicant', title: 'Become a Certifying Authority',
        text: 'You will need an Intent Unique Code from the O/o CCA before you register.',
        links: [['Validate your unique code', '/intentregistration'], ['Register your Intent', '/guides/intent-registration'], ['Apply for CA', '/guides/becoming-ca'], ['Apply for eSign Service Provider', '/guides/esign-service-provider']],
    },
    {
        tab: 'Licensed CA', title: 'Report and stay compliant',
        text: 'Licensed CAs submit monthly issuance data and complete an annual audit on this portal.',
        links: [['Add monthly DSC data', '/guides/dsc-esign-asp'], ['Add monthly eSign data', '/guides/dsc-esign-asp'], ['Apply for Annual Audit', '/guides/annual-audit'], ['Login to the portal', '#login']],
    },
    {
        tab: 'Audit Agency', title: 'Audit a Certifying Authority',
        text: 'Empaneled Audit Agencies record findings and Non-Conformities (NCs) online.',
        links: [['Login to your audits', '#login'], ['How audits work', '/guides/audit-agency']],
    },
    {
        tab: 'Citizen or business', title: 'Get or check a DSC',
        text: 'CCA does not issue certificates to individuals. Approach any licensed CA.',
        links: [['See Certifying Authorities', '/registeredcas'], ['Frequently asked questions', '#faq']],
    },
];

export const phases = [
    { title: 'Register & Apply', from: 1, to: 6, text: 'Register your Intent, complete the application and pay the fee.' },
    { title: 'Review & Acceptance', from: 7, to: 8, text: 'CCA reviews the application and generates an application number.' },
    { title: 'Audit', from: 9, to: 12, text: 'An Empaneled Audit Agency audits your readiness to operate as a CA.' },
    { title: 'Approval & License', from: 13, to: 16, text: 'Complete the issuance documents and receive the CA License.' },
];

export const news = {
    "What's New": [
        ['08 Dec 2026', 'Compliance with Directions Regarding Enhancement of Cryptographic Key Strength in CA and End-User Certificates'],
        ['21 Oct 2026', 'Draft Report of the Expert Committee on Post-Quantum Cryptography (PQC): Invitation for Public Comments'],
        ['24 Aug 2026', 'Ensuring Compatibility with SHA-2 and FIPS 140-3 Compliant Cryptographic Devices'],
        ['04 Jun 2026', 'Empanelment of Audit Agencies: bid document'],
    ],
    Guidelines: [
        ['16 Jun 2026', 'Interoperability Guidelines for Digital Signature Certificates', 'v4.1'],
        ['16 Jun 2026', 'Identity Verification Guidelines', 'v2.6'],
        ['14 Aug 2026', 'Security Requirements for Crypto Devices', 'v2.4'],
        ['09 Sep 2025', 'CA Licensing Guidelines', 'v2.2'],
        ['09 Sep 2025', 'Audit Criteria for Certifying Authorities', 'v1.7'],
        ['01 Jul 2025', 'X.509 Certificate Policy for India PKI', 'v1.10'],
    ],
    Vacancies: [
        ['22 Sep 2026', 'Filling up two posts of Personal Assistant, Level 7'],
        ['09 Jun 2026', 'Results for Personal Assistants and Stenographers'],
    ],
};

// FAQ page (/faq), grouped by topic. Answers follow the flows built into CCALMS.
export const faq = [
    {
        topic: 'About CCALMS',
        items: [
            ['What is CCALMS?', 'CCALMS is the online portal of the Controller of Certifying Authorities (CCA) for licensing Certifying Authorities. Applicants, licensed CAs, eSign Service Providers, Audit Agencies and CCA officers handle applications, audits and reports here.'],
            ['Does CCA issue Digital Signature Certificates to individuals?', 'No. CCA licenses Certifying Authorities, and the licensed CAs issue Digital Signature Certificates (DSCs) to users. See Registered CAs for the list.'],
            ['Who can use the portal?', 'Applicants for a CA License, licensed CAs (Licensees), eSign Service Providers, Empaneled Audit Agencies, and CCA officers and committees. Each signs in with their own role.'],
        ],
    },
    {
        topic: 'Registration and login',
        items: [
            ['How do I get login credentials?', 'Obtain a Unique Intent Code from the O/o CCA, validate it under Intent Registration, and register your Intent. Once accepted, the credentials are sent to your registered email address and mobile number.'],
            ['I forgot my password. What should I do?', 'Use "Forgot password?" on the login box. A One Time Password (OTP) is sent to verify you before you set a new password.'],
            ['Can I change my email ID or mobile number after registration?', 'Yes. Open your profile after login and edit the details. The change is confirmed with an OTP.'],
        ],
    },
    {
        topic: 'Applying for a CA License',
        items: [
            ['Which categories can apply for a CA License?', 'Individual, Company, Firm and Government Agency. The application steps and documents depend on the category you choose.'],
            ['What file format and size are accepted for uploads?', 'Application documents are uploaded as PDF files of up to 5 MB each. See Documents for the full list for each step.'],
            ['How do I pay the application fee?', 'Pay the applicable fee and, if you paid offline, upload the payment proof. An Authorized Officer of CCA verifies the payment before the application moves ahead.'],
            ['What if CCA finds a discrepancy in my application?', 'You are notified with remarks. Correct and resubmit the application. Up to three attempts are allowed during scrutiny and committee review, unless CCA allows more.'],
            ['How do I know the status of my application?', 'Your dashboard shows each stage of the application journey and you are notified by email/SMS at key stages.'],
            ['What happens after In-Principle Approval?', 'Submit the Bank Guarantee, Certificate Signing Request (CSR) and Agreement on the templates provided. After CCA verifies the Bank Guarantee, the license is issued and can be viewed from your dashboard.'],
        ],
    },
    {
        topic: 'Audits',
        items: [
            ['Who conducts the audit?', 'An Empaneled Audit Agency that you appoint on the portal. It nominates at least two auditors (one CISA and one ISO 27001) and the audit starts after CCA approves the team, scope and schedule.'],
            ['What is an Action Taken Report?', 'If the auditor raises Non-Conformities (NCs), you submit an Action Taken Report with supporting documents. The Audit Agency verifies it before the report goes to the Report Review Committee.'],
            ['Can I engage the same Audit Agency every year?', 'No. The same Audit Agency or auditors cannot be engaged for the annual audit in consecutive years.'],
        ],
    },
    {
        topic: 'eSign and monthly reporting',
        items: [
            ['Who can apply to be an eSign Service Provider?', 'Only a licensed CA. Apply from the dashboard with the eKYC approvals, signed cover letter, audit report and CPS.'],
            ['How do licensed CAs report DSCs and eSigns issued?', 'Every month, open DSC & eSign Issued, enter the state-wise counts and upload the LDIF files (up to 50 MB each, 500 MB in total).'],
            ['Is a digital signature legally valid?', 'Yes. The Information Technology Act, 2000 gives digital signatures based on asymmetric cryptosystems the same legal standing as handwritten signatures.'],
        ],
    },
];

export const gallery = [
    ['controller-photo.jpg', 'Shri Inder Pal Singh Sethi joined as Controller of Certifying Authorities on 2 November 2026'],
    ['workshop-1.jpg', 'Hindi workshop at the Office of CCA, December 2025'],
    ['swachhata.jpg', 'Swachhata Pakhwada, 1 to 15 February 2026'],
    ['pm-digital-india.jpg', '11 years of Digital India'],
    ['workshop-2.jpg', 'Participants at the Hindi workshop, December 2025'],
    ['digital-india.jpg', 'Digital India: easier living in village and city'],
].map(([file, caption]) => ({ src: `${IMG}${file}`, caption }));

export const certifyingAuthorities = ['Safescrypt', 'nCode Solutions', 'eMudhra', 'Capricorn', 'Verasys (Vsign)', 'IDSign', 'Pantasign', 'XtraTrust', 'ProDigiSign', 'SignX', 'Care4Sign', 'RISL (RajComp)', 'Protean (NSDL e-GOV)', 'C-DAC'];

export const homeImages = {
    controllerPhoto: `${IMG}controller-photo.jpg`,
};
