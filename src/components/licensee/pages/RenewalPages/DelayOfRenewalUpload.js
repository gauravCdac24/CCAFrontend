import { useCallback, useEffect, useState } from 'react';
import { Alert, Box, Button, Typography } from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import dayjs from 'dayjs';
import { useSelector } from 'react-redux';
import ApplicationForm from '../../../../service/NewLicenseService/ApplicationForm';
import LicenseIssuanceService from '../../../../service/LicenseIssuanceService/LicenseIssuanceService';
import showAlert from '../../../global/common/MessageBox/AlertService';
import pickPdfFile from '../../../global/util/pickPdfFile';
import { getLatestApplicationDoc, openApplicationDocument } from '../../../global/util/viewApplicationDocument';

/** Title the document is stored under. */
export const DELAY_DOCUMENT_TITLE = 'Delay of Renewal Application';

/** The delay document of this renewal. One older than the current license belongs to an earlier renewal. */
const findDelayDocument = (documents, licenseIssuedOn) =>
    getLatestApplicationDoc(
        (documents || []).filter((doc) => doc.status === 'Active'
            && (!licenseIssuedOn || !dayjs(doc.created).isBefore(dayjs(licenseIssuedOn), 'day'))),
        DELAY_DOCUMENT_TITLE,
    );

/**
 * Whether this renewal still needs the Delay of Renewal document. The server makes the same check on submission,
 * so when the renewal window cannot be read the form is left usable.
 */
export const useDelayDocument = () => {
    const userName = useSelector((state) => state.jwtAuthentication.username);
    const [required, setRequired] = useState(false);
    const [document, setDocument] = useState(null);

    const refresh = useCallback(async () => {
        try {
            const [windowResponse, applicationResponse] = await Promise.all([
                LicenseIssuanceService.getRenewalWindowByUsername(userName),
                ApplicationForm.getApplicationDetailsFormByUsername(userName),
            ]);
            // Corrections sent back by the review committee do not need a new document.
            const isNewRenewal = applicationResponse.data?.intentApp?.applicationStatus === 'LICENSE_ISSUED';
            const isRequired = isNewRenewal && windowResponse.data?.delayDocumentRequired === true;
            if (isRequired) {
                const { data } = await ApplicationForm.getApplicationForm6ByUsername(userName);
                setDocument(findDelayDocument(data?.documents, windowResponse.data.issueDate));
            }
            setRequired(isRequired);
        } catch (err) {
            console.error('Error checking the Delay of Renewal document:', err);
        }
    }, [userName]);

    useEffect(() => {
        if (userName) {
            refresh();
        }
    }, [userName, refresh]);

    return { userName, required, document, refresh, isMissing: required && !document };
};

/** Upload of the Delay of Renewal document; shown only when the renewal needs one. */
const DelayOfRenewalUpload = ({ delayDocument }) => {
    const { userName, required, document, refresh } = delayDocument;
    const [isUploading, setUploading] = useState(false);

    if (!required) {
        return null;
    }

    const handleFileChange = async (event) => {
        const input = event.target;
        const file = pickPdfFile(event);
        if (!file) {
            return;
        }
        setUploading(true);
        try {
            await ApplicationForm.uploadDelayOfRenewalDocument(userName, file);
            await refresh();
            showAlert({ messageTitle: 'Success', messageContent: 'Delay of Renewal document uploaded.', confirmText: 'Ok' });
        } catch (err) {
            const message = err.response?.data;
            showAlert({
                messageTitle: 'Error',
                messageContent: typeof message === 'string' && message
                    ? message
                    : 'Unable to upload the Delay of Renewal document. Please try again later.',
                confirmText: 'Ok',
            });
        } finally {
            input.value = '';
            setUploading(false);
        }
    };

    const viewDocument = async () => {
        try {
            await openApplicationDocument(ApplicationForm.viewFile, document.appDocId, DELAY_DOCUMENT_TITLE);
        } catch (err) {
            showAlert({ messageTitle: 'Error', messageContent: 'Unable to open the document. Please try again later.', confirmText: 'Ok' });
        }
    };

    return (
        <Box component="section" aria-labelledby="delayDocumentTitle" sx={{ mt: 2, p: 2, border: 1, borderColor: 'tablecolor.border', borderRadius: '8px' }}>
            <Typography component="h3" variant="subtitle1" id="delayDocumentTitle" sx={{ fontWeight: 700 }}>
                Delay of Renewal Document<span className="req-asterisk">*</span>
            </Typography>
            <Typography variant="body2" sx={{ mb: 1.5 }}>
                You are applying in the last 45 days before expiry or during an extension, so a document explaining the delay is required. (Only PDF, max 5 MB)
            </Typography>
            <Alert severity={document ? 'success' : 'warning'} sx={{ mb: 1.5 }}>
                {document ? 'Document uploaded.' : 'Upload this document to submit the application.'}
            </Alert>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                <Button component="label" variant="contained" startIcon={<CloudUploadIcon />} disabled={isUploading}>
                    {isUploading ? 'Uploading...' : document ? 'Replace File' : 'Upload File'}
                    <input type="file" accept="application/pdf,.pdf" hidden onChange={handleFileChange} />
                </Button>
                {document && (
                    <Button type="button" variant="outlined" onClick={viewDocument} sx={{ color: 'tracker.link', borderColor: 'tracker.link' }}>
                        View
                    </Button>
                )}
            </Box>
        </Box>
    );
};

export default DelayOfRenewalUpload;
