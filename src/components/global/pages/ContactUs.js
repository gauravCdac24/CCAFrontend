import { Box, Link } from '@mui/material';
import { ContactMail, Email, Fax, LocationOn, OpenInNew } from '@mui/icons-material';
import HeroBand from '../common/HeroBand';
import { meity, pagePx } from '../../../themes/meity';
import { Reveal } from './home/motion';

// From cca.gov.in/contactus.html (checked 22 December 2026)
const MAP = 'https://www.google.com/maps?q=Electronic+Niketan,+CGO+Complex,+New+Delhi';

const items = [
    { icon: LocationOn, label: 'Address', lines: ['Controller of Certifying Authorities', 'Electronics Niketan,', '6 CGO Complex, Lodhi Road,', 'New Delhi - 110003'], link: ['View larger map', MAP] },
    { icon: Fax, label: 'Fax', lines: ['91-011-24369578'] },
    { icon: Email, label: 'Email', lines: ['info[at]cca[dot]gov[dot]in'] },
];

const ContactUs = () => (
    <>
        <HeroBand title="Contact Us" intro="Office of the Controller of Certifying Authorities, Ministry of Electronics and Information Technology, Government of India." icon={ContactMail} crumbs={[['Home', '/login'], ['Contact Us']]} />
        <Box sx={{ px: pagePx, py: { xs: 4, md: 6 }, backgroundColor: '#FFFFFF', color: meity.ink }}>
            <Box sx={{ display: 'grid', rowGap: 2, gridTemplateColumns: { xs: '1fr', md: '1.4fr 1fr 1fr' }, pl: '1px' }}>
                {items.map(({ icon: Icon, label, lines, link }, i) => (
                    <Reveal key={label} index={i} component="section" aria-label={label} sx={{ ml: '-1px', p: { xs: 2.5, md: 3.5 }, border: `1px solid ${meity.border}`, borderTop: `4px solid ${meity.key}` }}>
                        <Box sx={{ width: 52, height: 52, mb: 2, display: 'grid', placeItems: 'center', borderRadius: '50%', backgroundColor: meity.tint, color: meity.key }}>
                            <Icon aria-hidden />
                        </Box>
                        <Box component="h2" sx={{ m: 0, mb: 1, fontSize: '20px', fontWeight: 600 }}>{label}</Box>
                        <Box component="address" sx={{ fontStyle: 'normal', fontSize: '16px', lineHeight: 1.7 }}>
                            {lines.map((l) => <div key={l}>{l}</div>)}
                        </Box>
                        {link && (
                            <Link href={link[1]} target="_blank" rel="noopener noreferrer" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, mt: 1.5, fontWeight: 600 }}>
                                {link[0]} <OpenInNew fontSize="small" aria-label="opens in a new tab" />
                            </Link>
                        )}
                    </Reveal>
                ))}
            </Box>
            <Box sx={{ mt: 3, p: 2.5, borderLeft: `4px solid ${meity.key}`, backgroundColor: meity.linen, fontSize: '15px' }}>
                For RTI requests and public grievances, see the{' '}
                <Link href="https://cca.gov.in/rti.html" target="_blank" rel="noopener noreferrer">RTI</Link> and{' '}
                <Link href="https://cca.gov.in/Public_Grievances.html" target="_blank" rel="noopener noreferrer">Public Grievances</Link> pages on cca.gov.in.
            </Box>
        </Box>
    </>
);

export default ContactUs;
