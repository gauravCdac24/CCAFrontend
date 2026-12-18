import React, { useEffect, useState } from 'react';
import { Alert, Box, Button, Grid, Typography } from '@mui/material';
import CessationService from '../../../../service/CessationService/CessationService';
import showAlert from '../../../global/common/MessageBox/AlertService';
import { encrypt } from '../../../global/util/EncryptDecrypt';
import { approveButton, rejectButton } from '../../../global/common/decisionButtonStyles';
import DownloadButton from '../../../global/common/DownloadButton';
import dateFormatter from '../../../global/util/DateFormatter';

const NOTICE_STATUS_TEXT = {
    Active: 'The licensee has uploaded the cessation notice. It is awaiting approval.',
    ApprovedNotice: 'The cessation notice is approved. Waiting for the licensee to submit the cessation checklist.',
    Inactive: 'The cessation notice was rejected.',
};

/** Shown in place of the checklist review while the application is still at the cessation-notice stage. */
const CessationNoticeStage = ({ cessationAppId, onDecision, setLoading }) => {
    const [application, setApplication] = useState(null);
    const [loadFailed, setLoadFailed] = useState(false);

    const load = () => {
        setLoading(true);
        CessationService.getByCessationAppId(cessationAppId)
            .then((response) => setApplication(response.data || null))
            .catch(() => setLoadFailed(true))
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        if (cessationAppId) {
            load();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [cessationAppId]);

    const downloadNotice = async () => {
        try {
            setLoading(true);
            const response = await CessationService.downloadStepTwoDocument(encrypt(cessationAppId));
            const blob = new Blob([response.data], { type: response.headers['content-type'] });
            const contentDisposition = response.headers['content-disposition'];
            const match = contentDisposition && contentDisposition.match(/filename="?([^";]+)"?/);
            const link = document.createElement('a');
            link.href = window.URL.createObjectURL(blob);
            link.setAttribute('download', match ? match[1] : 'CessationNotice.pdf');
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            showAlert({
                messageTitle: 'Error',
                messageContent: 'Failed to download the cessation notice. Please try again later.',
                confirmText: 'Ok',
            });
        } finally {
            setLoading(false);
        }
    };

    const decide = (approve) => {
        showAlert({
            messageTitle: 'Confirm',
            messageContent: approve
                ? 'Are you sure you want to approve this cessation notice? The licensee can then submit the cessation checklist.'
                : 'Are you sure you want to reject this cessation notice?',
            confirmText: 'Yes',
            closeText: 'No',
            onConfirm: () => {
                setLoading(true);
                const request = approve
                    ? CessationService.approveCessationNoticeFile(String(cessationAppId))
                    : CessationService.rejectCessationNoticeFile(String(cessationAppId));
                request
                    .then((response) => {
                        showAlert({
                            messageTitle: 'Success',
                            messageContent: approve
                                ? 'Cessation notice approved.'
                                : (typeof response.data === 'string' ? response.data : 'Cessation notice rejected.'),
                            confirmText: 'Ok',
                            closeParent: true,
                            onConfirm: () => onDecision && onDecision(),
                        });
                    })
                    .catch((err) => {
                        showAlert({
                            messageTitle: 'Error',
                            messageContent: typeof err.response?.data === 'string'
                                ? err.response.data
                                : 'Your request cannot be processed at this time. Please try again later.',
                            confirmText: 'Ok',
                        });
                    })
                    .finally(() => setLoading(false));
            },
        });
    };

    if (loadFailed || !application) {
        return <Box sx={{ textAlign: 'center', mt: 4 }}>{loadFailed ? 'Unable to load the cessation application.' : ''}</Box>;
    }

    const status = application.status;
    const awaitingNoticeApproval = status === 'Active';

    return (
        <Grid container spacing={2}>
            <Grid item xs={12}>
                <Alert severity={awaitingNoticeApproval ? 'warning' : 'info'}>
                    {NOTICE_STATUS_TEXT[status] || `Current status: ${status || '-'}. The licensee has not submitted the cessation checklist yet.`}
                </Alert>
            </Grid>
            <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">Applicant Username</Typography>
                <Typography>{application.userName || '-'}</Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">Notice Uploaded On</Typography>
                <Typography>{application.created ? dateFormatter(application.created) : '-'}</Typography>
            </Grid>
            <Grid item xs={12} sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Typography variant="h6" fontWeight="bold">Cessation Notice File:</Typography>
                <DownloadButton onClick={downloadNotice} />
            </Grid>
            {awaitingNoticeApproval && (
                <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'center', gap: 2, mt: 2 }}>
                    <Button variant="contained" sx={{ ...approveButton, minWidth: 140 }} onClick={() => decide(true)}>
                        Approve Notice
                    </Button>
                    <Button variant="contained" sx={{ ...rejectButton, minWidth: 140 }} onClick={() => decide(false)}>
                        Reject Notice
                    </Button>
                </Grid>
            )}
        </Grid>
    );
};

export default CessationNoticeStage;
