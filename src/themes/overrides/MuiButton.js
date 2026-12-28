// MeitY style buttons: 4px corners, 16px semi-bold text, darker crimson on hover, clear focus ring.
const MuiButton = (theme) => {
    const dark = theme.palette.mode === 'dark';
    return {
        MuiButton: {
            defaultProps: {
                disableElevation: true,
            },
            styleOverrides: {
                root: {
                    borderRadius: '4px',
                    fontWeight: 600,
                    lineHeight: 1.4,
                    letterSpacing: 0,
                    transition: 'background-color .2s, border-color .2s, color .2s',
                    '&.Mui-focusVisible': {
                        outline: `3px solid ${dark ? '#FFFFFF' : '#f3c9cf'}`,
                        outlineOffset: '2px',
                    },
                },
                sizeMedium: { minHeight: 40, padding: '8px 20px', fontSize: '15px' },
                sizeLarge: { minHeight: 46, padding: '10px 24px', fontSize: '16px' },
                sizeSmall: { minHeight: 32, padding: '4px 12px', fontSize: '14px' },
                containedPrimary: {
                    '&:hover': { backgroundColor: theme.palette.primary.dark },
                },
                outlinedPrimary: dark
                    ? { color: theme.palette.primary.text, borderColor: theme.palette.tracker.link }
                    : {
                        borderColor: theme.palette.primary.main,
                        borderWidth: '1.5px',
                        '&:hover': { borderWidth: '1.5px', backgroundColor: '#f7e3e5' },
                    },
                textPrimary: dark
                    ? { color: theme.palette.primary.text }
                    : { '&:hover': { backgroundColor: '#f7e3e5' } },
            },
        },
    };
};

export default MuiButton;
