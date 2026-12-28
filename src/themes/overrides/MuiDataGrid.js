const MuiDataGrid = (theme) => {
    const { tablecolor } = theme.palette;

    return {
        MuiDataGrid: {
            styleOverrides: {
                root: {
                    backgroundColor: tablecolor.body,
                    color: tablecolor.bodytext,
                    borderColor: tablecolor.border,
                    borderRadius: '8px',
                    overflow: 'hidden',
                    '--DataGrid-rowBorderColor': tablecolor.border,
                    '--DataGrid-containerBackground': tablecolor.main,
                    '& .MuiDataGrid-cell:focus, & .MuiDataGrid-columnHeader:focus, & .MuiDataGrid-cell:focus-within': {
                        outline: 'none',
                    },
                    '& .MuiDataGrid-cell:focus-visible, & .MuiDataGrid-columnHeader:focus-visible': {
                        outline: `2px solid ${theme.palette.info.main}`,
                        outlineOffset: '-2px',
                    },
                    '& .MuiDataGrid-cell': {
                        userSelect: 'none',
                    },
                    '& .MuiDataGrid-columnSeparator': {
                        display: 'none',
                    },
                    '& .MuiDataGrid-sortIcon, & .MuiDataGrid-columnHeader .MuiIconButton-root': {
                        color: tablecolor.text,
                    },
                    '& .MuiDataGrid-row:nth-of-type(even)': {
                        backgroundColor: tablecolor.stripe,
                    },
                    '& .MuiDataGrid-row:hover, & .MuiDataGrid-row.Mui-hovered': {
                        backgroundColor: tablecolor.hover,
                    },
                    '& .MuiDataGrid-row.Mui-selected, & .MuiDataGrid-row.Mui-selected:hover': {
                        backgroundColor: tablecolor.hover,
                    },
                    '& .MuiInputBase-colorPrimary': {
                        color: tablecolor.toolbarsearch,
                    },
                },
                columnHeaders: {
                    backgroundColor: tablecolor.main,
                    borderBottom: `2px solid ${tablecolor.accent}`,
                },
                columnHeader: {
                    backgroundColor: tablecolor.main,
                    color: tablecolor.text,
                    borderBottom: 'none',
                    userSelect: 'none',
                    fontWeight: 600,
                    '& .MuiDataGrid-columnHeaderTitle': { fontWeight: 600 },
                },
                footerContainer: {
                    backgroundColor: tablecolor.body,
                    color: tablecolor.bodytext,
                    borderTop: `1px solid ${tablecolor.border}`,
                    '& .MuiButton-root, & .MuiIconButton-root, & .MuiTablePagination-root, & .MuiTablePagination-toolbar, & .MuiInputBase-root, & .MuiInputBase-input, & .MuiSelect-icon': {
                        color: tablecolor.bodytext,
                        backgroundColor: 'transparent',
                    },
                    '& .MuiIconButton-root.Mui-disabled': {
                        color: tablecolor.bodytext,
                        opacity: 0.45,
                    },
                },
            },
        },
    };
};

export default MuiDataGrid;
