import { Box, Typography } from '@mui/material';

/** White panel for a chart or table on the dashboards. `scroll` caps the height for long content. */
const ChartCard = ({ title, scroll = false, children }) => (
    <Box
        component="section"
        sx={{
            minWidth: 0,
            p: { xs: 1.5, sm: 2 },
            border: 1,
            borderColor: 'tablecolor.border',
            borderRadius: '8px',
            backgroundColor: 'formcolor.main',
            color: 'formcolor.text',
        }}
    >
        <Typography component="h2" variant="subtitle1" sx={{ mb: 1.5 }}>{title}</Typography>
        <Box sx={scroll ? { maxHeight: 460, overflowY: 'auto' } : undefined}>{children}</Box>
    </Box>
);

export default ChartCard;
