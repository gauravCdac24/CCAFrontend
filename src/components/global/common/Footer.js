import { Box } from '@mui/material';
import { useEffect, useRef } from 'react';
import { useDispatch } from 'react-redux';
import { setFooterHeight } from '../../../store/FooterSize/Reducer';

/** `compact`: only the copyright strip (signed-in pages). */
const Footer = ({ compact = false }) => {

    const footerRef = useRef(null);
    const dispatch = useDispatch();

    useEffect(() => {
        const observer = new ResizeObserver(() => {
            if (footerRef.current) {
                dispatch(setFooterHeight(footerRef.current.offsetHeight));
            }
        });
        observer.observe(footerRef.current);
        return () => observer.disconnect();
    }, [dispatch]);

    const quickLinks = [
        { label: 'Home', href: '/login' },
        { label: 'About CCA', href: '/about' },
        { label: 'Offerings', href: '/services' },
        { label: 'FAQ', href: '/faq' },
        { label: 'Registered CAs', href: '/registeredcas' },
        { label: 'Contact Us', href: '/contact' },
        { label: 'Apply for CA', href: '/guides/becoming-ca' },
        { label: 'Apply for eSign Service Provider', href: '/guides/esign-service-provider' },
        { label: 'Apply for Annual Audit', href: '/guides/annual-audit' },
    ];
    const relatedSites = [
        { label: 'CCA website', href: 'https://cca.gov.in' },
        { label: 'MeitY', href: 'https://www.meity.gov.in' },
        { label: 'Digital India', href: 'https://www.digitalindia.gov.in' },
        { label: 'National Portal of India', href: 'https://www.india.gov.in' },
    ];
    const linkSx = { color: '#FFFFFF', textDecoration: 'none', display: 'inline-block', py: 0.5, '&:hover, &:focus-visible': { textDecoration: 'underline' } };
    const headSx = { fontSize: { xs: '18px', md: '20px' }, fontWeight: 600, m: 0, mb: 1.5 };
    const list = (items, external) => (
        <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
            {items.map(({ label, href }) => (
                <li key={href}>
                    <Box component="a" href={href} sx={linkSx} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{label}</Box>
                </li>
            ))}
        </Box>
    );

    return (
        <Box
            component="footer"
            id="contact"
            ref={footerRef}
            sx={{ flexShrink: 0, backgroundColor: '#150202', color: '#FFFFFF', fontSize: '16px', lineHeight: 1.5, px: { xs: 2, sm: 3, md: 4 }, pt: compact ? 0 : { xs: 4, md: 6 } }}
        >
            {!compact && <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1.6fr 1fr 1fr' }, gap: { xs: 3, md: 5 } }}>
                <Box sx={{ gridColumn: { sm: '1 / -1', md: 'auto' } }}>
                    <Box component="h2" sx={{ fontSize: { xs: '20px', md: '24px' }, fontWeight: 700, m: 0, mb: 1.5 }}>Controller of Certifying Authorities</Box>
                    <Box component="p" sx={{ m: 0, mb: 1, maxWidth: '40ch' }}>Ministry of Electronics and Information Technology, Government of India</Box>
                    <Box component="p" sx={{ m: 0, mb: 1, maxWidth: '40ch' }}>Electronics Niketan, 6 CGO Complex, Lodhi Road, New Delhi 110003</Box>
                    <Box component="p" sx={{ m: 0 }}>info[at]cca[dot]gov[dot]in</Box>
                </Box>
                <Box component="nav" aria-label="Quick links">
                    <Box component="h3" sx={headSx}>Quick links</Box>
                    {list(quickLinks, false)}
                </Box>
                <Box component="nav" aria-label="Related sites">
                    <Box component="h3" sx={headSx}>Related sites</Box>
                    {list(relatedSites, true)}
                </Box>
            </Box>}
            <Box
                sx={{
                    display: 'flex', flexWrap: 'wrap', justifyContent: { xs: 'center', md: 'space-between' }, textAlign: { xs: 'center', md: 'left' },
                    columnGap: 3, rowGap: 0.5, mt: compact ? 0 : { xs: 3, md: 4 }, py: 2, borderTop: compact ? 0 : '1px solid rgba(255,255,255,0.22)', fontSize: '14px',
                }}
            >
                <span>&#169; {new Date().getFullYear()} Controller of Certifying Authorities (CCA), MeitY, Govt. of India</span>
                <span>Website owned by Controller of Certifying Authorities (CCA) &amp; maintained by C-DAC, Delhi.</span>
            </Box>
        </Box>
    );
}

export default Footer;
