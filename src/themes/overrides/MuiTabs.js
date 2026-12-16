// Tabs scroll sideways when they do not fit, instead of squeezing their labels.
const MuiTabs = (theme) => ({
    MuiTabs: {
        defaultProps: {
            variant: 'scrollable',
            scrollButtons: 'auto',
            allowScrollButtonsMobile: true,
        },
    },
    MuiTab: {
        styleOverrides: {
            root: {
                textTransform: 'none',
                fontWeight: 600,
            },
            textColorPrimary: {
                color: 'inherit',
                '&.Mui-selected': { color: theme.palette.tracker.link },
            },
        },
    },
});

export default MuiTabs;
