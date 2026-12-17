import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Alert, Box, Button, Typography } from '@mui/material';
import LicenseeDashboard from '../../../dashboard/Dashboards/Licensee/LicenseeDashboard';
import WelcomeBanner from '../../../dashboard/Util/WelcomeBanner';
import PhasedTimeline from '../../../global/pages/guides/PhasedTimeline';
import { becomingCAGuide } from '../../../global/pages/guides/guides';
import ApplicationForm from '../../../../service/NewLicenseService/ApplicationForm';
import IntentService from '../../../../service/AdminService/IntentService';
import DocumentChecklist from './DocumentChecklist';
import { ALL_DONE, FIRST_STEP, categoryForAppType, stepForStatus } from './applicationJourney';

const Section = ({ title, children }) => (
    <Box component="section" sx={{ mt: 2, p: { xs: 2, sm: 2.5 }, border: 1, borderColor: 'tablecolor.border', borderRadius: '8px', backgroundColor: 'formcolor.main', color: 'formcolor.text' }}>
        <Typography component="h2" variant="h6" sx={{ mb: 2, fontWeight: 700 }}>{title}</Typography>
        {children}
    </Box>
);

/** Shown until the license is issued: the steps to become a CA and the documents they need. */
const ApplicantJourney = () => {
    const navigate = useNavigate();
    const { username, rolePath } = useSelector((state) => state.jwtAuthentication);
    const [intent, setIntent] = useState();
    // status: undefined while loading, '' when no application has been started
    const [status, setStatus] = useState();
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        if (!username) return undefined;
        let active = true;

        IntentService.getIntentByUserName(username)
            .then(({ data }) => active && setIntent(data))
            .catch(() => {}); // the checklist then lets the applicant pick a category

        ApplicationForm.getApplicationDetailsFormByUsername(username)
            .then(({ data }) => {
                if (!active) return;
                setStatus(data?.intentApp?.applicationStatus || '');
            })
            .catch((err) => {
                if (!active) return;
                if (err.response?.status === 404) setStatus('');
                else setFailed(true);
            });

        return () => { active = false; };
    }, [username]);

    const category = categoryForAppType(intent?.appTypeMasterId?.appTypeMasterId);
    const currentStep = status === '' ? FIRST_STEP : stepForStatus(status);
    const licensed = currentStep === ALL_DONE;

    return (
        <>
            <WelcomeBanner
                action={!licensed && (
                    <Button
                        variant="contained"
                        onClick={() => navigate(`${rolePath}/applicationform`)}
                        sx={{ backgroundColor: '#FFFFFF', color: '#0B2F63', '&:hover': { backgroundColor: '#E5EDF7' } }}
                    >
                        {status ? 'View Application' : 'Go to Application Form'}
                    </Button>
                )}
            >
                <Typography variant="body1" sx={{ mt: 0.5, color: 'inherit' }}>
                    {licensed
                        ? 'Your CA License has been issued. Log out and log in again to open your Licensee dashboard.'
                        : 'Follow the steps below and keep the listed documents ready to become a Certifying Authority (CA).'}
                </Typography>
                {status && <Box sx={{ mt: 1, fontWeight: 600 }}>Application status: {status.replace(/_/g, ' ')}</Box>}
            </WelcomeBanner>

            {failed && <Alert severity="warning" sx={{ mt: 2 }}>Your application status could not be loaded, so progress is not marked on the steps.</Alert>}

            <Section title="Document checklist">
                <DocumentChecklist username={username} category={category} />
            </Section>

            <Section title="Steps to become a CA">
                <PhasedTimeline phases={becomingCAGuide.phases} currentStep={currentStep} />
                <Typography variant="body2" sx={{ mt: 3 }}><strong>Note:</strong> {becomingCAGuide.note}</Typography>
            </Section>
        </>
    );
};

const Dashboard = () => {
    const currentRole = useSelector((state) => state.jwtAuthentication.currentRole);
    return /licensee/i.test(currentRole || '') ? <LicenseeDashboard /> : <ApplicantJourney />;
};

export default Dashboard;
