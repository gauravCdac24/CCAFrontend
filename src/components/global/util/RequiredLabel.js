import { Box, InputLabel } from '@mui/material';

/** Field label with the portal's red asterisk for mandatory fields. */
const RequiredLabel = ({ htmlFor, children, sx }) => (
    <InputLabel shrink={false} htmlFor={htmlFor} sx={{ typography: 'body1', whiteSpace: 'normal', ...sx }}>
        {children} <Box component="span" className="req-asterisk" aria-hidden>*</Box>
    </InputLabel>
);

export default RequiredLabel;
