const MuiButton = (theme) => ({
    MuiButton: {
        defaultProps: {
            disableElevation: true,
        },
        styleOverrides: {
            root: {
                borderRadius: '5px',
                fontWeight: 600,
                lineHeight: 1.4,
            },
            // The dark mode primary colour is too dark to read as text
            ...(theme.palette.mode === 'dark' && {
                outlinedPrimary: { color: theme.palette.primary.text, borderColor: theme.palette.tracker.link },
                textPrimary: { color: theme.palette.primary.text },
            }),
        },
    },
});

export default MuiButton;
