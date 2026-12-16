import { Box, Button, Link, Typography } from '@mui/material';
import { ArrowBack, Info } from '@mui/icons-material';
import PhasedTimeline from './PhasedTimeline';

/** Public "How To Apply" page. Content comes from guides.js. */
const GuidePage = ({ guide }) => {
    const { crumb, title, intro, columns, steps, phases, note } = guide;

    return (
        <Box sx={{ maxWidth: 1400, mx: 'auto', px: { xs: 1.5, sm: 4 }, py: 3 }}>
            <Box component="nav" aria-label="Breadcrumb" sx={{ fontSize: '14px' }}>
                <Link href="/login" sx={{ color: 'tracker.link' }}>Home</Link> / How To Apply / {crumb}
            </Box>

            <Box sx={{ maxWidth: 900, mx: 'auto', my: 3, textAlign: 'center' }}>
                <Typography component="h1" variant="h4" sx={{ color: 'tracker.link' }}>{title}</Typography>
                <Box aria-hidden sx={{ width: 110, height: 4, my: 1.5, mx: 'auto', background: 'linear-gradient(to right, #FF9933 33%, #FFFFFF 33% 66%, #138808 66%)' }} />
                <Typography variant="body1" sx={{ lineHeight: 1.65 }}>{intro}</Typography>
            </Box>

            <Box sx={{ p: { xs: 2, sm: 4 }, border: 1, borderColor: 'tablecolor.border', borderRadius: '14px', backgroundColor: 'formcolor.main', color: 'formcolor.text' }}>
                {phases ? <PhasedTimeline phases={phases} /> : (
                    <Box
                        component="ol"
                        sx={{
                            listStyle: 'none', m: 0, p: 0, display: 'grid', gap: 2.5,
                            gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))', lg: `repeat(${columns}, minmax(0, 1fr))` },
                        }}
                    >
                        {steps.map(([Icon, name, text], index) => (
                            <Box
                                component="li"
                                key={name}
                                sx={{
                                    display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', minWidth: 0, p: 2,
                                    border: 1, borderColor: 'tablecolor.border', borderTop: 4, borderTopColor: 'primary.main', borderRadius: '10px',
                                    backgroundColor: 'bodycolor.main',
                                }}
                            >
                                <Box sx={{ display: 'grid', placeContent: 'center', width: 58, height: 58, mb: 1.5, borderRadius: '50%', lineHeight: 1.15, backgroundColor: 'primary.main', color: 'primary.text' }}>
                                    <Box sx={{ fontSize: '10px' }}>STEP</Box>
                                    <Box sx={{ fontSize: '20px', fontWeight: 700 }}>{index + 1}</Box>
                                </Box>
                                <Icon aria-hidden sx={{ color: 'tracker.link' }} />
                                <Typography component="h3" variant="subtitle1" sx={{ my: 0.75, fontWeight: 700 }}>{name}</Typography>
                                <Typography variant="body1" sx={{ fontSize: '14px !important', overflowWrap: 'anywhere' }}>{text}</Typography>
                            </Box>
                        ))}
                    </Box>
                )}

                <Box sx={{ display: 'flex', gap: 1.5, mt: 3, p: 2, borderLeft: 4, borderColor: 'primary.main', borderRadius: '5px', backgroundColor: 'bodycolor.main' }}>
                    <Info aria-hidden sx={{ color: 'tracker.link' }} />
                    <Box>
                        <Typography component="h3" variant="subtitle1" sx={{ fontWeight: 700 }}>Important Instructions</Typography>
                        <Typography variant="body1">{note}</Typography>
                    </Box>
                </Box>

                <Box sx={{ mt: 3, textAlign: 'center' }}>
                    <Button variant="contained" href="/login" startIcon={<ArrowBack />}>Back to Home</Button>
                </Box>
            </Box>
        </Box>
    );
};

export default GuidePage;
