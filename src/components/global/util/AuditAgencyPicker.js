import { Box, FormControl, FormHelperText, MenuItem, Select } from '@mui/material';
import AuditAgencyDetails from './AuditAgencyDetails';
import RequiredLabel from './RequiredLabel';

/** Audit agency dropdown with the chosen agency's details below it. */
const AuditAgencyPicker = ({ agencies, values, onChange, error, disabled }) => {
    const { auditAgencyId, name, mobileNo, emailId } = values;
    const errorText = auditAgencyId ? '' : error;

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
                <AuditAgencyDetails name={name} mobileNo={mobileNo} emailId={emailId} sx={{ mt: 2.5 }} />
            )}
        </Box>
    );
};

export default AuditAgencyPicker;
