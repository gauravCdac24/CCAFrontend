import ViewAuditControlType from "./ViewAuditControlType";
import { Box, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import AddIcon from '@mui/icons-material/Add';
import PageActions from '../../../../../layout/MainLayout/PageActions';

const AuditControlType = () => {

    const navigate = useNavigate();

    const addAuditControlType = () =>{

        navigate("/admin/ctype/addcontroltype");

    }

    return(
        
            <Box component="div">

                <PageActions><Button variant="contained"  startIcon={<AddIcon />} onClick={addAuditControlType}>
                            Add Audit Control Type
                        </Button></PageActions>
                
                <ViewAuditControlType />


            </Box>
        
    )

}

export default AuditControlType;