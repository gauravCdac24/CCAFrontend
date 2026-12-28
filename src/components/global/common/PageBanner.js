import { Box, Link, Typography } from '@mui/material';
import { meity, pagePx } from '../../../themes/meity';

/**
 * White title band at the top of public pages (MeitY style): breadcrumb, 36px title, one-line intro.
 * crumbs: [[label, href], ..., [current label]]
 */
const PageBanner = ({ title, intro, crumbs, titleColor, children }) => (
    <Box sx={{ px: pagePx, py: { xs: 2.5, md: 3 }, backgroundColor: 'formcolor.main', color: 'formcolor.text', borderBottom: 1, borderColor: 'tablecolor.border' }}>
        {crumbs && (
            <Box component="nav" aria-label="Breadcrumb" sx={{ mb: 1, fontSize: '14px' }}>
                <Box component="ol" sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, listStyle: 'none', m: 0, p: 0 }}>
                    {crumbs.map(([label, href], i) => (
                        <Box component="li" key={label} sx={{ display: 'flex', gap: 0.75 }}>
                            {i > 0 && <span aria-hidden>/</span>}
                            {href
                                ? <Link href={href} sx={{ color: 'tracker.link' }}>{label}</Link>
                                : <span aria-current="page">{label}</span>}
                        </Box>
                    ))}
                </Box>
            </Box>
        )}
        <Typography variant="inherit" component="h1" sx={{ fontSize: { xs: '24px', md: '36px' }, fontWeight: 600, lineHeight: 1.3, color: (t) => (t.palette.mode === 'dark' ? 'inherit' : titleColor || meity.ink) }}>
            {title}
        </Typography>
        {intro && <Typography variant="inherit" sx={{ mt: 1, fontSize: '16px', maxWidth: '80ch', color: (t) => (t.palette.mode === 'dark' ? 'inherit' : meity.muted) }}>{intro}</Typography>}
        {children}
    </Box>
);

export default PageBanner;
