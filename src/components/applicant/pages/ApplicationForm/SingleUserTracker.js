import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Alert, Box, Button, CircularProgress, Typography, keyframes } from '@mui/material';
import dayjs from 'dayjs';
import ApplicationForm from '../../../../service/NewLicenseService/ApplicationForm';
import dateFormatter from '../../../global/util/DateFormatter';
import { newestFirst, sinceLastLicense } from '../../../global/util/applicationHistory';
import {
    APPLICATION_STATUS_FLOW, getActiveStepIndex, getNextStepLabel, getStatusLabel, isLicenseIssuedStatus, isWorkflowStatus,
} from '../../../global/util/applicationStatusFlow';
import { StatusChip } from '../../../licensee/pages/licenseCards';
import StageTracker, { hasStages, still } from './StageTracker';

const slideIn = keyframes`from { opacity: 0; transform: translateX(-12px); } to { opacity: 1; transform: none; }`;

/** The day each stage was last entered. `history` is newest first. */
const stageDates = (history) => APPLICATION_STATUS_FLOW.map((_, index) => {
    const entry = history.find(({ applicationStatus }) => isWorkflowStatus(applicationStatus) && getActiveStepIndex(applicationStatus) === index);
    return entry ? dayjs(entry.created).format('DD-MMM-YYYY') : '';
});

const Fact = ({ label, children }) => (
    <Box sx={{ minWidth: 0 }}>
        <Typography component="dt" variant="body2">{label}</Typography>
        <Box component="dd" sx={{ m: 0, mt: 0.25, fontWeight: 700, overflowWrap: 'anywhere' }}>{children}</Box>
    </Box>
);

/** Where the application stands, and everything that has happened to it. With `renewal` only since the last license. */
const SingleUserTracker = ({ status: knownStatus, renewal = false }) => {
    const username = useSelector((state) => state.jwtAuthentication.username);
    const [allHistory, setHistory] = useState(null); // null while loading
    const [failed, setFailed] = useState(false);

    const load = useCallback(() => {
        setFailed(false);
        setHistory(null);
        ApplicationForm.getAllApplicationTimelineList(username)
            .then(({ data }) => setHistory(newestFirst(data)))
            .catch(() => {
                setFailed(true);
                setHistory([]);
            });
    }, [username]);

    useEffect(() => { load(); }, [load]);

    if (!allHistory) {
        return <Box role="status" aria-label="Loading" sx={{ display: 'grid', placeContent: 'center', minHeight: 240 }}><CircularProgress /></Box>;
    }

    const history = renewal ? sinceLastLicense(allHistory) : allHistory;
    const status = allHistory[0]?.intentAppId?.applicationStatus || knownStatus;
    const tracked = hasStages(status);

    return (
        <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 3, py: 1 }}>
            <Box component="dl" sx={{ m: 0, p: 2, display: 'grid', gap: 2, borderRadius: '10px', backgroundColor: 'bodycolor.main', color: 'bodycolor.text', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))' } }}>
                <Fact label="User Name">{username}</Fact>
                <Fact label="Status"><StatusChip status={status} label={getStatusLabel(status)} /></Fact>
                {tracked && (
                    <Fact label="Progress">
                        {isLicenseIssuedStatus(status) ? 'All stages completed' : `Stage ${getActiveStepIndex(status) + 1} of ${APPLICATION_STATUS_FLOW.length}`}
                    </Fact>
                )}
                <Fact label="Next Step">{getNextStepLabel(status)}</Fact>
            </Box>

            {tracked && <StageTracker status={status} dates={stageDates(history)} />}

            {failed && (
                <Alert severity="error" action={<Button type="button" color="inherit" size="small" onClick={load}>Try Again</Button>}>
                    The activity history could not be loaded.
                </Alert>
            )}

            {history.length > 0 && (
                <Box component="section" aria-labelledby="trackerHistory">
                    <Typography component="h3" variant="subtitle1" id="trackerHistory" sx={{ mb: 1.5, fontWeight: 700 }}>Activity History</Typography>
                    <Box component="ol" reversed sx={{ listStyle: 'none', m: 0, p: 0 }}>
                        {history.map(({ appTimelineId, applicationStatus, created }, index) => (
                            <Box
                                component="li"
                                key={appTimelineId ?? index}
                                sx={{
                                    position: 'relative', pl: 3.5, pb: 2, '&:last-of-type': { pb: 0 },
                                    '&::before': {
                                        content: '""', position: 'absolute', left: 4, top: 5, width: 12, height: 12, borderRadius: '50%', border: 2,
                                        borderColor: 'tracker.link', backgroundColor: index === 0 ? 'tracker.link' : 'formcolor.main',
                                    },
                                    '&:not(:last-of-type)::after': { content: '""', position: 'absolute', left: 9, top: 20, bottom: -3, width: 2, backgroundColor: 'tablecolor.border' },
                                    animation: `${slideIn} 0.35s ease-out ${Math.min(index, 10) * 0.07}s backwards`, ...still,
                                }}
                            >
                                <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: 2 }}>
                                    <Box sx={{ fontWeight: index === 0 ? 700 : 500 }}>{getStatusLabel(applicationStatus)}</Box>
                                    <Box component="time" sx={{ fontSize: '13px' }}>{dateFormatter(created)}</Box>
                                </Box>
                            </Box>
                        ))}
                    </Box>
                </Box>
            )}
        </Box>
    );
};

export default SingleUserTracker;
