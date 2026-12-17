import { Box, Typography } from '@mui/material';
import { BusinessOutlined, EmailOutlined, PhoneOutlined } from '@mui/icons-material';

const joined = (records, field) =>
    (Array.isArray(records) ? records : []).map((record) => record?.[field]).filter(Boolean).join(', ') || 'N/A';

/** Card with the name, mobile numbers and email ids of an audit agency. */
const AuditAgencyDetails = ({ name, mobileNo, emailId, sx }) => {
    const details = [
        [BusinessOutlined, 'Name', name || 'N/A'],
        [PhoneOutlined, 'Mobile No.', joined(mobileNo, 'mobile')],
        [EmailOutlined, 'Email ID', joined(emailId, 'email')],
    ];

    return (
        <Box
            component="section"
            aria-labelledby="auditAgencyDetails"
            sx={{ border: 1, borderColor: 'tablecolor.border', borderRadius: '8px', backgroundColor: 'bodycolor.main', color: 'bodycolor.text', ...sx }}
        >
            <Typography component="h3" variant="subtitle1" id="auditAgencyDetails" sx={{ px: 2, py: 1.25, fontWeight: 700, borderBottom: 1, borderColor: 'tablecolor.border' }}>
                Audit Agency Details
            </Typography>
            <Box component="dl" sx={{ m: 0, p: 2, display: 'grid', gap: 2, gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(3, minmax(0, 1fr))' } }}>
                {details.map(([Icon, label, value]) => (
                    <Box key={label} sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
                        <Icon aria-hidden sx={{ mt: 0.25, color: 'tracker.link' }} />
                        <Box sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
                            <Box component="dt" sx={{ fontSize: '13px' }}>{label}</Box>
                            <Box component="dd" sx={{ m: 0, fontWeight: 600 }}>{value}</Box>
                        </Box>
                    </Box>
                ))}
            </Box>
        </Box>
    );
};

export default AuditAgencyDetails;
