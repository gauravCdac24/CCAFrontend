const MuiButton = () => ({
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
        },
    },
});

export default MuiButton;
