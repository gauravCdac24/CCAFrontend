// Pages often place plain boxes or nested containers straight inside a spaced Grid container.
// Give them the same inset that Grid items get, so everything lines up on the left.
const inset = (spacing, size) => ({
    [`&.MuiGrid-spacing-xs-${spacing} > .MuiBox-root, &.MuiGrid-spacing-xs-${spacing} > .MuiGrid-container:not(.MuiGrid-item)`]: {
        paddingLeft: size,
    },
});

export default function MuiGrid(theme) {
    return {
        MuiGrid: {
            styleOverrides: {
                // Items never grow past the page, and full-width ones may shrink so wide tables inside them scroll
                item: { maxWidth: '100%', '&.MuiGrid-grid-xs-12': { minWidth: 0 } },
                container: {
                    // A wrapping column takes the width of its widest child and overflows on phones
                    '&.MuiGrid-direction-xs-column': { flexWrap: 'nowrap' },
                    '&.MuiGrid-direction-xs-column > .MuiGrid-item': { minWidth: 0, maxWidth: '100%' },
                    ...inset(1, theme.spacing(1)),
                    ...inset(2, theme.spacing(2)),
                    ...inset(3, theme.spacing(3)),
                },
            },
        },
    };
}
