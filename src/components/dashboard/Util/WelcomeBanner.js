import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Box, Typography } from '@mui/material';
import AuthService from '../../../service/AuthService/AuthService';
import { buildFullName, resolveProfileDetails, trimPart } from '../../../layout/MainLayout/Header/profileNameUtils';

const SALUTATION = /^(Mr|Mrs|Ms|Dr|Prof)\.(\s+|$)/i;

/** The name without its salutation, or '' when only the username is known. */
const nameToShow = (name, username) => {
    const text = trimPart(name).replace(SALUTATION, '').trim();
    return text.toLowerCase() === trimPart(username).toLowerCase() ? '' : text;
};

// Staff and audit agencies have their name on the login. Applicants and licensees may have it only on
// their intent or application, which must not be looked up for others: the ids of those overlap.
const loadProfile = (username, role) => (/applicant|licensee/i.test(role || '')
    ? resolveProfileDetails(username)
    : AuthService.getUserLoginByUsername(username).then(({ data }) => data));

const useWelcomeName = () => {
    const { username, name, currentRole } = useSelector((state) => state.jwtAuthentication);
    const [loadedName, setLoadedName] = useState('');

    useEffect(() => {
        if (!username) return undefined;
        let active = true;
        loadProfile(username, currentRole)
            .then((profile) => active && setLoadedName(buildFullName(profile || {})))
            .catch(() => {}); // the name received at login is shown
        return () => { active = false; };
    }, [username, currentRole, name]); // name: reload after the profile is edited

    return nameToShow(loadedName, username) || nameToShow(name, username);
};

/** "Welcome <name>" at the top of every dashboard. Children go below it, `action` to the right. */
const WelcomeBanner = ({ action, children }) => {
    const name = useWelcomeName();
    const isExLicensee = useSelector((state) => state.jwtAuthentication.currentRole) === 'ROLE_EXLICENSEE';
    return (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 2, p: { xs: 2, sm: 3 }, borderRadius: '8px', backgroundColor: 'primary.main', color: 'primary.text', backgroundImage: (theme) => theme.palette.mode === 'dark' ? 'none' : `linear-gradient(110deg, ${theme.palette.primary.main} 55%, #5c0f1d)` }}>
            <Box sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
                <Typography component="h1" variant="h5" sx={{ fontWeight: 700 }}>{name ? `Welcome ${name}` : 'Welcome'}</Typography>
                {isExLicensee && (
                    <Typography variant="body1" sx={{ mt: 1, color: '#f3c9cf', fontWeight: 700 }}>
                        Note: License for this user has been ceased.
                    </Typography>
                )}
                {children}
            </Box>
            {action}
        </Box>
    );
};

export default WelcomeBanner;
