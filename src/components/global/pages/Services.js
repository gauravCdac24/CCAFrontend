import { Box, Link } from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import { ArrowForward, Verified } from '@mui/icons-material';
import HeroBand from '../common/HeroBand';
import { meity, pagePx } from '../../../themes/meity';
import { Reveal } from './home/motion';
import { services } from './home/homeData';

// Who uses each service on this portal
const users = {
    'CA Licensing': 'Applicants',
    'Intent Registration': 'Applicants',
    'eSign Service Provider': 'Licensed CAs',
    'Annual Audit': 'Licensed CAs and Audit Agencies',
    'DSC and eSign data': 'Licensed CAs',
    Dashboards: 'CCA, Licensed CAs and Audit Agencies',
};

/** Services provided by this portal (CCALMS). */
const Services = () => (
    <>
        <HeroBand
            title="Offerings"
            intro="What you can do on the CCALMS portal: from registering your Intent to running your license as a Certifying Authority."
            icon={Verified}
            crumbs={[['Home', '/login'], ['Offerings']]}
        />
        <Box sx={{ px: pagePx, py: { xs: 4, md: 6 }, backgroundColor: '#FFFFFF', color: meity.ink }}>
            <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, display: 'grid', rowGap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', lg: 'repeat(3, 1fr)' }, pl: '1px' }}>
                {services.map(({ title, icon: Icon, text, href }, i) => (
                    <Reveal component="li" key={title} index={i % 3}>
                        <Box component="a" href={href} sx={{
                            display: 'flex', flexDirection: 'column', gap: 1.25, height: '100%', ml: '-1px', p: { xs: 2.5, md: 3.5 }, minHeight: 250,
                            textDecoration: 'none', color: meity.ink, backgroundColor: '#FFFFFF', border: `1px solid ${meity.border}`,
                            transition: 'transform .2s, box-shadow .2s',
                            '&:hover, &:focus-visible': { position: 'relative', zIndex: 1, boxShadow: '0 10px 24px rgba(21,2,2,0.12)', transform: 'translateY(-3px)' },
                            '&:hover .go': { transform: 'translateX(4px)' },
                        }}>
                            <Box sx={{ width: 52, height: 52, display: 'grid', placeItems: 'center', borderRadius: '50%', backgroundColor: meity.tint, color: meity.key }}>
                                <Icon aria-hidden sx={{ fontSize: 28 }} />
                            </Box>
                            <Box component="h2" sx={{ m: 0, mt: 1, fontSize: '20px', fontWeight: 600 }}>{title}</Box>
                            <Box component="p" sx={{ m: 0, fontSize: '15px', lineHeight: 1.6, color: meity.muted, flexGrow: 1 }}>{text}</Box>
                            <Box sx={{ fontSize: '13px', fontWeight: 600 }}>For: {users[title]}</Box>
                            <Box className="go" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, color: meity.key, fontWeight: 600, fontSize: '15px', transition: 'transform .2s' }}>
                                {href.startsWith('/guides') ? 'See how it works' : 'Login to view'} <ArrowForward fontSize="small" aria-hidden />
                            </Box>
                        </Box>
                    </Reveal>
                ))}
            </Box>
            <Box component="p" sx={{ mt: 4, mb: 0, fontSize: '16px' }}>
                To know more about CCA services:{' '}
                <Link href="https://cca.gov.in/index.php" target="_blank" rel="noopener noreferrer" sx={{ fontWeight: 600, color: meity.key, wordBreak: 'break-all' }}>
                    https://cca.gov.in/index.php<Box component="span" sx={visuallyHidden}> (opens in a new tab)</Box>
                </Link>
            </Box>
        </Box>
    </>
);

export default Services;
