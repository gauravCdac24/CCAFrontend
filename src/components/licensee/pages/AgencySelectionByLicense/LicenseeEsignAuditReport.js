import { useEffect, useRef, useState } from 'react';
import { Box, Button, Paper, Typography } from '@mui/material';
import { useSelector } from 'react-redux';
import AnnualAuditService from '../../../../service/AnnualAuditService/AnnualAuditService';
import AuditAcceptanceService from '../../../../service/AdminService/AuditAcceptanceService';
import showAlert from '../../../global/common/MessageBox/AlertService';
import LoaderProgress from '../../../global/common/LoaderProgress';
import FormWrapper from '../../../global/util/FormWrapper';
import useAnnualAuditRoute from '../../../global/util/useAnnualAuditRoute';
import Esign from '../../../global/pages/Esign';
import CallComponent from '../../../global/common/CallComponent/CallComponent';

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

const showMessage = (messageTitle, messageContent) =>
    showAlert({ messageTitle, messageContent, confirmText: 'Ok' });

const LicenseeEsignAuditReport = () => {
    const { userName, auditScheduleId } = useAnnualAuditRoute();
    const signerName = useSelector((state) => state.jwtAuthentication.name);
    const routeRootPath = useSelector((state) => state.jwtAuthentication.rolePath);
    const fileInputRef = useRef(null);
    const [loading, setLoading] = useState(false);
    const [letterUploaded, setLetterUploaded] = useState(false);

    useEffect(() => {
        if (!userName) {
            return;
        }
        AnnualAuditService.getAcceptanceLetterStatus(userName)
            .then((response) => setLetterUploaded(response.data?.uploaded === true))
            .catch(() => setLetterUploaded(false));
    }, [userName, auditScheduleId]);

    const downloadReport = async () => {
        setLoading(true);
        try {
            const response = await AnnualAuditService.downloadAuditorReport(userName);
            saveBlob(response.data, 'application/pdf', 'AnnualAuditReport.pdf');
        } catch (err) {
            showMessage('Error', 'Unable to download the annual audit report.');
        } finally {
            setLoading(false);
        }
    };

    const downloadTemplate = async () => {
        setLoading(true);
        try {
            const listRes = await AuditAcceptanceService.getAllActiveDocuments();
            const activeDoc = Array.isArray(listRes?.data) ? listRes.data[0] : null;
            if (!activeDoc) {
                showMessage('Error', 'No active acceptance letter format is available.');
                return;
            }
            const fileRes = await AuditAcceptanceService.downloadFile(activeDoc.auditAcceptanceId, true);
            const isDoc = /\.doc$/i.test(activeDoc.fileName || activeDoc.documentName || '');
            saveBlob(
                fileRes.data,
                isDoc
                    ? 'application/msword'
                    : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                isDoc ? 'AuditAcceptanceLetter.doc' : 'AuditAcceptanceLetter.docx'
            );
        } catch (err) {
            showMessage('Error', 'Unable to download the acceptance letter format.');
        } finally {
            setLoading(false);
        }
    };

    const uploadLetter = async (event) => {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (!file) {
            return;
        }
        if (!/\.pdf$/i.test(file.name)) {
            showMessage('Validation Error', 'Please upload the acceptance letter as a PDF.');
            return;
        }
        setLoading(true);
        try {
            const response = await AnnualAuditService.uploadAcceptanceLetter(userName, file);
            setLetterUploaded(true);
            showMessage('Success', response.data);
        } catch (err) {
            const message = err?.response?.data;
            showMessage('Error', typeof message === 'string' && message
                ? message
                : 'Unable to upload the acceptance letter.');
        } finally {
            setLoading(false);
        }
    };

    const startEsign = async () => {
        setLoading(true);
        try {
            const response = await AnnualAuditService.downloadUploadedAcceptanceLetter(userName);
            const file = new File([response.data], 'AcceptanceLetter.pdf', { type: 'application/pdf' });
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
            showMessage('Error', 'Unable to prepare the acceptance letter for eSign. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const disabled = loading || !userName || !auditScheduleId;

    return (
        <>
            <LoaderProgress open={loading} />
            <FormWrapper headingText="eSign Acceptance Letter">
                <Paper elevation={0} sx={{ p: 2 }}>
                    <Typography sx={{ mb: 2 }}>
                        The audit agency has verified the action-taken report. Review the annual audit report, then
                        download the acceptance letter format, fill it in, upload it as a PDF and eSign it.
                        After you sign, the Report Review Committee reviews the audit.
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
                        <Button variant="outlined" onClick={downloadReport} disabled={disabled}>
                            Download Audit Report
                        </Button>
                        <Button variant="outlined" onClick={downloadTemplate} disabled={disabled}>
                            Download Letter Format
                        </Button>
                        <Button variant="outlined" onClick={() => fileInputRef.current?.click()} disabled={disabled}>
                            {letterUploaded ? 'Replace Acceptance Letter' : 'Upload Acceptance Letter'}
                        </Button>
                        <Button variant="contained" onClick={startEsign} disabled={disabled || !letterUploaded}>
                            eSign Acceptance Letter
                        </Button>
                    </Box>
                    <input ref={fileInputRef} type="file" accept="application/pdf,.pdf" hidden onChange={uploadLetter} />
                </Paper>
            </FormWrapper>
        </>
    );
};

export default LicenseeEsignAuditReport;
