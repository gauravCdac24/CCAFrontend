import { useEffect, useRef, useState } from 'react';
import { Box, useMediaQuery } from '@mui/material';

/** True when the visitor has asked the system for less motion. */
export const useReducedMotion = () => useMediaQuery('(prefers-reduced-motion: reduce)', { noSsr: true });

/** Becomes true once the element has scrolled into view (and stays true). */
export const useInView = (threshold = 0.15) => {
    const ref = useRef(null);
    const [inView, setInView] = useState(false);
    useEffect(() => {
        const el = ref.current;
        if (!el || inView) return undefined;
        if (typeof IntersectionObserver === 'undefined') { setInView(true); return undefined; }
        const io = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) { setInView(true); io.disconnect(); }
        }, { threshold });
        io.observe(el);
        return () => io.disconnect();
    }, [threshold, inView]);
    return [ref, inView];
};

/**
 * Fades and lifts its content in when it scrolls into view, as `.rv` does in Design 5.
 * `index` staggers items in a row (90ms each).
 */
export const Reveal = ({ children, index = 0, component = 'div', sx, ...rest }) => {
    const [ref, inView] = useInView();
    const still = useReducedMotion();
    const shown = inView || still;
    return (
        <Box
            ref={ref}
            component={component}
            sx={{
                opacity: shown ? 1 : 0,
                transform: shown ? 'none' : 'translateY(28px)',
                transition: still ? 'none' : 'opacity .7s, transform .8s cubic-bezier(.2,.8,.2,1)',
                transitionDelay: `${index * 90}ms`,
                ...sx,
            }}
            {...rest}
        >
            {children}
        </Box>
    );
};
