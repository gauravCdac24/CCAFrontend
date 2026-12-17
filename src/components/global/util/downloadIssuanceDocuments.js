import FileSaver from 'file-saver';
import ApplicationForm from '../../../service/NewLicenseService/ApplicationForm';
import { getLatestApplicationDoc } from './viewApplicationDocument';

// Titles are the ones newlicense-service saves when the applicant uploads these documents.
// Cross Certification Arrangement is optional in that upload.
const ISSUANCE_DOCUMENTS = [
    { title: 'Bank Guarantee Document', name: 'Bank Guarantee', required: true },
    { title: 'CSR Document', name: 'CSR', required: true },
    { title: 'Agreement Document', name: 'Agreement', required: true },
    { title: 'Cross Certification Arrangement', name: 'Cross Certification Arrangement', required: false },
];

const wait = (ms) => new Promise((resolve) => { window.setTimeout(resolve, ms); });

/**
 * Downloads the documents the applicant uploaded after in-principle approval.
 * Every file is fetched before any is saved, so a failure never leaves a partial set.
 */
const downloadIssuanceDocuments = async (username, intentAppId) => {
    const response = await ApplicationForm.getApplicationForm6ByUsername(username);
    const documents = (response.data?.documents || [])
        .filter((doc) => String(doc.intentAppId) === String(intentAppId));

    const found = ISSUANCE_DOCUMENTS.map((item) => ({ ...item, doc: getLatestApplicationDoc(documents, item.title) }));

    const missing = found.filter((item) => item.required && !item.doc).map((item) => item.name);
    if (missing.length > 0) {
        const error = new Error(`Document not found: ${missing.join(', ')}.`);
        error.isMissingDocument = true;
        throw error;
    }

    const files = await Promise.all(found.filter((item) => item.doc).map(async (item) => {
        const file = await ApplicationForm.viewFile(item.doc.appDocId);
        const extension = /\.[A-Za-z0-9]+$/.exec(item.doc.fileName || '')?.[0] || '.pdf';
        return { blob: file.data, fileName: `${username}_${item.name.replace(/ /g, '_')}${extension}` };
    }));

    for (const file of files) {
        FileSaver.saveAs(file.blob, file.fileName);
        // Browsers can drop downloads that start at the same moment.
        await wait(400);
    }
};

export default downloadIssuanceDocuments;
