// Cells follow the colour of their row, so header rows stay readable
// on the solid `tablecolor.main` background for every theme colour.
const MuiTableCell = (theme) => ({
    MuiTableCell: {
        styleOverrides: {
            root: {
                color: 'inherit',
                borderColor: theme.palette.tablecolor.border,
            },
        },
    },
});

export default MuiTableCell;
