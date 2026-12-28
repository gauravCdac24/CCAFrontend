import { Box, Typography } from '@mui/material';
import { pagePx } from '../../../../themes/meity';
import { Reveal } from './motion';

/** Homepage section: full width, small side margins, 24px bold heading. `tone` sets the band colour. */
const tones = {
    white: { backgroundColor: 'formcolor.main', color: 'formcolor.text' },
    linen: { backgroundColor: 'bodycolor.main', color: 'bodycolor.text' },
};

const Section = ({ id, title, tone = 'white', label, children, sx }) => (
    <Box component="section" id={id} aria-label={title ? undefined : label} sx={{ px: pagePx, py: { xs: 5, md: 7 }, ...tones[tone], ...sx }}>
        {title && <Reveal><Typography variant="inherit" component="h2" sx={{ fontSize: { xs: '20px', md: '24px' }, fontWeight: 700, lineHeight: 1.3, mb: { xs: 2.5, md: 3 } }}>{title}</Typography></Reveal>}
        <Reveal>{children}</Reveal>
    </Box>
);

export default Section;
