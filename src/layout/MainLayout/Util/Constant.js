export const drawerWidth = 250;

// Large screens keep the header, sidebar and footer in view and scroll only the page.
// Short or narrow screens scroll normally, so the header never crowds out the content.
export const fixedShell = '@media (min-width: 900px) and (min-height: 700px)';

// For the page area around a CustomTable: the table takes all the height left above the footer,
// however many wrapper elements the page puts around it.
export const stretchTable = {
    '&:has(.page-table)': { display: 'flex', flexDirection: 'column', pb: 1 },
    '&:has(.page-table) > *': { flexShrink: 0 },
    '& :has(.page-table)': { display: 'flex', flexDirection: 'column', flex: '1 0 auto' },
    '& :has(> .page-table) > *': { flexShrink: 0 },
    '& .page-table': { flex: '1 0 auto', height: 'auto' },
};
