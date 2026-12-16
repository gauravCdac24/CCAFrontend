import { Box } from '@mui/material';

/** Allowed file type and size, shown under the title of an upload column. */
const UploadHint = ({ type }) => (
    <Box component="span" sx={{ display: 'block', fontWeight: 400 }}>(Only {type}, max 5 MB)</Box>
);

export default UploadHint;
