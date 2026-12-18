import { useEffect, useRef, useState } from 'react';
import { Box, Typography } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { useSelector } from 'react-redux';
import AnnualAuditService from '../../../../service/AnnualAuditService/AnnualAuditService';
import AuditAcceptanceService from '../../../../service/AdminService/AuditAcceptanceService';
import EsignService from '../../../../service/EsignService/EsignService';
import showAlert from '../../../global/common/MessageBox/AlertService';
import ActionButton from '../../../global/common/ActionButton';
import CallComponent from '../../../global/common/CallComponent/CallComponent';
import Esign from '../../../global/pages/Esign';
import { setAnnualAuditScheduleId, clearAnnualAuditScheduleId } from '../../../global/util/annualAuditSchedule';

const saveBlob = (data, type, fileName) => {
    const url = window.URL.createObjectURL(new Blob([data], { type }));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    link.parentNode.removeChild(link);
    window.URL.revokeObjectURL(url);
};

const showMessage = (messageTitle, messageContent) => showAlert({ messageTitle, messageContent, confirmText: 'Ok' });

const apiMessage = (err, fallback) => {
    const data = err?.response?.data;
    return typeof data === 'string' && data ? data : fallback;
};

/** Downloading the form is not recorded on the server, so the browser remembers it for each audit. */
const formDownloadedKey = (auditScheduleId) => `annual-acceptance-form-downloaded:${auditScheduleId}`;

const toKey = (status) => String(status || '').replace(/[\s_-]+/g, '').toLowerCase();
export const isPendingLicenseeEsign = (status) => toKey(status) === 'pendinglicenseeesign';
const isCompleted = (status) => toKey(status) === 'completed';
export const isSentForReview = (status) => ['reviewncreport', 'pendingccaapproval', 'completed'].includes(toKey(status));

/**
 * The licensee's steps once the auditors have eSigned the annual audit report:
 * download the acceptance form, upload it filled in, then eSign it. After the eSign the
 * signed form and the auditor-signed report go on for review, as in the fresh-application audit.
 */
const AcceptanceFormActions = ({ row }) => {
    const { userName, auditScheduleId, auditStatus } = row;
    const signerName = useSelector((state) => state.jwtAuthentication.name);
    const routeRootPath = useSelector((state) => state.jwtAuthentication.rolePath);
    const fileInputRef = useRef(null);
    const [busy, setBusy] = useState(false);
    const [letter, setLetter] = useState({ uploaded: false, auditorSignedReportDocId: null });
    const [formDownloaded, setFormDownloaded] = useState(
        () => localStorage.getItem(formDownloadedKey(auditScheduleId)) === '1'
    );

    useEffect(() => {
        AnnualAuditService.getAcceptanceLetterStatus(userName, auditScheduleId)
            .then(({ data }) => setLetter(data || {}))
            .catch(() => setLetter({ uploaded: false }));
    }, [userName, auditScheduleId]);

    const downloadAuditReport = async () => {
        setBusy(true);
        try {
            if (letter.auditorSignedReportDocId) {
                const signed = await EsignService.viewDigitallySignedDocument(letter.auditorSignedReportDocId);
                saveBlob(signed, 'application/pdf', 'AnnualAuditReport_eSigned.pdf');
            } else {
                // The report endpoint reads the audit from the schedule header.
                setAnnualAuditScheduleId(auditScheduleId);
                const response = await AnnualAuditService.downloadAuditorReport(userName, true);
                saveBlob(response.data, 'application/pdf', 'AnnualAuditReport.pdf');
            }
        } catch (err) {
            showMessage('Error', 'Unable to download the audit report.');
        } finally {
            clearAnnualAuditScheduleId();
            setBusy(false);
        }
    };

    const downloadAcceptanceForm = async () => {
        setBusy(true);
        try {
            const listRes = await AuditAcceptanceService.getAllActiveDocuments();
            const activeDoc = Array.isArray(listRes?.data) ? listRes.data[0] : null;
            if (!activeDoc) {
                showMessage('Error', 'No active audit acceptance form is available. Please contact CCA.');
                return;
            }
            const fileRes = await AuditAcceptanceService.downloadFile(activeDoc.auditAcceptanceId, true);
            const isDoc = /\.doc$/i.test(activeDoc.fileName || activeDoc.documentName || '');
            saveBlob(
                fileRes.data,
                isDoc ? 'application/msword' : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                isDoc ? 'AuditAcceptanceForm.doc' : 'AuditAcceptanceForm.docx'
            );
            localStorage.setItem(formDownloadedKey(auditScheduleId), '1');
            setFormDownloaded(true);
        } catch (err) {
            showMessage('Error', 'Unable to download the audit acceptance form.');
        } finally {
            setBusy(false);
        }
    };

    const uploadAcceptanceForm = async (event) => {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (!file) {
            return;
        }
        if (!/\.pdf$/i.test(file.name) || file.size > 5 * 1024 * 1024) {
            showMessage('Validation Error', 'Please upload the filled acceptance form as a PDF of up to 5 MB.');
            return;
        }
        setBusy(true);
        try {
            const response = await AnnualAuditService.uploadAcceptanceLetter(userName, file, auditScheduleId);
            setLetter((prev) => ({ ...prev, uploaded: true }));
            showMessage('Success', apiMessage({ response }, 'Acceptance form uploaded. You can now eSign it.'));
        } catch (err) {
            showMessage('Error', apiMessage(err, 'Unable to upload the acceptance form.'));
        } finally {
            setBusy(false);
        }
    };

    // A failed or abandoned eSign returns here with the form still uploaded, so this stays available.
    const esignAcceptanceForm = async () => {
        setBusy(true);
        try {
            const response = await AnnualAuditService.downloadUploadedAcceptanceLetter(userName, auditScheduleId);
            const file = new File([response.data], 'AuditAcceptanceForm.pdf', { type: 'application/pdf' });
            CallComponent({
                component: (
                    <Esign
                        efile={file}
                        fullName={(signerName || userName).trim()}
                        maxFileSize={15}
                        serviceName="/annual-audit-service"
                        serviceUrl="/licensee-esign-acceptance-letter"
                        documentPath="/AuditAcceptanceLetter"
                        orgFileId={`${userName},${auditScheduleId}`}
                        redirectUrl={`${routeRootPath}/agencyselection`}
                    />
                ),
            });
        } catch (err) {
            showMessage('Error', 'Unable to prepare the acceptance form for eSign. Please try again.');
        } finally {
            setBusy(false);
        }
    };

    if (isCompleted(auditStatus)) {
        return (
            <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '4px' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mr: 1 }}>
                    <CheckCircleIcon color="success" fontSize="small" />
                    <Typography variant="body2" color="success.main">
                        Completed
                    </Typography>
                </Box>
                <ActionButton label="Download eSigned Audit Report" color="primary" onClick={downloadAuditReport} disabled={busy} />
            </Box>
        );
    }
    if (isSentForReview(auditStatus)) {
        return (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <CheckCircleIcon color="success" fontSize="small" />
                <Typography variant="body2" color="success.main">
                    Acceptance Form eSigned
                </Typography>
            </Box>
        );
    }
    if (!isPendingLicenseeEsign(auditStatus)) {
        return null;
    }

    let formStep;
    if (letter.uploaded) {
        formStep = (
            <ActionButton label="eSign of the Audit Acceptance Form" color="success" onClick={esignAcceptanceForm} disabled={busy} />
        );
    } else if (formDownloaded) {
        formStep = (
            <ActionButton
                label="Upload & eSign Acceptance Form"
                color="primary"
                onClick={() => fileInputRef.current?.click()}
                disabled={busy}
            />
        );
    } else {
        formStep = (
            <ActionButton label="Download Audit Acceptance Form" color="primary" onClick={downloadAcceptanceForm} disabled={busy} />
        );
    }

    return (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
            {formStep}
            <ActionButton label="Download Audit Report" color="primary" onClick={downloadAuditReport} disabled={busy} />
            <input ref={fileInputRef} type="file" accept="application/pdf,.pdf" hidden onChange={uploadAcceptanceForm} />
        </Box>
    );
};

export default AcceptanceFormActions;
