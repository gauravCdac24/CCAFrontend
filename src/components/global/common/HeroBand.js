import { Box, Link } from '@mui/material';
import { meity, pagePx } from '../../../themes/meity';

/** Concentric rings behind the illustration card (the fingerprint motif in Design 5). */
const Rings = () => (
    <Box component="svg" viewBox="0 0 400 400" aria-hidden sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', color: '#c9566a' }}>
        {Array.from({ length: 14 }, (_, i) => (
            <circle key={i} cx="200" cy="200" r={40 + i * 12} fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray={i % 3 === 0 ? '0' : `${30 + i * 4} ${8 + (i % 4) * 5}`} opacity={0.55 + (i % 2) * 0.25} />
        ))}
    </Box>
);

/**
 * Crimson title band for public content pages (Design 5): breadcrumb, title, intro, and a tilted white
 * card holding `icon` on the right.
 * crumbs: [[label, href], ..., [current label]]
 */
const HeroBand = ({ title, intro, crumbs, icon: Icon }) => (
    <Box component="section" aria-labelledby="hero-title" sx={{ position: 'relative', overflow: 'hidden', backgroundColor: meity.key, color: '#FFFFFF' }}>
        {Icon && (
            <Box aria-hidden sx={{ display: { xs: 'none', md: 'block' }, position: 'absolute', right: { md: -60, lg: 20 }, top: '50%', width: 400, height: 400, transform: 'translateY(-50%)' }}>
                <Rings />
                <Box sx={{
                    position: 'absolute', left: '50%', top: '50%', width: 160, height: 160, display: 'grid', placeItems: 'center',
                    borderRadius: '8px', backgroundColor: '#FFFFFF', color: meity.ink, boxShadow: '0 24px 60px rgba(21,2,2,0.33)',
                    transform: 'translate(-50%, -50%) rotate(-4deg)',
                    animation: 'heroCard 6s ease-in-out infinite alternate',
                    '@keyframes heroCard': { to: { transform: 'translate(-50%, -54%) rotate(-1deg)' } },
                    '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
                }}>
                    <Icon sx={{ fontSize: 96, color: meity.key }} />
                </Box>
            </Box>
        )}
        <Box sx={{ position: 'relative', px: pagePx, py: { xs: 4, md: 6 }, minHeight: { md: 280 }, display: 'flex', flexDirection: 'column', justifyContent: 'center', maxWidth: { md: 'calc(100% - 380px)' } }}>
            {crumbs && (
                <Box component="nav" aria-label="Breadcrumb" sx={{ mb: 1.25, fontSize: '14px' }}>
                    <Box component="ol" sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, listStyle: 'none', m: 0, p: 0 }}>
                        {crumbs.map(([label, href], i) => (
                            <Box component="li" key={label} sx={{ display: 'flex', gap: 0.75 }}>
                                {i > 0 && <span aria-hidden>/</span>}
                                {href ? <Link href={href} sx={{ color: '#FFFFFF' }}>{label}</Link> : <span aria-current={i === crumbs.length - 1 ? 'page' : undefined}>{label}</span>}
                            </Box>
                        ))}
                    </Box>
                </Box>
            )}
            <Box component="h1" id="hero-title" sx={{ m: 0, fontSize: { xs: '26px', md: '36px' }, fontWeight: 700, lineHeight: 1.25 }}>{title}</Box>
            {intro && <Box component="p" sx={{ mt: 2, mb: 0, fontSize: '16px', maxWidth: '70ch' }}>{intro}</Box>}
        </Box>
    </Box>
);

export default HeroBand;
