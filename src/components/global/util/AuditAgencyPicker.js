import { Box, FormControl, FormHelperText, MenuItem, Select, Typography } from '@mui/material';
import { BusinessOutlined, EmailOutlined, PhoneOutlined } from '@mui/icons-material';
import RequiredLabel from './RequiredLabel';

const joined = (records, field) =>
    (Array.isArray(records) ? records : []).map((record) => record?.[field]).filter(Boolean).join(', ') || 'N/A';

/** Audit agency dropdown with the chosen agency's details below it. */
const AuditAgencyPicker = ({ agencies, values, onChange, error, disabled }) => {
    const { auditAgencyId, name, mobileNo, emailId } = values;
    const errorText = auditAgencyId ? '' : error;
    const details = [
        [BusinessOutlined, 'Name', name || 'N/A'],
        [PhoneOutlined, 'Mobile No.', joined(mobileNo, 'mobile')],
        [EmailOutlined, 'Email ID', joined(emailId, 'email')],
    ];

    return (
        <Box sx={{ mb: 3 }}>
            <Box sx={{ maxWidth: 480 }}>
                <Box id="auditAgencyLabel" sx={{ mb: 0.5 }}>
                    <RequiredLabel htmlFor="auditAgencyName">Audit Agency Name</RequiredLabel>
                </Box>
                <FormControl variant="outlined" size="small" fullWidth error={!!errorText}>
                    <Select
                        id="auditAgencyName"
                        labelId="auditAgencyLabel"
                        name="auditAgencyId"
                        value={auditAgencyId}
                        onChange={onChange}
                        disabled={disabled}
                        displayEmpty
                    >
                        <MenuItem disabled value="">Select Audit Agency Name</MenuItem>
                        {agencies.length > 0 ? (
                            agencies.map((agency) => (
                                <MenuItem
                                    key={agency.auditAgencyId}
                                    // Same type as the selected value: one page keeps ids as text, the other as numbers
                                    value={typeof auditAgencyId === 'string' && auditAgencyId ? String(agency.auditAgencyId) : agency.auditAgencyId}
                                >
                                    {agency.auditAgencyName}
                                </MenuItem>
                            ))
                        ) : (
                            <MenuItem disabled value="none">No audit agencies available</MenuItem>
                        )}
                    </Select>
                    {errorText && <FormHelperText sx={{ ml: 0 }}>{errorText}</FormHelperText>}
                </FormControl>
            </Box>

            {auditAgencyId && (
                <Box
                    component="section"
                    aria-labelledby="auditAgencyDetails"
                    sx={{ mt: 2.5, border: 1, borderColor: 'tablecolor.border', borderRadius: '8px', backgroundColor: 'bodycolor.main', color: 'bodycolor.text' }}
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
            )}
        </Box>
    );
};

export default AuditAgencyPicker;
