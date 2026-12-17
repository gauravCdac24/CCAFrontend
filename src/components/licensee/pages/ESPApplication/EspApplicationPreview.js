import { useEffect, useState } from 'react';
import { Alert, Box, Button } from '@mui/material';
import DownloadOutlined from '@mui/icons-material/DownloadOutlined';
import PictureAsPdfOutlined from '@mui/icons-material/PictureAsPdfOutlined';
import ESPApplicationService from '../../../../service/ESPApplicationService/ESPApplicationService';
import ESignAPIVersionMasterService from '../../../../service/AdminService/ESignAPIVersionMasterService';
import LoaderProgress from '../../../global/common/LoaderProgress';
import showAlert from '../../../global/common/MessageBox/AlertService';
import { decrypt } from '../../../global/util/EncryptDecrypt';
import { outlinedButton, Section } from './espFormParts';

const card = { minWidth: 0, p: 2, border: 1, borderColor: 'tablecolor.border', borderRadius: '10px', backgroundColor: 'bodycolor.main', color: 'bodycolor.text' };
const twoColumns = { display: 'grid', gap: 2, gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))' } };

const Field = ({ label, value }) => (
    <Box sx={{ minWidth: 0 }}>
        <Box sx={{ fontSize: '13px' }}>{label}</Box>
        <Box sx={{ mt: 0.25, fontWeight: 600, overflowWrap: 'anywhere' }}>{value || '-'}</Box>
    </Box>
);

const DownloadButton = ({ label, onClick }) => (
    <Button type="button" variant="outlined" size="small" startIcon={<DownloadOutlined />} aria-label={`Download ${label}`} onClick={onClick} sx={outlinedButton}>
        Download
    </Button>
);

const DocumentCard = ({ title, onDownload }) => (
    <Box sx={{ ...card, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1.5 }}>
        <PictureAsPdfOutlined aria-hidden sx={{ fontSize: 32, color: 'tracker.link' }} />
        <Box sx={{ flex: '1 1 120px', minWidth: 0, fontWeight: 600 }}>{title}</Box>
        {onDownload ? <DownloadButton label={title} onClick={onDownload} /> : <Box sx={{ fontSize: '13px' }}>Not uploaded</Box>}
    </Box>
);

const modeDetails = (mode) => {
    const entityLabel = (mode.ekycModeTitle || '').toLowerCase().includes('bank') ? 'Bank Name' : 'Organisation Name';
    return [
        ['Service Provider', mode.serviceProviderName],
        [entityLabel, mode.entityName],
        ['Integration', mode.integrationDetails],
        ['Date', mode.integrationDate],
    ].filter(([, value]) => value);
};

/** Read-only view of an ESP application. `load` is the service call that returns it. */
const EspApplicationPreview = ({ load }) => {
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);
    const [application, setApplication] = useState(null);
    const [apiVersion, setApiVersion] = useState(null);

    useEffect(() => {
        load()
            .then(async ({ data }) => {
                setApplication(data || {});
                if (data?.esignAPIVersion) {
                    const versionId = parseInt(decrypt(data.esignAPIVersion.esignAPIVerId), 10);
                    const versions = await ESignAPIVersionMasterService.getAllAPIVersion().catch(() => ({ data: [] }));
                    setApiVersion((versions.data || []).find((version) => version.esignApiVerId === versionId) || null);
                }
            })
            .catch(() => setLoadError(true))
            .finally(() => setIsLoading(false));
        // Loaded once, when the popup opens
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const download = async (request, defaultName) => {
        setIsLoading(true);
        try {
            const response = await request();
            const disposition = response.headers['content-disposition'];
            const url = window.URL.createObjectURL(new Blob([response.data], { type: response.headers['content-type'] }));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', disposition?.split('filename=')[1]?.replace(/"/g, '') || defaultName);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Error downloading file:', error);
            showAlert({ messageTitle: 'Error', messageContent: 'Unable to download the document. Please try again.', confirmText: 'Ok' });
        } finally {
            setIsLoading(false);
        }
    };

    const downloadStepTwo = (id, type) => download(() => ESPApplicationService.downloadStepTwoDocument(id, type), `${type}.pdf`);
    const downloadStepThree = (id, name) => download(() => ESPApplicationService.downloadStepThreeDocument(id), name);

    const approval = (mode) => {
        if ((mode.ekycModeTitle || '').toLowerCase().includes('offline') || mode.isApprovalRequired !== true) {
            return <Box sx={{ fontSize: '13px' }}>Approval not required</Box>;
        }
        return mode.fileName
            ? <DownloadButton label={`${mode.ekycModeTitle} approval`} onClick={() => downloadStepTwo(mode.ekycModeId, 'eKYCApproval')} />
            : <Box sx={{ fontSize: '13px' }}>Approval not uploaded</Box>;
    };

    return (
        <Box sx={{ color: 'formcolor.text' }}>
            <LoaderProgress open={isLoading} />

            {loadError && <Alert severity="error">Unable to load the application. Please close this window and try again.</Alert>}

            {application && (
                <>
                    <Section title="1. Purpose" titleId="previewPurpose">
                        <Box sx={{ ...card, fontWeight: 600 }}>{application.purpose || '-'}</Box>
                    </Section>

                    <Section title="2. eKYC Mode(s)" titleId="previewEkycModes">
                        <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 1.5 }}>
                            {(application.ekycModes || []).map((mode, index) => {
                                const details = modeDetails(mode);
                                return (
                                    <Box key={index} sx={card}>
                                        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
                                            <Box sx={{ minWidth: 0, fontWeight: 700 }}>2.{index + 1} {mode.ekycModeTitle}</Box>
                                            {approval(mode)}
                                        </Box>
                                        {details.length > 0 && (
                                            <Box sx={{ ...twoColumns, mt: 1.5 }}>
                                                {details.map(([label, value]) => <Field key={label} label={label} value={value} />)}
                                            </Box>
                                        )}
                                    </Box>
                                );
                            })}
                            {!application.ekycModes?.length && <Box sx={card}>No eKYC mode selected.</Box>}
                        </Box>
                    </Section>

                    <Section title="3. eSign API Version" titleId="previewApiVersion">
                        <Box sx={{ ...card, ...twoColumns }}>
                            <Field label="API Specification" value={apiVersion?.esignApiSpecId?.apiSpecification} />
                            <Field label="API Version" value={apiVersion?.apiVersion} />
                        </Box>
                    </Section>

                    <Section title="4. Documents" titleId="previewDocuments">
                        <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 1.5 }}>
                            <DocumentCard title="Cover Letter" onDownload={application.coverLetterId && (() => downloadStepTwo(decrypt(application.coverLetterId), 'CoverLetter'))} />
                            <DocumentCard title="Audit Report" onDownload={application.auditReportId && (() => downloadStepThree(decrypt(application.auditReportId), 'AuditReport.pdf'))} />
                            <DocumentCard title="CPS Document" onDownload={application.cpsDocumentId && (() => downloadStepThree(decrypt(application.cpsDocumentId), 'CPSDocument.pdf'))} />
                        </Box>
                    </Section>
                </>
            )}
        </Box>
    );
};

export default EspApplicationPreview;
