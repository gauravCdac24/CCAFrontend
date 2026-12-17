import { Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material';
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';
import { Box, Button, Typography, CircularProgress } from '@mui/material';
import { approveButton, rejectButton } from '../decisionButtonStyles';

// Popup buttons are given as text only, so their colour follows the text
const decisionStyle = (text) => {
  if (/^(approv|grant )/i.test(text)) return approveButton;
  if (/^(reject|reset$|sen[dt] (back )?to admin)/i.test(text)) return rejectButton;
  return null;
};

const MessageBox = ({open, 
                     container, 
                     messageTitle, 
                     messageContent, 
                     confirmText, 
                     closeText, 
                     handleConfirm, 
                     handleClose, 
                     buttonOneText, 
                     handleButtonOne, 
                     buttonTwoText, 
                     handleButtonTwo, 
                     enableHeaderCloseBtn, 
                     disableOutsideKeyDown, 
                     fullWidth, 
                     maxWidth, 
                     buttonOneColor, 
                     showHeader, 
                     showFooter,
                     showFooterBackgroundColor,
                     centerFooterContent,
                     divider,
                     removeDialogPadding,
                     headerButtonText = '',
                     handleHeaderButton,
                     headerButtonLoading = false,
                    }) => {



    return(
        <Dialog 
            open={open}
            aria-labelledby="alert-dialog-title"
            aira-describedby="alert-dialog-description"
            onClose={disableOutsideKeyDown ? null: handleClose}
            disableEscapeKeyDown={disableOutsideKeyDown}
            container={container}
            fullWidth = {fullWidth}
            maxWidth = {maxWidth}
            sx={{zIndex: 10011, '& .MuiDialog-paper': { m: { xs: 1.5, sm: 4 }, width: fullWidth ? { xs: 'calc(100% - 24px)', sm: 'calc(100% - 64px)' } : undefined, borderRadius: '8px', '@media (max-width: 599.95px)': { maxWidth: 'calc(100% - 24px) !important' } }}}
    >

      {showHeader && (

          <DialogTitle id="alert-dialog-title"  sx={{backgroundColor:"primary.main", color: "primary.text"}}>
              
          
            <Box display="flex" alignItems="center" sx={{minHeight: "40px", gap: 1}}>
                  <Box sx={{ flex: '1 1 0', minWidth: 0, overflowWrap: 'anywhere' }}>
                    <Typography variant="h6">
                        {messageTitle}
                    </Typography>
                  </Box>
                  {headerButtonText !== '' && (
                  <Box>
                      <Button
                        variant="contained"
                        size="small"
                        disabled={headerButtonLoading}
                        onClick={handleHeaderButton}
                        sx={{
                          color: 'primary.dark',
                          backgroundColor: '#FFFFFF',
                          height: '30px',
                          textTransform: 'none',
                          '&:hover': { backgroundColor: '#f0f0f0' },
                        }}
                        startIcon={headerButtonLoading ? <CircularProgress size={14} /> : null}
                      >
                        {headerButtonLoading ? 'Preparing…' : headerButtonText}
                      </Button>
                  </Box>)}
                  {enableHeaderCloseBtn && (
                  <Box>
                      <IconButton aria-label="Close" onClick={handleClose}>
                            <CloseIcon sx={{color: "primary.text"}}/>
                      </IconButton>
                  </Box>)}
            </Box>

              
          </DialogTitle>

                )}

        <DialogContent dividers={divider} sx={{backgroundColor:"modalbody.main", p: removeDialogPadding? 0: ''}}>
            
        <Box id="alert-dialog-description" sx={{color: "modalbody.text", width: "100%", overflowWrap: 'anywhere'}}>
            {messageContent}
          </Box>

        </DialogContent>

        {showFooter && (

          <DialogActions   sx={{
    backgroundColor: showFooterBackgroundColor ? 'bodycolor.main' : '#FFFFFF',
    flexWrap: 'wrap',
    display: 'flex',
    justifyContent: 'center', 
    alignItems: 'center',    
    gap: 2,                  
    padding: 2               
  }}>
            <>
            {buttonOneText !== ''?<Button variant="contained"  sx={{color: 'primary.text', minHeight: 34, backgroundColor: buttonOneColor===''?'primary.main':buttonOneColor, ...decisionStyle(buttonOneText)}} onClick={handleButtonOne}>{buttonOneText}</Button>:''}
            {buttonTwoText !== ''?<Button variant={decisionStyle(buttonTwoText) ? 'contained' : 'outlined'} color="inherit" onClick={handleButtonTwo} autoFocus sx={{color: 'formcolor.text', borderColor: 'tablecolor.border', minHeight: 34, backgroundColor: 'formcolor.main', ...decisionStyle(buttonTwoText)}}>{buttonTwoText}</Button>: ''}

            {confirmText !== ''?<Button variant="contained" color="primary" sx={{color: 'primary.text', minHeight: 34}} onClick={handleConfirm}>{confirmText}</Button>:''}
            {closeText !== ''?<Button variant="outlined" color="inherit" onClick={handleClose} autoFocus sx={{color: 'formcolor.text', borderColor: 'tablecolor.border', height: '30px'}}>{closeText}</Button>: ''}
            </>

          </DialogActions>
        )}

    </Dialog>
    )


}

export default MessageBox;
