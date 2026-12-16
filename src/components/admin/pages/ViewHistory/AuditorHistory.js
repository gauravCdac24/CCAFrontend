import { useEffect, useState } from 'react';
import { Button, Typography } from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import PageActions from '../../../../layout/MainLayout/PageActions';
import FormWrapper from '../../../global/util/FormWrapper';
import LoaderProgress from '../../../global/common/LoaderProgress';
import { decrypt } from '../../../global/util/EncryptDecrypt';
import AuditHistoryPopup from './AuditHistoryPopup';
import { auditorKey, loadAuditorTracking } from './auditTracking';

/** Audit history of one auditor. `id` is the encrypted `auditorKey` of the row. */
const AuditorHistory = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const rolePath = useSelector((state) => state.jwtAuthentication.rolePath);
    const [auditor, setAuditor] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        let cancelled = false;
        const key = decrypt(id);
        setLoading(true);
        setError('');
        setAuditor(null);
        loadAuditorTracking()
            .then((rows) => {
                if (cancelled) return;
                const match = key ? rows.find((row) => auditorKey(row) === key) : null;
                setAuditor(match || null);
                if (!match) setError('Auditor not found.');
            })
            .catch((err) => {
                console.error('Failed to load auditor history', err);
                if (!cancelled) setError('Unable to load auditor history. Please try again.');
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, [id]);

    return (
        <>
            <LoaderProgress open={loading} />
            <PageActions>
                <Button variant="contained" onClick={() => navigate(`${rolePath}/viewhistory/audithistory`, { replace: true })}>
                    Back
                </Button>
            </PageActions>
            {!loading && (
                <FormWrapper headingText="Auditor Tracking History" wrapperWidth="100%">
                    {auditor
                        ? <AuditHistoryPopup auditor={auditor} />
                        : <Typography color="error" role="alert">{error}</Typography>}
                </FormWrapper>
            )}
        </>
    );
};

export default AuditorHistory;
