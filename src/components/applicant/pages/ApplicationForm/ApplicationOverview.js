import { Alert, Box, Button, Typography } from '@mui/material';
import { Add, CategoryOutlined, EventAvailableOutlined, NoteAddOutlined, UpdateOutlined } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { becomingCAGuide } from '../../../global/pages/guides/guides';
import { getNextStepLabel, getStatusLabel } from '../../../global/util/applicationStatusFlow';
import { cardSx, LicenseDetail, StatusChip } from '../../../licensee/pages/licenseCards';
import StageTracker, { hasStages } from './StageTracker';

const pageSx = { width: '100%', maxWidth: 1040, mx: 'auto', mt: 2, mb: 3, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 3 };
const outlinedSx = { textTransform: 'none', color: 'tracker.link', borderColor: 'tracker.link', '&:hover': { color: 'tracker.link', borderColor: 'tracker.link', backgroundColor: 'bodycolor.main' } };

/** Shown while no application has been started. */
export const StartApplication = ({ applicationType, onStart }) => {
    const navigate = useNavigate();
    const homePath = useSelector((state) => state.jwtAuthentication.homePath);

    return (
        <Box sx={pageSx}>
            <Box component="section" aria-labelledby="startTitle" sx={{ ...cardSx, px: { xs: 2, sm: 4 }, py: { xs: 4, sm: 5 }, textAlign: 'center' }}>
                <Box aria-hidden sx={{ display: 'grid', placeContent: 'center', width: 80, height: 80, mx: 'auto', mb: 2, borderRadius: '50%', backgroundColor: 'bodycolor.main', color: 'tracker.link' }}>
                    <NoteAddOutlined sx={{ fontSize: 40 }} />
                </Box>
                <Typography component="h2" variant="h5" id="startTitle" sx={{ fontWeight: 700 }}>Start your CA License application</Typography>
                <Typography variant="body1" sx={{ mt: 1, mx: 'auto', maxWidth: 560 }}>
                    You have not started an application yet. Keep your documents ready, then fill in the form step by step.
                </Typography>
                {applicationType && (
                    <Typography variant="body1" sx={{ mt: 1 }}>Application type: <strong>{applicationType}</strong></Typography>
                )}
                <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 1.5, mt: 3 }}>
                    <Button type="button" variant="contained" startIcon={<Add />} onClick={onStart} sx={{ textTransform: 'none' }}>New Application</Button>
                    <Button type="button" variant="outlined" onClick={() => navigate(homePath ? `/${homePath.replace(/^\//, '')}` : '/applicant/adashboard')} sx={outlinedSx}>
                        View Document Checklist
                    </Button>
                </Box>
            </Box>

            <Box component="section" aria-labelledby="stagesTitle">
                <Typography component="h2" variant="h6" id="stagesTitle" sx={{ mb: 1.5, fontWeight: 700 }}>How it works</Typography>
                <Box component="ol" sx={{ listStyle: 'none', m: 0, p: 0, display: 'grid', gap: 2, gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))' } }}>
                    {becomingCAGuide.phases.map(({ name, summary }, index) => (
                        <Box component="li" key={name} sx={{ ...cardSx, p: 2 }}>
                            <Box aria-hidden sx={{ display: 'grid', placeContent: 'center', width: 36, height: 36, mb: 1.5, borderRadius: '50%', fontWeight: 700, backgroundColor: 'primary.main', color: 'primary.text' }}>
                                {index + 1}
                            </Box>
                            <Typography component="h3" variant="subtitle1" sx={{ fontWeight: 700 }}>{name}</Typography>
                            <Typography variant="body2" sx={{ mt: 0.5 }}>{summary}</Typography>
                        </Box>
                    ))}
                </Box>
            </Box>
        </Box>
    );
};

/** Shown when it is not known whether an application exists, so a new one cannot be offered. */
export const ApplicationLoadError = ({ onRetry }) => (
    <Box sx={pageSx}>
        <Alert severity="error" action={<Button type="button" color="inherit" size="small" onClick={onRetry}>Try Again</Button>}>
            Your application could not be loaded. Please try again.
        </Alert>
    </Box>
);

/** The application: where it stands, what comes next (`steps`) and what can be opened (`documents`). */
export const ApplicationCard = ({ application, applicationType, steps, documents }) => {
    const { status, created, updated } = application;

    return (
        <Box sx={pageSx}>
            <Box component="section" aria-labelledby="applicationTitle" sx={cardSx}>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1, px: { xs: 2, sm: 3 }, py: 2, borderBottom: 1, borderColor: 'tablecolor.border' }}>
                    <Typography component="h2" variant="h6" id="applicationTitle">CA License Application</Typography>
                    <StatusChip status={status} label={getStatusLabel(status)} />
                </Box>

                {hasStages(status) && (
                    <Box sx={{ px: { xs: 2, sm: 3 }, py: 3, borderBottom: 1, borderColor: 'tablecolor.border' }}><StageTracker status={status} /></Box>
                )}

                <Box component="dl" sx={{ m: 0, p: { xs: 2, sm: 3 }, display: 'grid', gap: 3, gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(3, minmax(0, 1fr))' } }}>
                    <LicenseDetail icon={CategoryOutlined} label="Application Type">{applicationType || 'N/A'}</LicenseDetail>
                    <LicenseDetail icon={EventAvailableOutlined} label={String(status).toLowerCase() === 'pending' ? 'Started On' : 'Submitted On'}>{created || 'N/A'}</LicenseDetail>
                    <LicenseDetail icon={UpdateOutlined} label="Last Updated">{updated || 'N/A'}</LicenseDetail>
                </Box>

                <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2, px: { xs: 2, sm: 3 }, py: 2, backgroundColor: 'bodycolor.main', color: 'bodycolor.text' }}>
                    <Box sx={{ flex: '1 1 240px', minWidth: 0 }}>
                        <Typography variant="body2">Next Step</Typography>
                        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>{getNextStepLabel(status)}</Typography>
                    </Box>
                    {steps.map(({ label, onClick, disabled }) => (
                        <Button key={label} type="button" variant="contained" onClick={onClick} disabled={disabled} sx={{ textTransform: 'none' }}>{label}</Button>
                    ))}
                </Box>

                {documents.length > 0 && (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, px: { xs: 2, sm: 3 }, py: 2 }}>
                        {documents.map(({ label, onClick }) => (
                            <Button key={label} type="button" variant="outlined" onClick={onClick} sx={outlinedSx}>{label}</Button>
                        ))}
                    </Box>
                )}
            </Box>
        </Box>
    );
};
