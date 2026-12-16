import ViewRoleMaster from "./ViewRoleMaster";
import { Box, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import AddIcon from '@mui/icons-material/Add';
import PageActions from '../../../../../layout/MainLayout/PageActions';

const RoleMaster = () => {

    const navigate = useNavigate();

    const addRoleMaster = () =>{

        navigate("/admin/rolemaster/addrole");

    }

    return(
        
            <Box component="div">

                <PageActions><Button variant="contained"  startIcon={<AddIcon />} onClick={addRoleMaster}>
                            Add Role
                        </Button></PageActions>
                
                <ViewRoleMaster />


            </Box>
        
    )

}

export default RoleMaster;