import { useEffect, useRef, useState } from 'react';
import { Box, ButtonBase, Typography } from '@mui/material';

const HEADING = '.MuiTypography-h6';
const HEADING_ROW = `.MuiGrid-container:not(.MuiGrid-direction-xs-column):has(> .MuiGrid-item > ${HEADING})`;
// A heading with its value beside it in a plain box
const HEADING_LINE = `.MuiBox-root:has(> ${HEADING} + .MuiTypography-body1)`;
const COLUMN = '.MuiGrid-direction-xs-column';
const FIELD_ROW = '.MuiGrid-container:has(> .MuiGrid-item ~ .MuiGrid-item)';

/* Screen look only: Print PDF copies the preview content and uses its own print styles. */
const previewSx = {
    '& [data-print-root]': { p: 0 },
    '& .MuiTypography-h4': (theme) => ({ ...theme.typography.h6, color: theme.palette.formcolor.text, lineHeight: 1.5 }),

    // Section titles
    [`& ${HEADING}`]: (theme) => ({ ...theme.typography.subtitle1, fontWeight: 700, lineHeight: 1.5 }),
    [`& ${HEADING}:not(.MuiGrid-item > *), & .MuiGrid-item:not(.MuiGrid-container > *) > ${HEADING}, & ${HEADING_ROW}, & ${HEADING_LINE}, & ${COLUMN} > .MuiGrid-item > ${HEADING}`]: {
        mt: '20px !important',
        mb: 0,
        mx: 0,
        width: '100%',
        px: 2,
        py: 1.25,
        borderLeft: 4,
        borderLeftColor: 'tracker.link',
        borderRadius: '6px',
        backgroundColor: 'bodycolor.main',
        scrollMarginTop: '16px',
    },
    [`& ${HEADING_ROW} > .MuiGrid-item`]: { p: 0 },
    [`& ${HEADING_LINE} > ${HEADING}`]: { m: '0 8px 0 0 !important', p: 0, border: 0, width: 'auto' },
    [`& ${HEADING_LINE} > .MuiTypography-body1`]: { m: '0 !important', fontWeight: 700 },
    [`& ${COLUMN}`]: { width: '100%', m: 0 },
    [`& ${COLUMN} > .MuiGrid-item`]: { p: 0, maxWidth: '100%' },

    // Label on the left, value on the right
    [`& ${FIELD_ROW}:not(${HEADING_ROW})`]: {
        width: '100%',
        m: 0,
        px: 2,
        borderBottom: 1,
        borderColor: 'tablecolor.border',
        '& > .MuiGrid-item': { py: 1, px: 0, m: 0 },
        '& > .MuiGrid-item:first-of-type': { pr: 2 },
        '& > .MuiGrid-item ~ .MuiGrid-item > .MuiTypography-body1': { fontWeight: 700 },
        '& > .MuiGrid-item ~ .MuiGrid-item > .MuiTypography-body1:empty::before': { content: '"—"', fontWeight: 400 },
    },
    '& .MuiGrid-item': { minWidth: 0 },
    '& .MuiTypography-body1': (theme) => ({ fontSize: theme.typography.subtitle1.fontSize }),

    '& .MuiTableContainer-root': { mt: 1.5, border: 1, borderColor: 'tablecolor.border', borderRadius: '8px' },
    '& .MuiTableCell-root': { border: 0, borderBottom: 1, borderColor: 'tablecolor.border' },
    '& .MuiTableRow-root:last-child > td': { borderBottom: 0 },

    '& .MuiLink-root': {
        display: 'inline-flex',
        px: 1.5,
        py: 0.25,
        border: 1,
        borderColor: 'tracker.link',
        borderRadius: '6px',
        color: 'tracker.link',
        fontSize: (theme) => theme.typography.subtitle1.fontSize,
        fontWeight: 700,
        textTransform: 'capitalize',
        textDecoration: 'none',
        '&:hover': { backgroundColor: 'bodycolor.main' },
    },
};

const sectionName = (text) => text.replace(/\*/g, '').replace(/\s+/g, ' ').replace(/\s*:.*$/, '').trim();

/** Application preview with a list of its sections on the left. Use with `removeDialogPadding`. */
const ApplicationPreviewLayout = ({ children }) => {
    const contentRef = useRef(null);
    const navRef = useRef(null);
    const [sections, setSections] = useState([]);
    const [active, setActive] = useState(0);

    // The preview loads its data in several steps, so its sections are read again on every change
    useEffect(() => {
        const read = () => {
            const found = Array.from(contentRef.current.querySelectorAll(HEADING))
                .map((element) => ({ element, name: sectionName(element.textContent) }))
                .filter(({ name }) => /^\d+\./.test(name));
            // Numbering that starts again (e.g. each partner) belongs to the section above it
            let last = 0;
            found.forEach((item) => {
                const number = parseInt(item.name, 10);
                item.nested = number <= last;
                last = Math.max(last, number);
            });
            setSections((previous) => (
                previous.length === found.length && found.every((item, i) => item.element === previous[i].element && item.name === previous[i].name)
                    ? previous
                    : found
            ));
        };
        read();
        const observer = new MutationObserver(read);
        observer.observe(contentRef.current, { childList: true, subtree: true, characterData: true });
        return () => observer.disconnect();
    }, []);

    // Highlight the section at the top of the dialog
    useEffect(() => {
        const scroller = contentRef.current.closest('.MuiDialogContent-root');
        if (!scroller) return undefined;
        const update = () => {
            const top = scroller.getBoundingClientRect().top + 80;
            const passed = sections.filter(({ element }) => element.getBoundingClientRect().top <= top).length;
            const atEnd = scroller.scrollTop > 0 && scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 2;
            setActive(atEnd ? sections.length - 1 : Math.max(passed - 1, 0));
        };
        update();
        scroller.addEventListener('scroll', update, { passive: true });
        return () => scroller.removeEventListener('scroll', update);
    }, [sections]);

    // Keep the highlighted name visible when the list itself is longer than the dialog
    useEffect(() => {
        const nav = navRef.current;
        const item = nav?.querySelector('[aria-current="true"]');
        if (!item) return;
        const navBox = nav.getBoundingClientRect();
        const itemBox = item.getBoundingClientRect();
        if (itemBox.top < navBox.top) nav.scrollTop -= navBox.top - itemBox.top + 12;
        else if (itemBox.bottom > navBox.bottom) nav.scrollTop += itemBox.bottom - navBox.bottom + 12;
    }, [active, sections]);

    return (
        <Box sx={{ display: 'flex', alignItems: 'flex-start', backgroundColor: 'formcolor.main', color: 'formcolor.text' }}>
            {sections.length > 0 && (
                <Box
                    component="nav"
                    ref={navRef}
                    aria-label="Application sections"
                    sx={{ display: { xs: 'none', md: 'block' }, position: 'sticky', top: 0, flex: '0 0 250px', maxHeight: 'calc(100vh - 220px)', overflowY: 'auto', p: 1.5 }}
                >
                    <Typography variant="subtitle1" sx={{ px: 1.5, py: 1, fontWeight: 700 }}>Sections</Typography>
                    {sections.map(({ element, name, nested }, index) => (
                        <ButtonBase
                            key={`${name}-${index}`}
                            aria-current={index === active ? 'true' : undefined}
                            onClick={() => element.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                            sx={{
                                display: 'block',
                                width: '100%',
                                pl: nested ? 3.5 : 1.5,
                                pr: 1.5,
                                py: 0.75,
                                borderRadius: '6px',
                                textAlign: 'left',
                                typography: 'body2',
                                fontWeight: index === active ? 700 : 400,
                                backgroundColor: index === active ? 'bodycolor.main' : 'transparent',
                                color: index === active ? 'tracker.link' : 'inherit',
                                '&:hover, &.Mui-focusVisible': { backgroundColor: 'bodycolor.main' },
                            }}
                        >
                            <Box component="span" sx={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{name}</Box>
                        </ButtonBase>
                    ))}
                </Box>
            )}
            <Box ref={contentRef} sx={{ flex: 1, minWidth: 0, p: { xs: 2, sm: 3 }, borderLeft: { md: 1 }, borderColor: { md: 'tablecolor.border' }, ...previewSx }}>
                {children}
            </Box>
        </Box>
    );
};

export default ApplicationPreviewLayout;
