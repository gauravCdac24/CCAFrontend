import { Box } from '@mui/material';
import { useEffect, useRef } from 'react';
import { useDispatch } from 'react-redux';
import { setFooterHeight } from '../../../store/FooterSize/Reducer';

const Footer = () => {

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

    return (
        <Box
            component="footer"
            ref={footerRef}
            sx={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: { xs: 'center', md: 'space-between' },
                textAlign: { xs: 'center', md: 'left' },
                columnGap: 3,
                rowGap: 0.5,
                px: { xs: 2, sm: 3 },
                py: 1.5,
                flexShrink: 0,
                backgroundColor: 'footer.main',
                color: 'footer.text',
                fontSize: '12px',
                lineHeight: 1.5,
            }}
        >
            <span>&#169; {new Date().getFullYear()} Controller of Certifying Authorities (CCA), MeitY, Govt. of India</span>
            <span>Website owned by Controller of Certifying Authorities (CCA) &amp; maintained by C-DAC, Delhi.</span>
        </Box>
    );
}

export default Footer;
