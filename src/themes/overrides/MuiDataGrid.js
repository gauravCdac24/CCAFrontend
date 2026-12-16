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
                    '& .MuiInputBase-colorPrimary': {
                        color: tablecolor.toolbarsearch,
                    },
                },
                columnHeaders: {
                    backgroundColor: tablecolor.main,
                },
                columnHeader: {
                    backgroundColor: tablecolor.main,
                    color: tablecolor.text,
                    borderBottom: 'none',
                    userSelect: 'none',
                },
                footerContainer: {
                    backgroundColor: tablecolor.main,
                    color: tablecolor.text,
                    borderTop: 'none',
                    '& .MuiButton-root, & .MuiIconButton-root, & .MuiTablePagination-root, & .MuiTablePagination-toolbar, & .MuiInputBase-root, & .MuiInputBase-input, & .MuiSelect-icon': {
                        color: tablecolor.text,
                        backgroundColor: 'transparent',
                    },
                    '& .MuiIconButton-root.Mui-disabled': {
                        color: tablecolor.text,
                        opacity: 0.45,
                    },
                },
            },
        },
    };
};

export default MuiDataGrid;
